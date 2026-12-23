import sys;sys.path.insert(0,'.')
from shiba2 import *
import lib
k=sys.argv[1];q=float(sys.argv[2]);R=random.Random(11)
def grow(p,d,L,r,m,depth,tips,curlk=1.0,seed=0):
    """curling branch; returns tips"""
    rr=random.Random(seed);pts=[Vector(p)];d=Vector(d).normalized();n=16;tw=rr.uniform(-1,1)
    for i in range(n):
        t=i/n;ang=(.09+.17*t*t)*curlk*(1 if tw>0 else -1);d=Vector((d.x*math.cos(ang)-d.z*math.sin(ang),d.y+rr.uniform(-.05,.05),d.x*math.sin(ang)+d.z*math.cos(ang))).normalized();pts.append(pts[-1]+d*L/n)
    tube([tuple(a) for a in pts],r,m,taper=lambda t:1-.82*t,res=5)
    for i in range(5,n+1,3):tips.append((pts[i],r*(1-.8*i/n)))
    if depth:
        for j in range(3):
            i=rr.randint(4,n-3);e=(pts[i+1]-pts[i]).normalized();s=1 if j%2 else -1;a=s*rr.uniform(.6,1.15);e=Vector((e.x*math.cos(a)-e.z*math.sin(a),e.y+rr.uniform(-.3,.3),e.x*math.sin(a)+e.z*math.cos(a)));grow(pts[i],e,L*rr.uniform(.5,.7),r*(1-.8*i/n)*.85,m,depth-1,tips,curlk*1.2,seed*7+j+1)
def frond(p,L,m,seed):
    rr=random.Random(seed);x,y,z=p;w=rr.uniform(-.35,.35);f=rr.uniform(1.2,2.4);h=rr.uniform(0,6)
    tube([(x+w*(i/14)**1.4+.09*math.sin(i/14*f*5+h)*i/14,y,z-L*i/14) for i in range(15)],rr.uniform(.012,.03),m,taper=lambda t:1-.6*t,res=2)
def shell(x,y,z,s,m,turns=3.1,fl=1,rot=0):
    pts=[];n=150
    for i in range(n):
        t=i/(n-1);a=t*turns*2*math.pi+rot;r=s*(.05+.95*t**1.25);pts.append((x+fl*r*math.cos(a),y,z+r*math.sin(a)))
    cu=tube(pts,s*.25,m,taper=lambda t:.10+.9*t**1.25,res=6)
    for i in range(24,n,4):
        t=i/(n-1);rr=s*.25*(.10+.9*t**1.25)*1.04;p=pts[i];o=tor(p[0],p[1],p[2],rr,rr*.10,m,seg=20);d=Vector(pts[i])-Vector(pts[i-1]);o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
def lampost(x,y,z,h,m,gl,s=1,both=True):
    tube([(x,y,z),(x+.03,y,z+h*.5),(x,y,z+h)],.06*s,m);cyl(x,y,z+.08,.2*s,.16,m)
    for f in((-1,1) if both else(1,)):
        curl(x,y,z+h-.1,.42*s,f,m,.045*s,1.4);ball(x+f*.80*s,y,z+h-.42*s,.20*s,.20*s,.20*s,gl);tube([(x+f*.80*s,y,z+h-.2*s),(x+f*.80*s,y,z+h-.08*s)],.02,m)
    curl(x,y,z+h*.55,.22*s,1,m,.025*s,1.3)
def cobble(x0,x1,y,z,m,seed=0,topf=lambda x:0):
    rr=random.Random(seed);x=x0
    while x<x1:
        w=rr.uniform(.34,.72);o=ball(x+w/2,y+rr.uniform(-.1,.1),z+topf(x+w/2)-.10,w*.56,.55,rr.uniform(.18,.26),m,seg=20);o.rotation_euler=(0,rr.uniform(-.1,.1),0);x+=w*.88
if k=='far':
    lib.FOG[:]=['#6E7BE8',.46,.34,0,8];st=mat('st','#2B2C74',.9,bump=2)
    for x,z,s,f,ro in((-7.6,3.2,2.3,1,.4),(-4.3,1.7,1.5,-1,1.2),(5.6,2.3,1.9,1,2.2),(8.8,4.6,1.6,-1,.2),(2.8,1.0,1.0,1,.9)):shell(x,2+.3*f,z,s,st,fl=f,rot=ro)
    for i,x in enumerate((-9.6,-6.0,7.3,10)):
        t=[];grow((x,4,-1),(.08*(-1)**i,0,1),9.5,.42,st,1,t,.35,seed=i+3)
    for i in range(16):spike(-10+i*1.35,3,10.6,.35+.25*R.random(),1.3+2.2*R.random(),st,seed=i)
    for i in range(18):fern(-10+i*1.2,1,-.2,1.2+1.4*R.random(),(-1)**i*.7,st,seed=i)
    area((0,8,7),(0,0,4),14,3400,'#BFD8FF');area((0,-9,14),(0,0,4),16,900,'#9A8CFF');world('#3C3FA0',.6);ortho(0,4.6,18);render('r2/far.png',int(1700*q),int(960*q),22)
elif k=='tree':
    lib.FOG[:]=['#5A4FD0',.05,.42,-.5,3.6];bk=mat('bk','#3A3286',.85,bump=5);gA=mat('gA','#8FD4FF',em='#3FA2FF',es=1.25,fog=N0);gB=mat('gB','#B79BFF',em='#8A5CFF',es=1.25,fog=N0);gC=mat('gC','#F2A6FF',em='#E85CFF',es=1.0,fog=N0)
    tips=[]
    for j in range(11):
        a=j*2*math.pi/11;pts=[]
        for i in range(34):
            t=i/33;tw=a+t*2.6;r=1.55*(1-t)**2.4+.50-.12*t+.55*max(0,t-.72)**1.2*3;pts.append((2.9+r*math.cos(tw)+.35*math.sin(t*3),1.0+.6*r*math.sin(tw),-.5+6.1*t))
        tube(pts,.30,bk,taper=lambda t:1.05-.42*t,res=6)
        if j%2==0:
            p=pts[-1];d=(math.cos(a+2.6)*1.5,.25*math.sin(a+2.6),.75);grow(p,d,5.2,.24,bk,2,tips,.8,seed=j+21)
    for j in range(8):
        a=-.2+j*.5;s=1 if j%2 else -1;pts=[(2.9+s*(1.2+3.2*t),.4,-.35+.55*math.sin(t*3+j)*(1-t)-.25*t) for t in [i/16 for i in range(17)]];tube(pts,.17,bk,taper=lambda t:1-.8*t)
    rr=random.Random(5);rr.shuffle(tips)
    for i,(p,r) in enumerate(tips[:260]):
        if p.z<3.4:continue
        for u in range(3):frond((p.x+rr.uniform(-.2,.2),p.y+rr.uniform(-.3,.3),p.z),rr.uniform(.8,3.0),[gA,gB,gC,gA][(i+u)%4],i*5+u)
        ball(p.x,p.y-.1,p.z,.05,.05,.05,gA,seg=10)
    dk=mat('dk','#17153F',.5,fog=N0);gl=mat('gl','#FFE2B8',em='#FFC277',es=7,fog=N0)
    # a hollow in the trunk that glows
    tor(2.75,.0,2.55,.5,.10,bk,rot=(math.pi/2,0,0)).scale=(.8,1.25,1);ball(2.75,.1,2.55,.36,.1,.56,mat('ho','#FFD9A8',em='#FF9A4A',es=1.6,fog=N0));point((2.75,-1.0,2.5),260,'#FF9E5A',.4)
    for i in (5,17,40):
        if i<len(tips):
            p=tips[i][0];
            if p.z>4:chain(p.x,-.6,p.z,p.z-1.0,dk,.05);lantern(p.x,-.6,p.z-1.55,.55,dk,gl);point((p.x,-1.3,p.z-1.5),90,'#FFC98A',.2)
    area((-6,-6,9),(3,0,4),7,900,'#8FC8FF');area((8,5,6),(3,0,4),6,1500,'#D98CFF');area((2.5,5,7),(3,0,4),8,1500,'#9FD0FF');world('#3A2F92',.55);ortho(0,4.6,18);render('r2/tree.png',int(1920*q),int(1080*q),int(24*max(q,.6)))
elif k=='ledge':
    lib.FOG[:]=['#7A46B8',.0,.30,-4.4,-.6];st=mat('st','#2A2A66',.85,bump=5);tp=mat('tp','#4A4FA6',.75,bump=5);dk=mat('dk','#14143C',.5);gl=mat('gl','#E9F6FF',em='#9FDCFF',es=6,fog=N0);lf=mat('lf','#3B5CB8',.7);lf2=mat('lf2','#8A46B8',.7);mu=mat('mu','#F07A9A',.5,em='#FF6E9A',es=.8,fog=N0)
    top=lambda x:.10*math.sin(x*1.1)-(.9*max(0,abs(x+.2)-7.4))
    cobble(-7.6,7.4,0,0,tp,3,top);cobble(-7.2,7.0,-.45,-.22,st,8,top)
    rr=random.Random(4)
    for i in range(70):
        x=rr.uniform(-7,6.8);d=rr.random();lim=.4+3.0*math.exp(-((x+.3)/4.4)**2);rock(x,.3-.4*rr.random(),-.35-d*lim,.75,.6,.5,st,seed=i,amp=.25,sub=3)
    for i in range(26):
        x=-6.6+i*.52;lim=.4+3.0*math.exp(-((x+.3)/4.4)**2);spike(x,.1*(i%3)-.1,-.2-lim,.2+.14*rr.random(),.6+1.5*rr.random(),st,seed=i)
    for i in range(13):
        x=-6.4+i*1.05;tube([(x+.3*math.sin(j*.8+i),-.5,-.3-j*.22) for j in range(9)],.035,dk,taper=lambda t:1-.8*t)
    lampost(-5.2,.1,.05,3.3,dk,gl,1.0);point((-6.0,-.7,2.9),160,'#A9E0FF',.2);point((-4.4,-.7,2.9),160,'#A9E0FF',.2)
    lampost(5.6,.2,.0,2.3,dk,gl,.8,False);point((6.2,-.6,1.9),110,'#A9E0FF',.2)
    shell(4.3,.35,.55,.72,tp,2.6,1,.5);shell(-2.9,.5,.35,.45,tp,2.4,-1,1.1)
    for i in range(17):
        x=-7.1+i*.88
        if abs(x-.3)<1.3:continue
        fern(x,.3-.6*(i%2),top(x)-.02,.55+.75*rr.random(),(-1)**i*.4,lf if i%3 else lf2,seed=i)
    for x,h in((-3.6,.42),(-3.3,.28),(2.6,.5),(2.95,.3),(6.4,.4)):
        cyl(x,-.45,h/2,.04,h,tp,b=0);b=ball(x,-.45,h,.19,.19,.13,mu)
    sl=mat('sl','#C6D3EA',.35,.6);go=mat('go','#8F9BC4',.35,.9);ru=mat('ru','#9FF0FF',em='#5FDCFF',es=5,fog=N0);e=empty(3.5,.3,1.62,0,1);blade(sl,go,ru,mat('gp','#26264F',.8),mat('rb','#8A46B8',.7),e,.42);e.rotation_euler=(0,rad(78),0)
    area((-5,-6,8),(0,0,0),6,900,'#A9C4FF');area((5,6,6),(0,0,0),8,1700,'#8FB8FF');area((6,-4,-4),(0,0,-2),6,520,'#E07AE0');world('#2F2C80',.6);ortho(0,-.05,16);render('r2/ledge.png',int(1920*q),int(1140*q),int(26*max(q,.6)))
elif k=='frame':
    lib.FOG[:]=['#0B0822',.75,0,0,1];b=mat('b','#07051A',.95)
    for sx in(-1,1):
        for j in range(7):
            t=[];grow((sx*(9.6-.2*j),0,-5+1.5*j),(-sx*(.55+.1*(j%3)),0,.9-.24*j),4.6+.8*(j%3),.30-.02*j,b,1,t,.9,seed=j+(40 if sx>0 else 70))
            for i,(p,r) in enumerate(t[::2]):
                a=math.atan2(p.z,p.x)+i*1.7;o=ball(p.x+.22*math.cos(a),0,p.z+.22*math.sin(a),.24,.02,.085,b,seg=14);o.rotation_euler=(0,-a,0)
    for i in range(24):spike(-9.6+i*.83,0,5.3,.22+.2*R.random(),.5+1.7*R.random()*(abs(i-12)/12+.25),b,seed=i)
    for i in range(20):fern(-9.4+i*1.0,0,-5.4,.9+1.7*(abs(i-10)/10)**1.4+.4*R.random(),(-1)**i*.8,b,seed=i)
    area((0,6,2),(0,0,0),12,240,'#6F5CFF');world('#0B0822',.4);ortho(0,0,18.4);render('r2/frame.png',int(1700*q),int(960*q),18)
elif k=='pool':
    # side wall for the descent, tiles vertically (period 14)
    PZ=14;lib.FOG[:]=['#0E3F6B',.10,0,0,1];st=mat('st','#123A5C',.85,bump=3);co=mat('co','#1F6E86',.7,bump=4);mu=mat('mu','#FF9AB8',.45,em='#FF6FA0',es=1.5,fog=N0);cy=mat('cy','#8FF5E6',.4,em='#4FF0DC',es=2.6,fog=N0);vi=mat('vi','#C49BFF',.5,em='#A06BFF',es=1.4,fog=N0)
    rr=random.Random(3);items=[]
    for i in range(34):items.append(('r',-3.2+rr.random()*1.5,rr.uniform(0,PZ),rr.uniform(.9,1.7),i))
    for i in range(11):items.append(('m',-1.6+rr.random()*.9,rr.uniform(0,PZ),rr.uniform(.35,.95),i))
    for i in range(7):items.append(('c',-1.9+.5*rr.random(),i*2+rr.random(),rr.uniform(1.0,1.9),i))
    for dz in(-PZ,0,PZ):
        for t,x,z,s,i in items:
            z=z+dz
            if z<-4 or z>PZ+4:continue
            if t=='r':rock(x,.6,z,s*.9,.8,s*.8,st,seed=i,amp=.35,sub=4)
            elif t=='m':
                m=[mu,vi,cy][i%3];tube([(x-.5,0,z-.35*s),(x-.1,-.1,z-.2*s),(x+.18*s,-.15,z+.05)],.07*s+.02,co);o=ball(x+.2*s,-.15,z+.12*s,.55*s,.55*s,.24*s,m);cyl(x+.2*s,-.15,z+.06*s,.5*s,.05,co)
            else:
                g=[];grow((x-.6,0,z),(1,0,.5*(-1)**i),1.6*s,.13,co,1,g,1.0,seed=i+5)
                for p,_ in g[::2]:ball(p.x,p.y-.05,p.z,.055,.055,.055,cy,seg=12)
    area((6,-6,7),(-1,0,7),12,2100,'#7FE6FF');area((4,6,7),(-1,0,7),12,1500,'#B08CFF');world('#0F3A66',.6);ortho(-1.4,7,PZ);sc.render.resolution_x=1;render('r2/pool.png',int(500*q),int(1400*q),int(22*max(q,.6)))
elif k=='hive':
    lib.FOG[:]=['#FFB04A',.0,.18,0,9];w1=mat('w1','#8A4A1C',.6,bump=4);am=mat('am','#FFC25C',.35,em='#FF7A12',es=.55);am2=mat('am2','#FFE0A0',.35,em='#FF9A20',es=1.1);dk=mat('dk','#3A1C18',.7)
    s=1.02;rr=random.Random(9)
    for r in range(-1,9):
        for c in range(-8,9):
            x=c*s*1.75+(s*.875 if r%2 else 0);z=r*s*1.52;d=math.hypot((x-1)/9,(z-5)/5.2);y=1.4*rr.random()+1.0*(1-d)
            hexo=lambda R0:[(R0*math.cos(math.pi/6+i*math.pi/3),R0*math.sin(math.pi/6+i*math.pi/3)) for i in range(6)]
            plate([hexo(s*1.0),hexo(s*.80)],1.1,w1,x=x,y=y,z=z,bevel=.05)
            u=rr.random();m=am2 if u<.16*(1.4-d) else am if u<.62*(1.35-d) else dk;plate([hexo(s*.82)],.2,m,x=x,y=y+.5,z=z,bevel=.02)
            if False:tube([(x+.1,y-.5,z-.5),(x+.12,y-.5,z-1.0),(x+.1,y-.5,z-1.35)],.09,am2,taper=lambda t:.5+.8*t)
    area((-6,-9,11),(0,0,4),6,2300,'#FFD9A0');area((8,-5,3),(0,0,4),6,900,'#FF7A5A');world('#6A3018',.5);ortho(0,4.6,18);render('r2/hive.png',int(1700*q),int(960*q),int(22*max(q,.6)),alpha=False)
print('OK',k)
