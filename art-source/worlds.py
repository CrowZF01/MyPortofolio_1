from shiba2 import *
import lib
def go():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
    for c in (bpy.data.meshes,bpy.data.curves,bpy.data.materials,bpy.data.lights,bpy.data.cameras):
        for d in list(c):c.remove(d)
G=lambda n,c,e,s:mat(n,c,.35,em=e,es=s,fog=N0)
R=random.Random(3)
for w in sys.argv[2:]:
    go();q=float(sys.argv[1]);T_=empty(0,0,0);T_.rotation_euler=(rad(14),rad(16),0)
    if w=='web':
        ball(0,0,0,.95,.95,.95,mat('a','#3E6BFF',.4,fog=N0),par=T_);m=G('b','#BFF0FF','#6FE0F7',2.2)
        for a in range(4):tor(0,0,0,.98,.022,m,rot=(math.pi/2,0,a*math.pi/4),par=T_)
        for h in(-.5,0,.5):tor(0,0,h,.98*math.sqrt(1-h*h),.022,m,par=T_)
        tor(0,0,0,1.42,.03,G('c','#FFD9A8','#FFB46B',1.6),rot=(rad(12),0,0),par=T_)
    if w=='data':
        m=G('a','#FF9FC4','#FF5E9C',.9);o=ball(0,0,0,.62,.62,.62,m,par=T_,seg=8)
        for p in o.data.polygons:p.use_smooth=False
        n=[(1.15*math.cos(a)*math.cos(b),1.15*math.sin(a)*math.cos(b),1.15*math.sin(b)) for a,b in[(R.uniform(0,6.3),R.uniform(-1.1,1.1)) for _ in range(15)]];k=G('k','#FFE3F0','#FFB3D6',2)
        for i,p in enumerate(n):
            ball(*p,.10,.10,.10,k,par=T_,seg=16)
            for q2 in sorted(n,key=lambda v:sum((v[c]-p[c])**2 for c in range(3)))[1:3]:tube([p,q2],.016,k,T_)
    if w=='mobile':
        ball(0,0,0,.66,.66,.66,mat('a','#7C5CF0',.5,fog=N0),par=T_);b=mat('b','#241D78',.4,fog=N0);s=G('s','#BFEFFF','#7FD4FF',1.3)
        for i in range(4):
            a=i*math.pi/2+.35;e=empty(1.15*math.cos(a),1.15*math.sin(a)*.8-.1,.12*(-1)**i,0,1,T_);e.rotation_euler=(rad(6),rad(-10+7*i),a*.12);box(0,0,0,.52,.09,.92,b,.05,par=e);box(0,-.05,0,.42,.03,.78,s,.02,par=e)
    if w=='back':
        m=mat('a','#3B47C4',.4,fog=N0);l=G('l','#B8FFE9','#4FF0C8',2.4)
        for i,z in enumerate((-.72,-.24,.24,.72)):cyl(0,0,z,.88-.08*abs(i-1.5),.34,m,b=.05,par=T_);tor(0,0,z,.90-.08*abs(i-1.5),.03,l,par=T_)
        for i in range(5):a=i*1.257;tube([(1.0*math.cos(a),1.0*math.sin(a),-.8),(1.22*math.cos(a+.3),1.22*math.sin(a+.3),0),(1.0*math.cos(a+.6),1.0*math.sin(a+.6),.8)],.03,l,T_)
    if w=='ui':
        ball(0,0,0,.72,.72,.72,mat('a','#FF9A6B',.5,fog=N0),par=T_);cs=[G('c%d'%i,c,c,.5) for i,c in enumerate(('#6FE0F7','#FF9FC4','#FFD36B','#B08CFF','#8FF0C0'))]
        for i in range(5):
            p=[((1.02+.05*i)*math.cos(a),(1.02+.05*i)*math.sin(a),-.62+.31*i+.12*math.sin(a*2)) for a in[i*1.2+u*.17 for u in range(24)]];tube(p,.085,cs[i],T_,taper=lambda t:.25+math.sin(math.pi*t))
    area((-4,-5,5),(0,0,0),3,420,'#FFF0E0');area((4,2,3),(0,0,0),3,700,'#8FC8FF');area((-3,3,-3),(0,0,0),3,420,'#D77BFF');world('#4A4C98',.7);ortho(0,0,3.3);render(f'r5/wd_{w}.png',int(360*q),int(360*q),26,exp=.2)
print('OKW')
