import sys;sys.path.insert(0,'.')
import numpy as np,os
from shiba2 import *
from PIL import Image,ImageFilter
def setmode(mode):
    for m in bpy.data.materials:
        if not m.node_tree:continue
        t=m.node_tree;n=t.nodes;o=next((a for a in n if a.type=='OUTPUT_MATERIAL'),None);b=next((a for a in n if a.type=='BSDF_PRINCIPLED'),None)
        if not o or not b:continue
        e=n.get('TN') or n.new('ShaderNodeEmission');e.name='TN'
        for l in list(e.inputs[0].links):t.links.remove(l)
        if mode=='col':
            es=b.inputs['Emission Strength'].default_value;c=b.inputs['Emission Color'].default_value if es>1 else b.inputs['Base Color'].default_value;e.inputs[0].default_value=tuple(c);e.inputs[1].default_value=1
        else:
            if not n.get('TC'):
                g=n.new('ShaderNodeNewGeometry');v=n.new('ShaderNodeVectorTransform');v.vector_type='NORMAL';v.convert_from='WORLD';v.convert_to='CAMERA';s=n.new('ShaderNodeSeparateXYZ');cd=n.new('ShaderNodeCameraData');c=n.new('ShaderNodeCombineColor');c.name='TC'
                def ma(op,k):q=n.new('ShaderNodeMath');q.operation=op;q.inputs[1].default_value=k;return q
                t.links.new(g.outputs['Normal'],v.inputs[0]);t.links.new(v.outputs[0],s.inputs[0])
                for i in(0,1):
                    a=ma('MULTIPLY',.5);d=ma('ADD',.5);t.links.new(s.outputs[i],a.inputs[0]);t.links.new(a.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],c.inputs[i])
                a=ma('SUBTRACT',55);d=ma('DIVIDE',10);t.links.new(cd.outputs['View Z Depth'],a.inputs[0]);t.links.new(a.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],c.inputs[2])
            t.links.new(n['TC'].outputs[0],e.inputs[0]);e.inputs[1].default_value=1
        t.links.new(e.outputs[0],o.inputs[0])
def raw(out,w,h):
    r=sc.render;r.engine='CYCLES';sc.cycles.samples=1;sc.cycles.use_denoising=False;sc.cycles.max_bounces=0;sc.cycles.pixel_filter_type='BOX';sc.cycles.filter_width=.01;r.film_transparent=True;r.resolution_x=w;r.resolution_y=h;r.filepath=out;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_mode='RGBA';r.image_settings.color_depth='32';sc.view_settings.view_transform='Raw';bpy.ops.render.render(write_still=True)
    i=bpy.data.images.load(out,check_existing=False);i.colorspace_settings.name='Non-Color';a=np.empty(w*h*4,np.float32);i.pixels.foreach_get(a);bpy.data.images.remove(i);return a.reshape(h,w,4)[::-1]
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def blur(a,r):return np.asarray(Image.fromarray(np.clip(a*255,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
def dil(m,r):  # round dilation by distance through blur threshold
    return blur(m.astype(float),r)
INK=np.array([24,16,66])/255.
def toon(out,w,h,S=2):
    W_,H_=w*S,h*S;setmode('col');C=raw(f'r5/_c{os.getpid()}.exr',W_,H_);setmode('nd');N=raw(f'r5/_n{os.getpid()}.exr',W_,H_)
    A=C[...,3]>.5;lin1=np.clip(C[...,:3],0,1);col=np.where(lin1<=.0031308,lin1*12.92,1.055*lin1**(1/2.4)-.055)
    nx=N[...,0]*2-1;ny=N[...,1]*2-1;nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1));z=np.where(A,N[...,2]*10,99)
    u=w/ (sc.camera.data.ortho_scale);k=u/130.  # line weight follows the figure
    L=np.array([-.42,.66,.62]);L/=np.linalg.norm(L);d=nx*L[0]+ny*L[1]+nz*L[2]
    lit=sm(.22,.30,d);hi=sm(.90,.95,d);mx=col.max(-1,keepdims=True);glow=(C[...,:3].min(-1)>.35)&(col[...,2]>.95)
    sh=col*np.array([.60,.50,.80])+np.array([.035,.02,.09]);out_=sh+(col-sh)*lit[...,None];out_=out_+(1-out_)*(hi*.16)[...,None]
    rim=sm(.62,.80,1-nz)*sm(.15,.45,nx*.75+ny*.55)*(1-lit*.55);out_=out_+(np.array([.62,.84,1.])-out_)*(rim*.75)[...,None]
    ys=np.where(A.any(1))[0];y0,y1=ys.min(),ys.max();g=np.clip((np.arange(H_)-y0)/(y1-y0+1),0,1)[:,None,None];out_=out_*(1-g*np.array([.20,.24,.06]))
    out_=np.where(glow[...,None],np.array([.80,.97,1.]),out_)
    # ink: depth jumps inside, silhouette outside
    e=np.zeros((H_,W_),bool)
    for dy,dx in((0,1),(1,0)):
        q=np.abs(z-np.roll(z,(dy,dx),(0,1)));m=(q>.075)&A&np.roll(A,(dy,dx),(0,1));e|=m
    ink=sm(.10,.26,blur(e.astype(float),1.15*S*k)*2.2)*A
    out_=out_+(INK-out_)*np.clip(ink,0,1)[...,None]
    r=2.2*S*k;o=blur(A.astype(float),r);sil=sm(.035,.10,o);al=np.maximum(sil,A);rgb=np.where(A[...,None],out_,INK)
    edge=A&(blur(A.astype(float),1.1*S*k)<.80);rgb=np.where(edge[...,None],rgb*.35+INK*.65,rgb)
    im=np.dstack([rgb*al[...,None],al]);im=im.reshape(h,S,w,S,4).mean((1,3));a=im[...,3:];rgb=np.where(a>0,im[...,:3]/np.maximum(a,1e-4),0)
    Image.fromarray((np.clip(np.dstack([rgb,a]),0,1)*255).astype('uint8'),'RGBA').save(out)
def retint(M):
    for k,c in(('ck','#1F2468'),('ck2','#2B3182'),('ct','#F2933A'),('sf','#F2472E')):M[k].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin(c)
def clear():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
    for c in (bpy.data.meshes,bpy.data.curves,bpy.data.materials,bpy.data.lights,bpy.data.cameras):
        for d in list(c):c.remove(d)
CAM=dict(idle=(.35,1.05,4.4),run=(-.25,1.05,4.4),slash=(.55,1.12,5.2),jump=(-.1,1.05,4.4),sky=(.35,.75,6.6),dive=(.35,.75,6.6))
if __name__=='__main__':
    import time
    from weapons import WE,wm
    src=open('sky.py').read();ns={};exec("from shiba2 import *\ns=math.sin\n"+src[src.index("def norm"):src.index("if k=='sky'")],ns)
    for job in sys.argv[1].split(','):
        w,k=job.split('_');only=[int(a) for a in sys.argv[2:]]
        n={'idle':16 if w=='ears' else 8,'run':12,'slash':10,'jump':8,'sky':12,'dive':16}[k]
        if k=='dive':
            J=pose('jump',4,8);Ld=pose('jump',6,8);D=ns['DIVE'];mx_=ns['mixp'];S0=ns['SKY'](0);seq=[mx_(J,D,i/7) for i in range(1,8)]+[dict(D,ph=3.2,legL=-.05,legR=.2)]+[mx_(D,S0,i/4) for i in range(1,5)]+[mx_(S0,Ld,i/4) for i in range(1,5)]
        for f in only or range(n):
            t0=time.time();clear();M=mats();retint(M)
            P=ns['SKY'](f) if k=='sky' else dict(seq[f]) if k=='dive' else pose(k,f*(16//n) if k=='idle' else f,16 if k=='idle' else n)
            if w!='ears':WW=wm(M);P['wf']=lambda K:WE[w](WW,K)
            e=empty(0,0,0,math.radians(P['th']));shiba2(M,P,e);x,zc,sw=CAM[k];ortho(x,zc,sw)
            big=k in('sky','dive');toon(f'r5/{w}_{k}_{f:02d}.png',800 if big else 640,600 if big else 480)
            print('T',job,f,round(time.time()-t0,1),flush=True)
    print('TOONOK',sys.argv[1],flush=True)
