import sys;sys.path.insert(0,'.')
from shiba2 import *
import lib
from bpy_extras.object_utils import world_to_camera_view as w2c
k=sys.argv[1];q=float(sys.argv[2])
sl=lambda:mat('sl','#D9E8F0',.22,.9);go=lambda:mat('go','#A9BACB',.3,.9);gp=lambda:mat('gp','#26364F',.8)
if k=='blade':
    b=blade(sl(),go(),mat('ru','#8FF0FF',em='#4FD8F5',es=5),gp(),mat('rb','#F07A32',.7))
    area((-2,-6,7),(1.5,0,0),6,900,'#CFEAFF');area((3,6,-3),(1.5,0,0),6,500,'#6FD0FF');area((7,-4,1),(2,0,0),3,300,'#FFD9B0');world('#38607E',.7);ortho(1.65,0,6.6)
    N=20;import os
    for i in range(N):
        b.rotation_euler=(2*math.pi*i/N,0,0);render(f'r/bl_{i:02d}.png',int(720*q),int(200*q),24)
elif k=='shiba':
    e=empty(0,0,0,math.radians(22));shiba(e,mat('ck','#2B4468',.85,fog=[0,0,0]),mat('sf','#E4572E',.8,fog=[0,0,0]))
    dk=mat('dk','#1A2638',.5);gl=mat('gl','#FFE9C2',em='#FFD08A',es=7)
    tube([(-.62,-.45,.0),(-.62,-.45,1.5),(-.7,-.5,1.62),(-.86,-.55,1.6)],.03,dk,e);lantern(-.86,-.55,1.22,.33,dk,gl,e);ball(-.55,-.42,.72,.1,.1,.09,mat('cr2','#FFF3E0',.75),par=e)
    point((-.86,-.95,1.2),34,'#FFC27A',.12,par=e);area((3,-4,5),(0,0,.9),3,220,'#BFE2FF');area((-2,5,4),(0,0,1),4,420,'#9FD8FF');world('#33566F',.5);ortho(.05,.98,2.7);render('r/shiba.png',int(760*q),int(700*q),40)
elif k=='room':
    wl=mat('wl','#34337C',.9,bump=2.4);wd=mat('wd','#4A3A38',.7,bump=5);wd2=mat('wd2','#33292E',.7);dk=mat('dk','#131E2E',.5);gl=mat('gl','#FFE9C2',em='#FFD08A',es=8);cy=mat('cy','#8FF0FF',em='#4FD8F5',es=3);gs=mat('gs','#BFD0FF',em='#7F9BFF',es=1.5)
    rk=mat('rk','#2A2A66',.95,bump=2)
    # floor + back wall with a rose window, on a floating rock
    box(0,1,-.12,9.4,5.4,.24,wd2,.05)
    for i in range(9):box(-4.15+i*1.04,1,.0,1.0,5.3,.05,wd,.02)
    smooth(rock(0,1.1,-1.75,5.0,2.9,1.7,rk,seed=3,amp=.42,sub=6))
    for i in range(7):spike(-3.6+i*1.2,1+.5*(i%2),-2.6,.55,1.3+1.1*((i*3)%4)/3,rk,seed=i)
    plate([[(-4.7,0),(-4.7,4.2)]+[(4.7*math.cos(math.pi-a*math.pi/24),4.2+2.0*math.sin(a*math.pi/24)) for a in range(25)]+[(4.7,0)],circ(1.9,4.0,1.35)],.35,wl,y=3.6,bevel=.06)
    cyl(1.9,3.72,4.0,1.38,.05,gs,rot=(math.pi/2,0,0),b=0);tor(1.9,3.4,4.0,1.38,.12,dk,rot=(math.pi/2,0,0));tor(1.9,3.4,4.0,.5,.06,dk,rot=(math.pi/2,0,0))
    for i in range(8):
        a=i*math.pi/4;tube([(1.9+.5*math.cos(a),3.42,4+.5*math.sin(a)),(1.9+1.36*math.cos(a),3.42,4+1.36*math.sin(a))],.045,dk)
    for s in(-1,1):
        cyl(s*4.55,3.2,2.6,.3,5.4,wl,b=0);cyl(s*4.55,3.2,5.3,.42,.3,dk);cyl(s*4.55,3.2,.2,.45,.4,dk);curl(s*4.1,3.2,4.9,.55,-s,dk,.055)
    # bench and laptop
    box(-.25,1.35,1.25,4.9,1.5,.16,wd,.05)
    for x in(-2.45,1.95):
        for y in(.75,1.95):box(x,y,.62,.2,.2,1.15,wd2,.04)
    box(-.25,1.95,.45,4.4,.12,.14,wd2,.03)
    mt=mat('mt','#9FB2C2',.3,.9)
    box(-.55,1.12,1.375,2.1,1.0,.08,mt,.03);box(-.55,1.1,1.42,1.8,.5,.012,dk,.004);box(-.55,1.62,2.13,2.1,.07,1.42,dk,.045)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(-.55,1.58,2.14),rotation=(math.pi/2,0,0));sp=C.object;sp.scale=(1.94,1.22,1);sp.data.materials.append(img('lap','lap.png',1.5))
    # armoury wall: blades on pegs
    for i,x in enumerate((-3.75,-3.1,-2.45)):
        e=empty(x,3.3,4.55,0,1);blade(mat('s%d'%i,'#C9DBE6',.3,.85),mat('g%d'%i,'#8FA1B4',.35,.9),cy,gp(),mat('r%d'%i,['#F07A32','#3FA7A0','#D9B15A'][i],.7),e,[.46,.54,.42][i]);e.rotation_euler=(0,math.radians(90),0)
    box(-3.1,3.32,4.75,2.2,.16,.14,wd2,.03)
    # shelf, jars, books, cube
    box(-.4,3.25,4.35,1.9,.5,.1,wd,.03)
    for i,x in enumerate((-1.1,-.65,-.2)):cyl(x,3.2,4.62,.15,.4,[cy,gl,cy][i],b=.05);cyl(x,3.2,4.86,.1,.08,dk)
    for i in range(4):box(.12+.13*i,3.2,4.65+.02*(i%2),.1,.32,.5+.04*(i%2),mat('bk%d'%i,['#B5482A','#2F6E7A','#D9B15A','#3B4A78'][i],.7),.015)
    # stool, crate, mug, plant
    cyl(-.55,-.35,.62,.42,.12,wd,b=.04)
    for a in range(3):tube([(-.55+.28*math.cos(a*2.1),-.35+.28*math.sin(a*2.1),.58),(-.55+.42*math.cos(a*2.1),-.35+.42*math.sin(a*2.1),.02)],.045,wd2)
    box(3.55,2.2,.5,1.2,1.0,1.0,wd2,.05);box(3.55,1.69,.5,1.3,.06,.16,wd,.02);box(3.45,2.2,1.2,.75,.65,.42,wd,.04)
    cyl(1.05,1.05,1.48,.14,.3,mat('mg','#F07A32',.4,coat=.4),b=.03);tor(1.22,1.05,1.48,.09,.028,mat('mg2','#F07A32',.4),rot=(math.pi/2,0,0),seg=24)
    lantern(1.65,1.5,1.62,.55,dk,gl);point((1.65,1.0,1.8),60,'#FFC27A',.15);chain(-1.9,1.0,7.0,5.05,dk,.06);lantern(-1.9,1.0,4.5,.7,dk,gl);point((-1.9,.4,4.4),190,'#FFC98A',.25)
    lf=mat('lf','#2C6E72',.8);cyl(4.1,.2,.25,.3,.5,mat('pt','#B5482A',.7),r2=.38)
    for i in range(6):fern(4.1,.2+.04*i,.4,1.0+.25*(i%3),(-1)**i*(.5+.1*i),lf,seed=i)
    e=empty(2.75,-.45,.03,math.radians(-10),1.22);P=pose('idle',2,16);P['nosword']=True;shiba2(mats(),P,e)
    for i in range(5):rock(-4+i*2.1+.4*(i%2),-1.45,-.15,.35,.3,.22,rk,seed=i+9)
    area((-3,-9,10),(0,1,1.5),4,1500,'#FFDDB5');area((7,-5,8),(1,1,2),4,1100,'#A98CFF');area((0,-8,-6),(0,0,-2),6,520,'#C46BE8');area((2.4,3.0,4.3),(0,-3,0),2,260,'#A9DCFF');world('#35318A',.75)
    persp((-.2,-15.5,2.7),(-.05,1,1.62),42)
    sc.render.resolution_x=2000;sc.render.resolution_y=1250;C.view_layer.update()
    pr=[w2c(sc,sc.camera,sp.matrix_world@Vector((a,b,0))) for a,b in((-.5,.5),(.5,-.5))];print('SCREEN',[round(v,5) for p in pr for v in(p.x,1-p.y)])
    render('r/room.png',int(2000*q),int(1250*q),int(20+20*q),exp=.45)
elif k.startswith('foot'):
    v=k[5:];cfg={'moon':('#A9B8FF','#C48BFF','#2C2A78',1.0),'ember':('#FFB27A','#FF7A4A','#4A2233',1.0),'spore':('#BFFFE0','#4FE0B0','#12403F',1.0)}[v]
    gr=mat('gr',('#2A3A8A' if v=='moon' else '#1E5A4A') if v!='ember' else '#4A3034',.85);so=mat('so','#122430',.95);dk=mat('dk','#131E2E',.5);gl=mat('gl','#FFE9C2',em='#FFD08A',es=9);mt=mat('mt','#A9BCCB',.3,.8)
    hz=lambda x,y:1.5*math.exp(-(x/7.5)**2)-.022*(y+.3)**2+.1*math.sin(x*1.3)
    vs=[];fs=[];NX,NY=90,30
    for j in range(NY+1):
        for i in range(NX+1):x=-14+28*i/NX;y=-10+17*j/NY;vs.append((x,y,hz(x,y)))
    for j in range(NY):
        for i in range(NX):a=j*(NX+1)+i;fs.append((a,a+1,a+NX+2,a+NX+1))
    me=bpy.data.meshes.new('h');me.from_pydata(vs,[],fs);me.update();smooth(link(bpy.data.objects.new('h',me),so))
    R=random.Random(2);vs=[];fs=[]
    for i in range(64000):
        x=R.uniform(-13,13);y=R.uniform(-9.5,3.2);z=hz(x,y)
        if abs(x+.3)<1.45 and -1.2<y<.75: continue
        h=R.uniform(.16,.42)*(1.5 if y>1.5 else 1);w=.018;l=R.uniform(-.12,.2);k0=len(vs);vs+=[(x-w,y,z-.02),(x+w,y,z-.02),(x+l*.5+w*.6,y,z+h*.6),(x+l*.5-w*.6,y,z+h*.6),(x+l,y,z+h)];fs+=[(k0,k0+1,k0+2,k0+3),(k0+3,k0+2,k0+4)]
    me=bpy.data.meshes.new('g');me.from_pydata(vs,[],fs);me.update();link(bpy.data.objects.new('g',me),gr)
    L=empty(-.4,-.1,hz(-.4,0)+.03,math.radians(8),1.05);box(0,0,.06,2.5,1.6,.12,mt,.05,par=L);box(0,.05,.125,2.2,.85,.012,dk,.004,par=L);S=empty(0,.78,.1,par=L);S.rotation_euler=(math.radians(-12),0,0);box(0,0,.82,2.5,.08,1.66,mt,.05,par=S)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,-.046,.84),rotation=(math.pi/2,0,0));p=C.object;p.scale=(2.3,1.44,1);p.data.materials.append(img('lap','lap.png',1.7));p.parent=S
    e=empty(2.05,-.35,hz(2.05,-.3)-.02,math.radians(-18),1.12);P=pose('idle',2,16);P['nosword']=True;P['yaw']=.35;NODOG=1;from bpy_extras.object_utils import world_to_camera_view as wcv
    e=empty(-3.2,.3,hz(-3.2,.3)+2.2,0,1);blade(sl(),go(),mat('ru','#8FF0FF',em='#4FD8F5',es=4),gp(),mat('rb','#F07A32',.7),e,.62);e.rotation_euler=(0,math.radians(82),0)
    lantern(3.5,-.2,hz(3.5,-.2)+.42,.8,dk,gl);point((3.5,-.8,hz(3.5,0)+.6),120,'#FFC27A',.2)
    for i,(x,y,h) in enumerate([(-6.4,-.6,1.7),(-5.6,-1,1.2),(5.9,-.5,1.8),(6.8,-1.1,1.3),(-8.2,-.4,1.5),(8.4,-.6,1.6)]):fern(x,y,hz(x,y)-.1,h,(-1)**i*.7,gr,seed=i)
    area((-6,8,9),(0,0,1),7,3800,cfg[0]);area((8,-3,6),(0,0,1),5,380,cfg[1]);area((-5,-10,6),(0,0,1.5),6,900,'#FFF1E0');world(cfg[2],.9)
    cc=persp((0,-15,3.0),(.1,0,1.75),50);sc.render.resolution_x=1920;sc.render.resolution_y=860;bpy.context.view_layer.update();a=wcv(sc,cc,e.location);b_=wcv(sc,cc,e.location+Vector((0,0,1.12)));print('DOG',a.x*1920,(1-a.y)*860,(b_.y-a.y)*860);render(f'r5/{k}.png',int(1920*q),int(860*q),int(20+16*q),exp=.35)
print('OK',k)
