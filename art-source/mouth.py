import json
src=open('scenes.py').read();import sys;q=float(sys.argv[1]);modes=sys.argv[2].split(',');sys.argv=['x','none',str(q)]
exec(src[:src.index("if k=='far':")])
from bpy_extras.object_utils import world_to_camera_view as wcv
rr=random.Random(21);CZ,RR_=3.75,3.05
B=[mat('b%d'%i,c,.92,bump=2.4,fog=N0) for i,c in enumerate(('#4A4296','#3B3580','#5A4AA8'))]
fl=mat('fl','#4A4088',.95,bump=3,fog=N0)
# tunnel: rings of rock, wider and nearer each time
for L,(y,R0,n,sz) in enumerate(((5.2,3.55,30,.85),(3.6,4.5,28,1.15),(1.6,5.8,26,1.5),(-.8,7.5,24,1.9))):
    for i in range(n):
        a=2*math.pi*i/n+L*.4+rr.uniform(-.06,.06);R=R0+rr.uniform(-.12,.45)+(.5 if L==0 else 0)*0
        x=R*1.08*math.cos(a);z=CZ+R*math.sin(a)
        if z<.9 and L and abs(x)<5.0-(L==1)*1.6:continue
        if z<-.6:z=-.75
        rock(x,y+rr.uniform(-.3,.3),z,sz*rr.uniform(.8,1.15),sz,sz*rr.uniform(.8,1.15),B[(i+L)%3],seed=i+L*50,amp=.38,sub=4)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=200,y_subdivisions=120,size=1,location=(0,-2,0));o=C.object;o.scale=(26,15,1);bpy.ops.object.transform_apply(scale=True)
for v in o.data.vertices:
    p=v.co;d=abs(p.x);p.z=-.02+.10*noise.fractal(Vector((p.x*.6,p.y*.6,3)),1,2.1,5)+.035*max(0,d-3)**1.6+(.25*max(0,p.y-2.6) if d>1.6 else .12*max(0,p.y-2.6))
o.data.materials.append(fl);smooth(o)
# crystals
def crystal(x,y,z,s,m,seed,ang=0,n=6):
    r=random.Random(seed)
    for i in range(n):
        h=s*r.uniform(.6,1.7);wd=.15*s*r.uniform(.7,1.25);e=empty(x+r.uniform(-.4,.4)*s,y+r.uniform(-.2,.2)*s,z);e.rotation_euler=(r.uniform(-.25,.35),ang+r.uniform(-.55,.55),0);cyl(0,0,h/2,wd,h,m,b=0,v=6,par=e);cyl(0,0,h+wd*.8,wd,wd*1.6,m,b=0,r2=.0,v=6,par=e)
cm=[mat('c%d'%i,c,.12,.1,em=e_,es=.55,coat=1,fog=N0) for i,(c,e_) in enumerate((('#8FE4FF','#3FB8F0'),('#C79BFF','#8A4CF0'),('#FF9FD0','#F05CA8'),('#FFC79A','#F08A4A')))]
for i in range(27):
    a=rr.uniform(0,2*math.pi);y=rr.uniform(-1.6,4.2);R=3.2+(4.3-y)*.42+rr.uniform(0,.2);x=R*1.06*math.cos(a);z=CZ+R*.98*math.sin(a)
    if z<.3:z=.05;ang=rr.uniform(-.3,.3);
    else:ang=math.atan2(-(x),-(z-CZ))
    if z<=.1 and abs(x)<3.7:x=math.copysign(3.5+rr.random()*2.4,x)
    crystal(x,y,z,rr.uniform(.55,1.0),cm[i%4],i,ang,5)
# flowers, ferns, moss and vines
lv=[mat('l%d'%i,c,.6,em=e_,es=.35,fog=N0) for i,(c,e_) in enumerate((('#FFA6CF','#FF7DB8'),('#B08CFF','#8A5CFF'),('#7FA6FF','#4F7DFF'),('#FFC2A0','#FF9060')))];gA=mat('gA','#8FD4FF',em='#3FA2FF',es=1.0,fog=N0);gB=mat('gB','#C79BFF',em='#8A5CFF',es=1.0,fog=N0)
PV=[[],[],[],[]];PF=[[],[],[],[]]
from mathutils import Euler
def petal(x,y,z,k):
    e=Euler((rr.uniform(-1,1),rr.uniform(0,3),rr.uniform(-.4,.4)));b=len(PV[k]);n=8
    PV[k].append(Vector((x,y,z))+(e.to_matrix()@Vector((0,-.022,0))))
    for i in range(n):a=i*2*math.pi/n;PV[k].append(Vector((x,y,z))+(e.to_matrix()@Vector((.095*math.cos(a),0,.052*math.sin(a)))))
    for i in range(n):PF[k].append((b,b+1+i,b+1+(i+1)%n))
for i in range(190):
    t=rr.random();a=rr.uniform(0,2*math.pi);y=rr.uniform(-.6,4.4);R=2.75+(4.3-y)*.39+rr.uniform(-.05,.2);x=R*1.06*math.cos(a);z=CZ+R*math.sin(a)
    if z<.25:
        x=math.copysign(2.6+rr.random()*4.5,x);z=.15;y=rr.uniform(-3.2,2.4)
        if abs(x)<4 and y<-.6:continue
    m=lv[(i//5)%4]
    for u in range(11):petal(x+rr.gauss(0,.22),y-.15+rr.uniform(-.2,.2),z+rr.gauss(0,.17)+.05,((i//5)%4) if u%4 else (i+1)%4)
for k in range(4):
    me=bpy.data.meshes.new('pt');me.from_pydata([tuple(v) for v in PV[k]],[],PF[k]);me.update();link(bpy.data.objects.new('pt',me),lv[k])
lf=mat('lf','#4A66C0',.7,fog=N0);lf2=mat('lf2','#7A4EC0',.7,fog=N0)
for i in range(36):
    x=math.copysign(rr.uniform(2.5,7.5),rr.random()-.5);y=rr.uniform(-4.2,2.6)
    if abs(x)<4.2 and y<0:x=math.copysign(4.3+rr.random()*2,x)
    fern(x,y,0,.6+.9*rr.random(),rr.uniform(-.6,.6),lf if i%3 else lf2,seed=i)
for i in range(46):
    a=rr.uniform(.25,math.pi-.25);y=rr.uniform(1.5,4.8);R=2.8+(4.3-y)*.39;frond((R*1.06*math.cos(a),y-.4,CZ+R*math.sin(a)),rr.uniform(.4,1.5),gA if i%2 else gB,i)
# things from the story: a closed book, the blade, the fire ring
le=mat('le','#6B3480',.6,bump=9,fog=N0);go=mat('go','#E0A95A',.35,.85,fog=N0);pg=mat('pg','#F0DDB8',.9,fog=N0)
# the book stands open and leans on a rock: one page looks at us and holds the photo, the other one is turned aside
ink=mat('ink','#7A5C86',.9,fog=N0)
BW,BH=1.55,2.12;bk=empty(-2.98,-1.05,.05,1);bk.rotation_euler=(rad(-8),0,rad(5));bk.scale=(1,1,1)
def half(par,s):
    box(s*(BW/2+.05),.10,BH/2,BW+.14,.07,BH+.14,le,.03,par=par);box(s*(BW/2+.03),.0,BH/2,BW,.15,BH,pg,.02,par=par)
    for z in(.06,BH-.06):box(s*(BW+.02),.095,z,.30,.10,.26,go,.02,par=par)
half(bk,1);lb=empty(0,0,0,par=bk);lb.rotation_euler=(0,0,rad(62));half(lb,-1);cyl(0,.09,BH/2,.10,BH+.14,le,b=0,v=20,par=bk)
for i in range(9):
    if i!=4:box(-(BW/2+.04)+(.09 if i in(3,8) else 0),-.077,BH-.34-i*.18,BW*.70-(.18*2 if i in(3,8) else 0),.004,.026,ink,.0,par=lb)
rock(-1.95,.05,.45,.72,.55,.75,B[1],seed=404,amp=.32,sub=4)
M=mats();e=empty(4.05,-.6,1.55,0,.58);blade(M['sl'],M['go'],M['ru'],M['gp'],M['rb'],e);e.rotation_euler=(rad(6),rad(82),rad(16))
FX,FY=-.35,-1.7;wd=mat('wd','#7A4630',.9,bump=12,fog=N0)
for i in range(7):a=i*2*math.pi/7;tube([(FX+.62*math.cos(a),FY+.62*math.sin(a),.06),(FX+.05*math.cos(a+2),FY+.05*math.sin(a+2),.72)],.105,wd,res=4)
for i in range(12):a=i*2*math.pi/12;rock(FX+.92*math.cos(a),FY+.84*math.sin(a),.05,.22,.2,.17,B[0],seed=i+90,amp=.3,sub=3)
cam=persp((0,-15.5,4.7),(0,0,2.7),38);r=sc.render;r.resolution_x=1920;r.resolution_y=1340;cam.data.shift_y=130/1920;bpy.context.view_layer.update()
def pr(x,y,z):v=wcv(sc,cam,Vector((x,y,z)));return [round(v.x,4),round(1-v.y,4)]
pg3=lambda x,z:pr(*(bk.matrix_world@Vector((x,-.08,z))));info=dict(page=[pg3(.04,BH),pg3(BW+.03,BH),pg3(.04,0),pg3(BW+.03,0)],fire=pr(FX,FY,.12),dog=pr(1.75,-1.9,.02),mid=pr(0,5.2,CZ),rad=round(pr(3.3,5.2,CZ)[0]-pr(0,5.2,CZ)[0],4),unit=round(pr(.5,FY,0)[0]-pr(-.5,FY,0)[0],4));json.dump(info,open('r5/mouth.json','w'));print(info)
def lights(m):
    for o in [o for o in bpy.data.objects if o.type=='LIGHT']:bpy.data.objects.remove(o,do_unlink=True)
    if m=='A':area((0,9.5,5.5),(0,0,1.5),6,4200,'#FFFFFF');area((0,-9,9),(0,1,2.5),8,700,'#D9D2FF');area((-7,-5,6),(0,2,2),5,420,'#E8C8FF');world('#8078D0',.42)
    else:point((FX,FY-.1,1.0),900,'#FF8A3A',.35);point((FX,FY-.6,1.9),420,'#FFB070',.6);world('#000000',0)
paper=next(n for n in pg.node_tree.nodes if n.type=='BSDF_PRINCIPLED').inputs['Base Color'];light=paper.links[0].from_socket if paper.links else None;day=tuple(paper.default_value)
def dim(on):   # beside the fire the paper would be all white, and the photo on it too
    if light:
        for l in list(paper.links):pg.node_tree.links.remove(l)
    paper.default_value=(.20,.17,.13,1) if on else day
    if light and not on:pg.node_tree.links.new(light,paper)
for m in modes:dim(m=='B');lights(m);render(f'r5/mouth_{m}.png',int(1920*q),int(1340*q),int(10+10*q))
print('OKMOUTH')
