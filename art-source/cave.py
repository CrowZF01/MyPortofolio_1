import sys,json;sys.path.insert(0,'.')
from shiba2 import *
import lib
from bpy_extras.object_utils import world_to_camera_view as wcv
q=float(sys.argv[1]);mode=sys.argv[2];W0,H0=1920,1080
random.seed(4);rr=random.Random(4);PW,PH=4.2,5.4
def prof(x):x=abs(x);return .16+.62*(1-math.exp(-x*3.2))*math.exp(-x*.62)
def pmat(f):
    m=bpy.data.materials.new(f);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(A0+f)
    mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[7].default_value=lin('#F3DDB6');g=t.nodes.new('ShaderNodeNewGeometry');t.links.new(g.outputs['Backfacing'],mx.inputs[0]);t.links.new(i.outputs[0],mx.inputs[6]);t.links.new(mx.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.85;b.inputs['Subsurface Weight'].default_value=0;return m
A0='book/'
CX,CY,TH,HL,HW=2.12,-.12,rad(17),1.8,1.5
def warp(x,y,k):
    if k<=0:return x,y,0,False
    dx,dy=x-CX,y-CY;u=(dx*math.cos(TH)+dy*math.sin(TH));v=-dx*math.sin(TH)+dy*math.cos(TH)
    hl=HL*(.72+.28*k);a=u/hl
    if abs(a)>=1:return x,y,0,False
    w=HW*k*(1-a*a)**.62*(1+.10*math.sin(u*5+1)+.05*math.sin(u*13));sg=1 if v>=0 else -1;s=abs(v)+.02*noise.noise(Vector((u*9,sg*3,0)))
    if s>=w:return x,y,0,True
    r=w/5.6+.015;th=(w-s)/r;v2=sg*(w-r*math.sin(th));dz=r*(1-math.cos(th))
    return CX+u*math.cos(TH)-v2*math.sin(TH),CY+u*math.sin(TH)+v2*math.cos(TH),dz,True
def page(side,k,m):
    nx,ny=(250,320) if side>0 else(60,30);vs=[];uv=[];sg=[]
    for j in range(ny+1):
        for i in range(nx+1):
            x=PW*i/nx;y=-PH/2+PH*j/ny
            X,Y,dz,ins=warp(x,y,k) if side>0 else(x,y,0,False);vs.append((side*X,Y,prof(X)+dz));uv.append(((i/nx) if side>0 else 1-i/nx,j/ny))
            v=-(x-CX)*math.sin(TH)+(y-CY)*math.cos(TH);sg.append((1 if v>=0 else -1) if ins else 0)
    fs=[]
    for j in range(ny):
        for i in range(nx):
            f=(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i);q4=[sg[a] for a in f]
            if 1 in q4 and -1 in q4:continue
            fs.append(f if side>0 else f[::-1])
    me=bpy.data.meshes.new('pg');me.from_pydata(vs,[],fs);me.update();l=me.uv_layers.new()
    for lp in me.loops:l.data[lp.index].uv=uv[lp.vertex_index]
    o=link(bpy.data.objects.new('pg',me),m);smooth(o);return o
def prism(m,x0,x1,y0,y1,off,sides):
    for side in sides:
        n=50;vs=[];fs=[]
        for y in(y0,y1):
            for i in range(n+1):
                x=x0+(x1-x0)*i/n;vs+=[(side*x,y,-.02),(side*x,y,prof(x)-off)]
        a=2*(n+1)
        for i in range(n):
            b=2*i;fs+=[(b,b+2,b+3,b+1),(a+b,a+b+1,a+b+3,a+b+2),(b+1,b+3,a+b+3,a+b+1)]
        b=2*n;fs.append((b,a+b,a+b+1,b+1));me=bpy.data.meshes.new('pr');me.from_pydata(vs,[],fs);me.update();link(bpy.data.objects.new('pr',me),m)
# --- book
le=mat('le','#5B2C6E',.6,bump=9,fog=N0);go=mat('go','#E0A95A',.35,.85,fog=N0);ed=mat('ed','#D9B98A',.9,fog=N0)
t=ed.node_tree;wv=t.nodes.new('ShaderNodeTexWave');wv.bands_direction='Z';wv.inputs['Scale'].default_value=9;wv.inputs['Distortion'].default_value=1.2;tc=t.nodes.new('ShaderNodeTexCoord');cr=t.nodes.new('ShaderNodeMix');cr.data_type='RGBA';cr.inputs[6].default_value=lin('#B98F62');cr.inputs[7].default_value=lin('#F6DFB8');t.links.new(tc.outputs['Object'],wv.inputs['Vector']);t.links.new(wv.outputs[1],cr.inputs[0]);t.links.new(cr.outputs[2],t.nodes['Principled BSDF'].inputs['Base Color'])
box(0,0,-.09,2*PW+.5,PH+.42,.13,le,b=.05)
for sx in(-1,1):
    for sy in(-1,1):
        e=(sx*(PW+.13),sy*(PH/2+.09));plate([[(0,0),(-sx*.75,0),(0,-sy*.75)]],.17,go,bevel=.02).matrix_world=__import__('mathutils').Matrix.Translation((e[0]+sx*.13,e[1]+sy*.13,-.08))
prism(ed,0,PW+.02,-PH/2-.02,PH/2+.02,.035,(-1,1))
hm=bpy.data.materials.new('ho');hm.use_nodes=True;tt=hm.node_tree;tt.nodes.clear();ho=tt.nodes.new('ShaderNodeHoldout');out=tt.nodes.new('ShaderNodeOutputMaterial');tt.links.new(ho.outputs[0],out.inputs[0])
if mode!='solid':
    n=60;vs=[(0,0,0)]
    vs=[];fs=[]
    for i in range(n+1):
        a=-1+2*i/n;w=(1-a*a)**.62*HW*1.02;u=a*HL*1.0
        for v in(-w,-w/3,w/3,w):
            x=CX+u*math.cos(TH)-v*math.sin(TH);y=CY+u*math.sin(TH)+v*math.cos(TH);vs.append((x,y,prof(x)-.016))
        if i:
            for c in range(3):b=4*(i-1)+c;fs.append((b,b+1,b+5,b+4))
    me=bpy.data.meshes.new('h');me.from_pydata(vs,[],fs);me.update();h=link(bpy.data.objects.new('h',me),hm)
# ribbon
tube([(.02,-2.4-.14*i,prof(0)+.05-.03*i-.0*i if i<4 else -.02) for i in range(9)],.05,mat('rb','#E8452C',.7,fog=N0))
mL,mR=pmat('L.png'),pmat('R.png');page(-1,0,mL)
# --- cave
fl=mat('fl','#3A3478',.95,bump=3,fog=N0);bpy.ops.mesh.primitive_grid_add(x_subdivisions=220,y_subdivisions=160,size=1,location=(0,4,0));o=C.object;o.scale=(34,26,1);bpy.ops.object.transform_apply(scale=True)
for v in o.data.vertices:
    p=v.co;d=max(0,max(abs(p.x)-4.6,abs(p.y+4)-3.0))
    p.z=-.2+min(1,d)*(.55*noise.fractal(Vector((p.x*.5,p.y*.5,3)),1,2.1,5)+.03*d*d*.6)
o.data.materials.append(fl);smooth(o)
B=[mat('b%d'%i,c,.92,bump=2.2,fog=[f,s,0,0,1]) for i,(c,f,s) in enumerate((('#3B357E','#4A3FA8',.05),('#38327C','#5548BC',.20),('#3A3482','#6A5AD0',.42)))]
for i in range(15):
    a=math.pi*(-.06+1.12*i/14);R=10.2;rock(R*1.12*math.cos(a),1.2+R*.74*math.sin(a),2.2+rr.random(),2.3+rr.random(),1.8,3.4+2*rr.random(),B[1],seed=i,amp=.4,sub=5)
for i in range(12):
    a=math.pi*(.05+.9*i/11);rock(14*math.cos(a),3+9.5*math.sin(a),6,3,2,6+2*rr.random(),B[2],seed=i+30,amp=.4,sub=5)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,19,8),rotation=(math.pi/2,0,0));C.object.data.materials.append(mat('bk','#4A40A0',1,fog=['#6A5AD0',.6,0,0,1]))
for i in range(26):
    x=-13+i*1.05+rr.uniform(-.3,.3);spike(x,3.2+3.4*rr.random(),9.6-.02*x*x,.5+.4*rr.random(),2.0+3.6*rr.random()*(.35+abs(x)/13),B[1+i%2],seed=i)
for i,(x,y,s) in enumerate(((-7.6,-1.6,1.1),(7.5,-1.2,1.2),(-7.0,2.8,1.0),(6.8,3.4,1.3),(-3.4,5.2,.9),(3.4,5.4,1.0),(8.6,1.2,1.4),(-9,.6,1.5))):rock(x,y,.2,s,s*.8,s*.8,B[0],seed=i+60,amp=.35,sub=5)
# crystals
def crystal(x,y,z,s,m,seed):
    r=random.Random(seed)
    for i in range(6):
        h=s*r.uniform(.5,1.5);c=cyl(x+r.uniform(-.5,.5)*s,y+r.uniform(-.3,.3)*s,z+h*.35,.17*s*r.uniform(.7,1.2),h,m,b=0,v=6);c.rotation_euler=(r.uniform(-.4,.4),r.uniform(-.5,.5),r.random());t=cyl(0,0,h/2+.13*s,.17*s,.26*s,m,b=0,r2=.0,v=6,par=c)
cA=mat('cA','#7FE4FF',.15,em='#4FC8FF',es=1.6,fog=N0);cB=mat('cB','#E59CFF',.15,em='#C05CFF',es=1.4,fog=N0)
for i,(x,y,s,m,c) in enumerate(((7.0,1.7,1.25,cA,'#6FD8FF'),(4.9,4.6,1.0,cB,'#D57CFF'),(-7.7,-2.6,.8,cB,'#D57CFF'),(-1.6,5.4,.9,cA,'#6FD8FF'),(8.0,-2.9,.7,cA,'#6FD8FF'))):crystal(x,y,.1,s,m,i);point((x,y-1.0,1.4*s),240*s,c,.5)
lf=mat('lf','#4A56C0',.7,fog=N0);lf2=mat('lf2','#8A4EC0',.7,fog=N0)
for i in range(34):
    a=rr.uniform(0,2*math.pi);x=6.2*math.cos(a)*rr.uniform(1,1.4);y=4.9*math.sin(a)*rr.uniform(1,1.35)
    if abs(x)<5.2 and abs(y)<3.4 or(x<-4 and 0<y<4):continue
    fern(x,y,0,.7+.9*rr.random(),rr.uniform(-.6,.6),lf if i%3 else lf2,seed=i)
mu=mat('mu','#FF8FB0',.45,em='#FF6FA0',es=.9,fog=N0);st=mat('st','#E9D2E8',.8,fog=N0)
for x,y,h in((5.3,-3.3,.5),(5.65,-3.1,.32),(-5.7,-3.0,.45),(-5.35,-3.35,.28),(5.4,3.6,.6),(-3.6,4.4,.5)):cyl(x,y,h/2,.06,h,st,b=0);ball(x,y,h,.26,.26,.17,mu)
M=mats();e=empty(5.75,2.3,1.55,0,.52);blade(M['sl'],M['go'],M['ru'],M['gp'],M['rb'],e);e.rotation_euler=(rad(8),rad(80),rad(20))
# --- bonfire
FX,FY=-5.7,2.0;wd=mat('wd','#7A4630',.9,bump=12,fog=N0);
for i in range(7):
    a=i*2*math.pi/7;o=tube([(FX+.78*math.cos(a),FY+.78*math.sin(a),.05),(FX+.05*math.cos(a+2),FY+.05*math.sin(a+2),.95)],.13,wd,res=4)
for i in range(11):
    a=i*2*math.pi/11;rock(FX+1.12*math.cos(a),FY+1.0*math.sin(a),.04,.27,.24,.2,B[0],seed=i+90,amp=.3,sub=3)
em=mat('em','#FF9A3C',.5,em='#FF6A1A',es=5,fog=N0);ball(FX,FY,.12,.5,.5,.14,em)
point((FX,FY-.1,1.25),1500,'#FF8A3A',.35);point((FX+.4,FY-.6,2.3),520,'#FFB070',.6)
lg=area((1.5,1,12),(.3,-.2,0),2.4,1150,'#D9D2FF');area((3,-9,8),(0,0,0),7,520,'#8E86FF');area((0,12,9),(0,6,4),9,900,'#8C6CFF');world('#3A3190',.55)
# --- camera
cam=persp((0,-13.6,10.6),(0,-.1,1.05),39);r=sc.render;r.resolution_x=int(W0*q);r.resolution_y=int(H0*q);bpy.context.view_layer.update()
def pr(x,y,z):v=wcv(sc,cam,Vector((x,y,z)));return [round(v.x,4),round(1-v.y,4)]
ring=lambda k:[pr(*(lambda X,Y:(X,Y,prof(X)))(CX+a*HL*math.cos(TH)-v*math.sin(TH),CY+a*HL*math.sin(TH)+v*math.cos(TH))) for a,v in [(math.cos(i*math.pi/16),math.sin(i*math.pi/16)*HW*k) for i in range(32)]]
info=dict(foot=pr(-1.05,-.35,prof(1.05)),hole=pr(CX,CY,prof(CX)),l=pr(CX-HL*math.cos(TH),CY-HL*math.sin(TH),prof(1)),r=pr(CX+HL*math.cos(TH),CY+HL*math.sin(TH),prof(3.6)),fire=pr(FX,FY,.35),ft=pr(FX,FY,1.35),unit=(pr(.5,-.3,.5)[0]-pr(-.5,-.3,.5)[0]))
info['ring']=[pr(*(lambda X,Y:(X,Y,prof(X)))(CX+a*HL*math.cos(TH)-v*math.sin(TH),CY+a*HL*math.sin(TH)+v*math.cos(TH))) for a,v in [(math.cos(i*math.pi/16),(1 if i<16 else -1)*HW*max(0,1-math.cos(i*math.pi/16)**2)**.62) for i in range(32)]]
cs=[pr(x,y,z) for x in(-.1,PW+.05) for y in(-PH/2,PH/2) for z in(0,1.2)];bx=[min(c[0] for c in cs),min(c[1] for c in cs),max(c[0] for c in cs),max(c[1] for c in cs)];info['box']=[math.floor(bx[0]*W0)/W0,math.floor(bx[1]*H0)/H0,math.ceil(bx[2]*W0)/W0,math.ceil(bx[3]*H0)/H0];json.dump(info,open('r4/cave.json','w'));print(info)
if mode=='info':sys.exit()
S=int(10+9*q);gp=point((CX,CY,prof(CX)+.15),0,'#8FE4FF',.3);N=9
for f in ([N] if mode=='base' else [N]+list(range(N)) if mode=='all' else [int(mode)]):
    k=(f/N)**1.15;o=page(1,k,mR);gp.data.energy=70*k
    if f<N:x0,y0,x1,y1=info['box'];r.use_border=True;r.use_crop_to_border=True;r.border_min_x=x0;r.border_max_x=x1;r.border_min_y=1-y1;r.border_max_y=1-y0
    render(f'r4/cave_{f}.png',int(W0*q),int(H0*q),S);bpy.data.objects.remove(o,do_unlink=True)
print('OKCAVE')
