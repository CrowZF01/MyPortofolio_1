import sys;sys.path.insert(0,'.')
from lib import *
import lib
which=sys.argv[1];q=float(sys.argv[2]) if len(sys.argv)>2 else 1
R=random.Random(4)
def rep(f,P):
    for k in(-1,0,1):f(k*P)
if which=='far':
    P=22;lib.FOG[:]=['#7DB0CE',.34,.42,0,9]
    st=mat('st','#2A4560',.9,bump=1.5)
    def seg(ox):
        for i,(w,h) in enumerate([(5.2,8.6),(3.4,6.6),(5.8,9.4),(3.6,7.2)]):
            x=ox+[-8.2,-3.3,2.0,7.6][i]
            out=[(-w/2-.55,-1),(-w/2-.55,h+1.2),(w/2+.55,h+1.2),(w/2+.55,-1)]
            a=lancet(w*.40,h*.5,h*.72,-w*.235);b=lancet(w*.40,h*.5,h*.72,w*.235)
            plate([out,a,b,circ(0,h*.80,w*.15)],.5,st,x=x,y=6,z=0,bevel=.07)
            plate([lancet(w+.5,h*.62,h+.6),lancet(w,h*.6,h+.15)],.4,st,x=x,y=5.6,bevel=.06)
            for s in(-1,1):
                cyl(x+s*(w/2+.45),5.4,5,.28,14,st,b=0);cyl(x+s*(w/2+.45),5.4,h*.6,.42,.3,st);cyl(x+s*(w/2+.45),5.4,h+1.2,.4,1.6,st,r2=.02,b=0)
            for j in range(3):spike(x-w*.3+j*w*.3,5,12,.4+.2*R.random(),2+2.4*R.random(),st,seed=j+i*5)
    rep(seg,P);area((0,-6,22),(0,4,5),30,9000,'#BFE6FF');world('#4F7FA0',.55);H=10;Z=5
elif which=='mid':
    P=18;lib.FOG[:]=['#4A82A8',.14,.42,0,6]
    st=mat('st','#1C3148',.85,bump=2);dk=mat('dk','#142536',.7);gl=mat('gl','#FFE9C2',em='#FFD9A0',es=7,fog=[0,0,0]);cy=mat('cy','#9FF0FF',em='#4FD8F5',es=2.6,fog=[0,0,0])
    def seg(ox):
        for i,x0 in enumerate((-4.5,4.5)):
            x=ox+x0;w=6.6;h=8.2
            plate([[(-4.5,-1),(-4.5,11),(4.5,11),(4.5,-1)],lancet(w,4.4,h)],.8,st,x=x,y=2,bevel=.08)
            plate([lancet(w+.55,4.45,h+.45),lancet(w-.05,4.4,h-.05)],.5,dk,x=x,y=1.5,bevel=.07)
            for s in(-1,1):
                for d in(-.34,0,.34):cyl(x+s*4.0+d,1.2-(.25 if d==0 else 0),3,.19 if d else .25,8.6,st,b=0)
                box(x+s*4.0,1.1,.45,1.5,1.1,.9,st,.08);box(x+s*4.0,1.1,4.5,1.45,1.0,.32,st,.08);box(x+s*4.0,1.1,4.85,1.2,.9,.2,dk,.05)
                tube([(x+s*4.0,.72,1.2),(x+s*4.0,.72,2.6),(x+s*4.0+.18,.74,2.85),(x+s*4.0+.18,.74,4.1)],.028,cy)
                tor(x+s*4.0,.72,2.05,.17,.024,cy,rot=(math.pi/2,0,0))
                curl(x+s*3.55,1.2,5.4,.62,-s,dk,.06);curl(x+s*3.5,1.2,6.5,.42,-s,dk,.045)
            chain(x+(.9 if i else -1.1),.9,11,6.12-i*.7,dk);lantern(x+(.9 if i else -1.1),.9,5.35-i*.7,1.0,dk,gl)
            point((x+(.9 if i else -1.1),.2,5.3-i*.7),180,'#FFCF90',.4)
            curl(x-.02,1.4,h+.3,.55,1,dk,.06);curl(x+.02,1.4,h+.3,.55,-1,dk,.06)
    rep(seg,P);area((0,-9,20),(0,2,5),22,2600,'#A9D8F5');area((0,14,8),(0,0,5),26,2200,'#BFE8FF');world('#2B4F6B',.4);H=10;Z=5
elif which=='near':
    P=20;lib.FOG[:]=['#3A6C8E',.06,.34,-.6,2.2]
    st=mat('st','#13243A',.85,bump=2.2);dk=mat('dk','#0F1C2C',.6);sl=mat('sl','#B9CEDB',.3,.85);ru=mat('ru','#8FF0FF',em='#4FD8F5',es=3,fog=[0,0,0]);gp=mat('gp','#22304A',.8);rb=mat('rb','#C8622B',.8);lf=mat('lf','#1D4A5C',.8);go=mat('go','#8C9CB0',.35,.9);gl=mat('gl','#FFE9C2',em='#FFD9A0',es=7,fog=[0,0,0])
    import weapons;from weapons import WE;import shiba2;shiba2.N0[:]=['#3A6C8E',.12,.30,-.6,2.2];WW=weapons.wm(shiba2.mats())
    def seg(ox):
        n=60;xs=[ox-10+20*i/n for i in range(n+1)];top=[.35*math.sin(2*math.pi*i/n*2)+.18*math.sin(2*math.pi*i/n*5+1)+.07*math.sin(2*math.pi*i/n*11) for i in range(n+1)]
        plate([[(ox-10,-3)]+list(zip(xs,top))+[(ox+10,-3)]],3,st,y=.4,bevel=.06)
        g=lambda x:top[min(n,max(0,int((x+10)/20*n)))]
        for i,(x,a,s) in enumerate([(-8.4,8,.62),(-5.1,-14,.8),(-1.6,5,.56),(3.0,-7,.72),(6.4,16,.6),(8.6,-4,.86)]):
            e=empty(ox+x,-1.2,g(x)+4.0*s,0,1);WE[['key','ears','shard','coin','scissors','candle'][i]](WW,e,s);e.rotation_euler=(0,math.radians(90+a),0)
        for i in range(11):
            x=-9.5+i*1.85+.4*R.random();fern(ox+x,-1.5-.3*(i%2),g(x)-.1,.9+1.1*((i*37)%10)/10,(-1)**i*.5,lf,seed=i)
        for i in range(7):rock(ox-9+i*2.9,-1.2,g(-9+i*2.9)-.05,.5+.3*((i*13)%5)/5,.5,.32,st,seed=i,sub=4)
        # weapon rack
        x=ox+.7
        for s in(-1,1):box(x+s*1.5,-.6,1.25,.16,.16,2.6,dk,.03);curl(x+s*1.5,-.6,2.55,.3,-s,dk,.04)
        for z in(.75,1.9):box(x,-.6,z,3.1,.14,.13,dk,.03)
        for i in range(4):
            e=empty(x-1.05+.7*i,-.85,2.45,0,1);WE[['shard','ears','candle','key'][i]](WW,e,.44);e.rotation_euler=(0,math.radians(90),0)
        box(ox+-3.4,-.7,1.55,.12,.12,3.1,dk,.03);tube([(ox-3.4,-.7,3.05),(ox-3.2,-.7,3.35),(ox-2.8,-.7,3.35)],.05,dk);lantern(ox-2.75,-.7,2.6,.62,dk,gl);point((ox-2.75,-1.4,2.5),70,'#FFC98A',.25)
    rep(seg,P);area((0,-9,18),(0,0,1),20,2300,'#A9D8F5');area((0,10,6),(0,0,1),24,1700,'#BFE8FF');world('#22415A',.35);H=5.4;Z=2.0
elif which=='fg':
    P=24;lib.FOG[:]=['#0E1D2E',.75,0,0,1]
    st=mat('st','#070E18',.95)
    def top(ox):
        for i in range(26):
            x=-12+i*.95;h=[1.2,2.6,.9,1.9,3.4,1.4,.8][i%7]*(.8+.4*((i*7)%5)/5);spike(ox+x,0,10.4,.34+.1*h,h,st,seed=i)
    def bot(ox):
        for i in range(13):fern(ox-11.6+i*1.86,-.2*(i%2),-.3,1.5+1.5*((i*31)%10)/10,(-1)**(i//2)*.9,st,seed=i)
        for i in range(8):rock(ox-11+i*3,0,-.5,1.7,.6,.75,st,seed=i+4)
    rep(top,P);rep(bot,P);area((0,-9,10),(0,0,5),20,500,'#A9D8F5');world('#0C1826',.4);H=10;Z=5
W=int({'far':1500,'mid':2430,'near':2600,'fg':1500}[which]*q);HH=round(W*H/P)
ortho(0,Z,P if P>H else H);render(f'r3/{which}.png',W,HH,int(20 if q<1 else 28))
print('OK',which,W,HH)
