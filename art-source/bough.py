import sys
src=open('scenes.py').read();q=float(sys.argv[1]);sys.argv=['x','none',str(q)]
exec(src[:src.index("if k=='far':")])
lib.FOG[:]=['#6A55DC',.06,.0,0,1];bk=mat('bk','#43398F',.85,bump=5);gA=mat('gA','#8FD4FF',em='#3FA2FF',es=1.25,fog=N0);gB=mat('gB','#B79BFF',em='#8A5CFF',es=1.25,fog=N0);gC=mat('gC','#F2A6FF',em='#E85CFF',es=1.0,fog=N0);lf=mat('lf','#FFA6CF',.6,em='#FF7DB8',es=.55,fog=N0);lf2=mat('lf2','#B08CFF',.6,em='#8A5CFF',es=.5,fog=N0)
tips=[];rr=random.Random(8)
Z=lambda x:8.9-.35*math.sin((x+2)*.42)-.05*max(0,x)**1.05
for j in range(6):
    a=j*math.pi/3;tube([(x,.4*math.sin(a+x*.55),Z(x)+(.42-.012*(x+11))*math.cos(a+x*.55)) for x in [-11+i*.4 for i in range(56)]],.30,bk,taper=lambda t:1.25-.45*t,res=6)
for i in range(15):
    x=-9.6+i*1.4+rr.uniform(-.3,.3);t=[];s=(-1)**i;grow((x,-.2,Z(x)-.2),(s*.9,-.1,-.42 if i%3 else -.75),rr.uniform(1.5,2.9),.13,bk,1,t,1.1,seed=i+3);tips+=t
rr.shuffle(tips)
for i,(p,r) in enumerate(tips[:170]):
    for u in range(2):frond((p.x+rr.uniform(-.2,.2),p.y+rr.uniform(-.3,.3),p.z),rr.uniform(.5,1.9)*(1.0+.5*(abs(p.x)/9)),[gA,gB,gC,gA][(i+u)%4],i*5+u)
    for u in range(7):
        o=ball(p.x+rr.uniform(-.35,.35),p.y-.2+rr.uniform(-.3,.3),p.z+rr.uniform(-.25,.3),.17,.03,.08,lf if i%3 else lf2,seg=12);o.rotation_euler=(rr.uniform(-.5,.5),rr.uniform(0,3),0)
dk=mat('dk','#17153F',.5,fog=N0);gl=mat('gl','#FFE2B8',em='#FFC277',es=7,fog=N0)
for x,L,s in((-8.1,2.7,.55),(1.9,2.2,.5),(5.0,3.6,.62),(8.0,2.0,.5)):
    chain(x,-.7,Z(x)-.2,Z(x)-L-.14,dk,.05);lantern(x,-.7,Z(x)-L-.5,s,dk,gl);point((x,-1.5,Z(x)-L-.4),120,'#FFC98A',.2)
area((-6,-6,12),(0,0,7),7,900,'#8FC8FF');area((8,5,5),(0,0,7),6,1500,'#FF9CCB');area((0,-7,2),(0,0,8),9,700,'#C79BFF');world('#3A2F92',.55);ortho(0,4.6,18);render('r3/bough.png',int(1920*q),int(1080*q),int(24*max(q,.6)))
