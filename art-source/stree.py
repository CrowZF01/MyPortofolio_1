import sys,json
src=open('scenes.py').read();q=float(sys.argv[1]);sys.argv=['x','none',str(q)]
exec(src[:src.index("if k=='far':")])
from bpy_extras.object_utils import world_to_camera_view as wcv
lib.FOG[:]=['#6A55DC',.05,.0,0,1];bk=mat('bk','#43398F',.85,bump=5);gA=mat('gA','#8FD4FF',em='#3FA2FF',es=1.25,fog=N0);gB=mat('gB','#B79BFF',em='#8A5CFF',es=1.25,fog=N0);gC=mat('gC','#F2A6FF',em='#E85CFF',es=1.0,fog=N0)
lv=[mat('l0','#FFA6CF',.6,em='#FF7DB8',es=.5,fog=N0),mat('l1','#B08CFF',.6,em='#8A5CFF',es=.45,fog=N0),mat('l2','#7FA6FF',.6,em='#4F7DFF',es=.4,fog=N0),mat('l3','#FFC2DE',.6,em='#FF9CCB',es=.5,fog=N0)]
rr=random.Random(12)
E=[(-4.3,3.9),(-3.3,7.0),(0.1,8.5),(3.5,7.0),(4.4,3.9)]
C=[((-.1,2.2),(-2.2,2.5)),((-.2,3.4),(-1.6,6.6)),((0,4.2),(.7,6.6)),((.2,3.4),(1.7,6.5)),((.1,2.2),(2.3,2.4))]
def bez(a,b,c,d,t):u=1-t;return tuple(u**3*a[i]+3*u*u*t*b[i]+3*u*t*t*c[i]+t**3*d[i] for i in(0,1))
paths=[]
for (ex,ez),(c1,c2) in zip(E,C):paths.append([bez((0,.1),c1,c2,(ex,ez),i/40) for i in range(41)])
for n,p in enumerate(paths):
    for s in range(3):
        a0=s*2.1+n
        tube([(x+.17*(1-i/40)*math.cos(a0+i*.22),.18*(1-i/40)*math.sin(a0+i*.22)-.1*(n%2),z+.05*(1-i/40)*math.sin(a0+i*.3)) for i,(x,z) in enumerate(p)],.24,bk,taper=lambda t:1.25*(1-t)**1.1+.22,res=6)
for j in range(9):
    a=j*2*math.pi/9;pts=[(( .62*(1-t)**2.2+.26)*math.cos(a+t*2.3)+.02,.5*(.62*(1-t)**2.2+.26)*math.sin(a+t*2.3),-.1+3.0*t) for t in[i/26 for i in range(27)]];tube(pts,.21,bk,taper=lambda t:1.1-.45*t,res=6)
tips=[]
for n,p in enumerate(paths):
    for m_,f in enumerate((16,22,27,32,36)):
        x,z=p[f];s=(-1)**(m_+n);g=[];dx,dz=p[f][0]-p[f-2][0],p[f][1]-p[f-2][1];L=math.hypot(dx,dz);dx,dz=dx/L,dz/L;an=s*(.9+.3*rr.random());grow((x,-.05,z),(dx*math.cos(an)-dz*math.sin(an),rr.uniform(-.2,.2),dx*math.sin(an)+dz*math.cos(an)),rr.uniform(1.1,1.9),.075,bk,1,g,1.0,seed=n*9+m_);tips+=g
rr.shuffle(tips)
for i,(p,r) in enumerate(tips[:260]):
    near=min(math.hypot(p.x-ex,p.z-ez) for ex,ez in E)
    if near<.72:continue
    for u in range(8):
        o=ball(p.x+rr.gauss(0,.27),p.y-.1+rr.uniform(-.3,.35),p.z+rr.gauss(0,.24),.15,.03,.075,lv[(i+u*(i%3))%4],seg=10);o.rotation_euler=(rr.uniform(-.5,.5),rr.uniform(0,3),0)
    if i%3==0 and p.z>2.6:frond((p.x,p.y+.2,p.z),rr.uniform(.6,1.7),[gA,gB,gC][i%9//3],i)
st=mat('st','#2A2A66',.85,bump=5,fog=N0);tp=mat('tp','#4A4FA6',.75,bump=5,fog=N0)
for i in range(64):
    x=rr.gauss(0,1.35);x=max(-2.9,min(2.9,x));h=.42*math.exp(-(x/2.2)**2);rock(x,rr.uniform(-.7,.6),-.55+h*.8,.55,.6,.32,tp if i%3 else st,seed=i,amp=.18,sub=3)
for i in range(26):
    x=rr.uniform(-1.9,1.9);rock(x,.2,-.95-.9*math.exp(-(x/1.2)**2)*rr.random(),.55,.5,.45,st,seed=i+99,amp=.3,sub=3)
# three great roots and their smaller kin, reaching into the dark
for j in range(11):
    s=(-1)**j;big=j<3;x0=[-.9,1.0,.1][j] if big else rr.uniform(-2.2,2.2);L=[2.5,2.45,2.3][j] if big else rr.uniform(.9,1.9);dr=[-2.6,2.7,.5][j] if big else x0*.7+rr.uniform(-.6,.6);y=-.5-.12*(j%4);ph=rr.uniform(0,6)
    pts=[(x0+dr*t**1.25+.22*math.sin(t*6+ph)*t,y,-.25-L*t+.16*math.sin(t*5+ph)*t) for t in[i/30 for i in range(31)]];tube(pts,.27 if big else .13,bk,taper=lambda t:1.05*(1-t)**.8+.05,res=5)
    for k in range(4 if big else 2):
        f=9+5*k;px,py,pz=pts[f];sd=(-1)**k;tube([(px+sd*.9*u+.1*math.sin(u*7),py,pz-.75*u**.8) for u in[i/14 for i in range(15)]],.08 if big else .045,bk,taper=lambda t:1-.9*t)
    if big:ball(pts[-1][0],y-.05,pts[-1][2],.07,.07,.07,gA,seg=12)
for j in range(6):
    s=1 if j%2 else -1;pts=[(s*(.35+(1.7+.25*j)*u),-.35+.1*(j%3),.35*(1-u)**1.5-.34*u+.07*math.sin(u*9+j)) for u in[i/18 for i in range(19)]];tube(pts,.17,bk,taper=lambda t:1-.85*t)
lf=mat('lf','#4A56C0',.7,fog=N0);lf2=mat('lf2','#8A4EC0',.7,fog=N0);mu=mat('mu','#F07A9A',.5,em='#FF6E9A',es=.8,fog=N0)
for i in range(13):
    x=-2.7+i*.45
    if 1.0<x<2.5 or abs(x)<.7:continue
    fern(x,-.4+.5*(i%2),-.35+.3*math.exp(-(x/2.8)**2),.45+.5*rr.random(),(-1)**i*.4,lf if i%3 else lf2,seed=i)
for x,h in((-1.6,.4),(-1.3,.26),(2.75,.3)):z=-.35;cyl(x,-.8,z+h/2,.04,h,tp,b=0);ball(x,-.8,z+h,.18,.18,.12,mu)
ball(.02,-.62,1.35,.2,.08,.33,mat('ho','#FFD9A8',em='#FF9A4A',es=2.2,fog=N0));tor(.02,-.58,1.35,.28,.07,bk,rot=(math.pi/2,0,0)).scale=(.8,1.3,1);point((.02,-1.4,1.3),110,'#FF9E5A',.3)
area((-6,-6,10),(0,0,4),7,1000,'#8FC8FF');area((7,5,7),(0,0,5),6,1500,'#FF9CCB');area((0,6,8),(0,0,4),8,1500,'#9FD0FF');world('#3A2F92',.55);cam=ortho(0,3.35,12.4)
W0,H0=1500,1500;sc.render.resolution_x=W0;sc.render.resolution_y=H0;bpy.context.view_layer.update()
pr=lambda x,z:[round((x)/12.4+.5,4),round(.5-(z-3.35)/12.4,4)]
json.dump([[pr(x,z) for x,z in p[::2]] for p in paths],open('r5/stree.json','w'));print(pr(0,0))
render('r5/stree.png',int(W0*q),int(H0*q),int(20*max(q,.6)))
print('OKTREE')
