# Things for the workshop, the road and the sky around the tree. python props21.py <scale> <name>...
import sys
Q=float(sys.argv[1]);NAMES=sys.argv[2:];sys.argv=['x','none']
from toon import *
import weapons
from weapons import WE,wm
rr=random.Random(5);PI=math.pi
def m_(n,c,**k):return mat(n,c,fog=N0,**k)
def g_(n,c,s=3):return mat(n,c,em=c,es=s,fog=N0)
def pal():
    P={};
    for k,c in dict(st='#5E58B8',st2='#7A74D2',st3='#443E96',dk='#2B2670',ink='#1D1858',wd='#8A4F5E',wd2='#6B3B58',wd3='#B87468',iron='#5A6090',iron2='#8C94C8',gold='#F2B84B',red='#E8452C',cloth='#8E3A78',paper='#F6E6C6',leaf='#3E9C9A',leaf2='#6A58D8',pink='#FF9FC4',cor='#FF8A74',cor2='#C96BD0',sand='#E9C9A8',sand2='#C99AB0',teal='#39C9B4',sky='#8FE4FF').items():P[k]=m_(k+'_',c)
    P['fire']=g_('fire','#FFB04A');P['hot']=g_('hot','#FFE7A0',4);P['cy']=g_('cy','#9FF4FF',4);P['win']=g_('win','#FFD98A',3);return P
def stone(x,z,w,h,m,y=0,d=.3,b=.05):return box(x,y,z,w,d,h,m,b)
def lamp(P,x,y,z,s,ch=0):
    lantern(x,y,z,s,P['dk'],P['win'])
    if ch:chain(x,y,z+.95*s+ch,z+.95*s,P['dk'],.06)
def isle(P,w=2.2,top='leaf2',seed=1):
    R=random.Random(seed)
    for i in range(26):
        x=max(-w,min(w,R.gauss(0,w*.5)));h=.9*(1-(abs(x)/w)**1.6);rock(x,R.uniform(-.4,.5),-.45-h*R.random()*1.5,.55,.5,.5,P['st3'] if i%3 else P['st'],seed=i+seed,amp=.3,sub=3)
    rock(0,0,-.18,w*.98,.9,.26,P[top],seed=seed,amp=.14,sub=4)
    for i in range(5):
        x=R.uniform(-w*.6,w*.6);tube([(x+.12*math.sin(t*6+i)*t,-.4,-.7-1.5*t*(1-(abs(x)/w)*.6)) for t in[j/12 for j in range(13)]],.07,P['st3'],taper=lambda t:1-.85*t)
def crystal(P,x,z,h,m,y=-.3,a=0):
    o=cyl(x,y,z+h*.35,.13*h+.05,h*.7,m,b=0,r2=.10*h+.04,v=6,rot=(0,a,0));cyl(x+math.sin(a)*h*.45,y,z+h*.35+math.cos(a)*h*.45,.10*h+.04,h*.25,m,b=0,r2=.004,v=6,rot=(0,a,0))
    for q in(o,C.object):
        for p in q.data.polygons:p.use_smooth=False
def draw(k):
    clear();P=pal();cam=None
    if k.startswith('w-'):
        M=mats();retint(M);W=wm(M);e=empty(0,0,0,0,.47);WE[k[2:]](W,e);e.rotation_euler=(0,-PI/2,0);cam=(0,.8,3.4,800,800) if k not in('w-key','w-staff') else (0,.65,3.91,920,920) if k=='w-key' else (0,.74,3.4,800,800)
    if k in('ws-niche','ws-empty'):
        W0,H0=1.9,3.9
        plate([lancet(W0+.36,H0-1.1,H0+.12),lancet(W0-.34,H0-1.25,H0-.28)],.45,P['st'],y=0,bevel=.05)
        plate([lancet(W0,H0-1.2,H0-.2)],.1,P['ink'],y=.5,bevel=.0)
        plate([lancet(W0-.2,H0-1.22,H0-.22),lancet(W0-.46,H0-1.3,H0-.42)],.2,P['st2'],y=-.22,bevel=.03)
        for s in(-1,1):
            for z in(.55,1.25,1.95,2.6):stone(s*(W0/2+.02),z,.36,.6,P['st'] if int(z*10)%2 else P['st2'],y=-.12,b=.05)
            curl(s*.02,-.3,H0+.02,.34,s,P['gold'],.045)
        stone(0,.1,W0+.7,.26,P['st2'],y=-.25,d=.7);stone(0,-.12,W0+.45,.22,P['st3'],y=-.2,d=.6)
        ball(0,-.35,H0-.02,.15,.12,.15,P['cy'])
        if k=='ws-niche':
            for s in(-1,1):tube([(s*.42,.2,1.02),(s*.42,-.12,1.0),(s*.42,-.3,1.1)],.05,P['gold'])
            box(0,.3,1.0,1.1,.1,.12,P['wd'],.02);box(0,.3,2.55,.9,.1,.12,P['wd'],.02)
        else:
            vs=[];n=40;top=H0-.35
            pts=[(-W0/2+.12,top-.75)]+[(x,top-.75+.62*math.cos(x/(W0/2)*1.45)) for x in[-W0/2+.12+(W0-.24)*i/12 for i in range(1,12)]]+[(W0/2-.12,top-.75)]
            bot=[(W0/2-.1-(W0-.2)*i/14,.42+.10*math.sin(i*1.7)+(.12 if i%2 else 0)) for i in range(15)];plate([pts+bot],.12,P['cloth'],y=-.22,bevel=.05)
            for i in range(5):tube([(-.62+.31*i+.05*math.sin(t*5+i),-.33,.55+2.2*t) for t in[j/10 for j in range(11)]],.045,P['cloth'],taper=lambda t:1-.6*t)
            tube([(-W0/2+.05,-.32,2.0),(-.3,-.42,1.75),(.3,-.42,1.75),(W0/2-.05,-.32,2.0)],.045,P['gold'])
        cam=(0,1.95,4.8,960,960)
    if k=='ws-forge':
        for r in range(8):
            z=.28+r*.46;w=3.3-.05*r if r<5 else 3.05-(r-4)*.5
            for i in range(5):
                x=(-w/2)+w*(i+.5)/5+(.12 if r%2 else -.04);
                if r<5 and abs(x)<.95-(.18 if r>3 else 0):continue
                stone(x,z,w/5-.03,.44,P[['st','st2','st3'][(i*7+r*3)%3]],y=rr.uniform(-.05,.05),d=1.2,b=.07)
        stone(0,2.42,3.6,.24,P['st2'],y=-.1,d=1.5,b=.06)
        for i in range(4):stone(0,4.05+i*.42,1.25-.06*i,.4,P['st' if i%2 else 'st3'],d=.9,b=.06)
        plate([lancet(1.85,1.0,2.15)],.1,P['fire'],y=.4);plate([lancet(1.35,.7,1.55)],.1,P['hot'],y=.3)
        plate([lancet(2.35,1.05,2.55),lancet(1.8,1.0,2.12)],.3,P['st2'],y=-.75,bevel=.05)
        for i in range(5):cyl(-.55+.27*i,-.45,.24+.1*(i%2),.11,1.0,P['wd2'],rot=(PI/2,0,.4*(-1)**i),b=.02)
        stone(0,.08,4.0,.2,P['st3'],y=-.2,d=1.7)
        # bellows
        e=empty(2.35,-.5,.75);plate([[(-.65,0),(.25,.42),(.55,.35),(.55,-.35),(.25,-.42)]],.18,P['wd'],par=e);plate([[(-.5,.0),(.2,.33),(.5,.28),(.5,-.28),(.2,-.33)]],.34,P['cloth'],par=e);cyl(.95,0,0,.05,.8,P['wd3'],rot=(0,PI/2,0),par=e);e.rotation_euler=(0,rad(-8),0);box(2.4,-.4,.2,.9,.5,.4,P['wd2'])
        cam=(.45,2.75,6.538,1160,1160)
    if k=='ws-anvil':
        cyl(0,0,.32,.55,.62,P['wd'],b=.05);cyl(0,0,.64,.5,.04,P['wd3'],b=0)
        for z in(.16,.5):tor(0,0,z,.56,.04,P['iron'])
        plate([[(-.35,.66),(-.25,.84),(-.2,.98),(-.75,1.04),(-1.15,1.22),(-1.1,1.3),(.7,1.3),(.7,1.08),(.28,.98),(.3,.84),(.4,.66)]],.5,P['iron'],bevel=.04);box(-.1,0,1.3,1.5,.52,.05,P['iron2'],.02)
        e=empty(.15,-.32,1.42);cyl(.42,0,0,.045,1.1,P['wd3'],rot=(0,PI/2,0),par=e);box(-.15,0,0,.3,.3,.46,P['iron2'],.05,par=e);e.rotation_euler=(0,rad(9),0)
        for i in range(4):ball(-1.0+.55*i,-.7,.05,.06,.05,.05,P['fire'])
        cam=(-.1,.75,2.6,720,720)
    if k=='ws-bench':
        box(0,0,1.02,3.6,.9,.16,P['wd'],.04)
        for s in(-1,1):
            box(s*1.55,-.2,.5,.2,.2,.96,P['wd2'],.03);box(s*1.55,.25,.5,.2,.2,.96,P['wd2'],.03)
        box(0,.05,.38,3.1,.5,.1,P['wd2'],.03);box(-.4,-.44,.82,1.1,.1,.26,P['wd3'],.03);ball(-.4,-.52,.82,.05,.05,.05,P['gold'])
        # vise, jars, books, blueprint, lamp
        box(1.35,-.35,1.24,.3,.3,.28,P['iron'],.04);cyl(1.35,-.6,1.24,.05,.5,P['iron2'],rot=(PI/2,0,0))
        for x,c,h in((-1.5,'teal',.42),(-1.2,'pink',.34),(-.95,'gold',.26)):cyl(x,-.1,1.1+h/2,.13,h,P[c],b=.04);cyl(x,-.1,1.13+h,.08,.08,P['wd3'],b=.01)
        for i,(c,w) in enumerate((('red',.62),('leaf2',.56),('paper',.6))):box(-.35+.04*i,-.05,1.16+.12*i,w,.4,.11,P[c],.02)
        cyl(.35,-.2,1.18,.09,.95,P['paper'],rot=(0,PI/2,.2),b=.01);cyl(.38,-.38,1.17,.07,.8,P['sky'],rot=(0,PI/2,-.1),b=.01)
        lamp(P,.95,.1,1.62,.55)
        cyl(-.9,0,.62,.2,.4,P['iron'],b=.03);cyl(-.4,0,.58,.16,.3,P['gold'],b=.03);box(.5,0,.6,.7,.4,.35,P['wd3'],.03)
        cam=(0,1.1,4.0,1000,1000)
    if k=='ws-barrel':
        for z,r in((.2,.44),(.6,.52),(1.0,.45)):tor(0,0,z,r,.035,P['iron2'])
        ball(0,0,.6,.52,.52,.75,P['wd']);cyl(0,0,1.12,.42,.06,P['wd2'],b=0)
        M=mats();retint(M);W=wm(M)
        for x,a,s in((-.18,-12,.3),(.1,6,.34),(.28,20,.27)):e=empty(x,.05,1.62,0,s);blade(W['sl'],W['go'],W['ru'],W['gp'],W['rb'],e);e.rotation_euler=(0,rad(90+a),0)
        cyl(-.3,-.15,1.4,.07,.8,P['paper'],rot=(0,rad(-24),0),b=.01)
        cam=(0,1.05,2.7,720,720)
    if k=='ws-grind':
        for s in(-1,1):
            tube([(s*.7,-.25,0),(0,-.25,1.05)],.08,P['wd'],);tube([(s*.7,.25,0),(0,.25,1.05)],.08,P['wd2'])
        cyl(0,0,1.0,.62,.24,P['st2'],rot=(PI/2,0,0),b=.03);cyl(0,-.16,1.0,.42,.06,P['st'],rot=(PI/2,0,0),b=.02);cyl(0,0,1.0,.06,.9,P['iron'],rot=(PI/2,0,0));tube([(0,-.42,1.0),(.3,-.42,.85),(.3,-.6,.85)],.045,P['iron2'])
        cam=(0,.85,2.3,640,640)
    if k=='ws-shelf':
        for z in(0,1.05):box(0,0,z,3.2,.45,.12,P['wd'],.03)
        for s in(-1,1):tube([(s*1.35,.1,-.4),(s*1.35,-.05,-.1)],.05,P['iron'])
        for x,c,h in((-1.35,'red',.6),(-1.2,'leaf2',.7),(-1.04,'teal',.55),(-.88,'paper',.66)):box(x,-.05,.06+h/2,.13,.32,h,P[c],.015)
        cyl(-.35,-.05,.26,.2,.4,P['sky'],b=.1);cyl(-.35,-.05,.52,.08,.16,P['wd3']);cyl(.1,-.05,.2,.16,.28,P['pink'],b=.06);cyl(.1,-.05,.4,.06,.14,P['wd3'])
        ball(.85,0,.36,.34,.3,.34,P['iron2']);box(.85,-.27,.3,.5,.06,.08,P['ink'],.01);tube([(.85,0,.66),(.95,.1,.95),(1.15,.15,.95)],.05,P['red'])
        o=cyl(-.95,-.05,1.52,.42,.1,P['iron'],rot=(PI/2,0,0),b=.03);tor(-.95,-.1,1.52,.4,.04,P['gold'],rot=(PI/2,0,0));ball(-.95,-.14,1.47,.13,.06,.1,P['pink'])
        for dx,dz in((-.15,.05),(-.05,.15),(.05,.15),(.15,.05)):ball(-.95+dx,-.14,1.52+dz,.045,.04,.06,P['pink'],seg=16)
        box(.1,-.05,1.3,.55,.35,.36,P['wd3'],.04);box(.1,-.24,1.3,.12,.05,.14,P['gold'],.02)
        for i in range(3):cyl(.85+.02*i,-.05,1.15+.09*i,.2,.08,P['gold'],b=.02)
        cyl(1.25,-.05,1.4,.1,.55,P['paper'],b=.01)
        cam=(0,.75,3.6,900,900)
    if k=='ws-banner':
        cyl(0,0,3.0,.05,1.8,P['wd3'],rot=(0,PI/2,0))
        for s in(-1,1):ball(s*.92,0,3.0,.09,.09,.09,P['gold'])
        plate([[(-.72,2.95),(.72,2.95),(.72,.8),(.36,.45),(0,.85),(-.36,.45),(-.72,.8)]],.08,P['cloth'],bevel=.02);plate([[(-.6,2.95),(.6,2.95),(.6,.95),(.36,.7),(0,1.05),(-.36,.7),(-.6,.95)]],.06,P['red'],y=-.12,bevel=.01)
        ball(0,-.2,1.85,.27,.06,.22,P['paper'])
        for dx,dz in((-.31,.16),(-.11,.36),(.11,.36),(.31,.16)):ball(dx,-.2,1.85+dz,.095,.06,.125,P['paper'],seg=20)
        cam=(0,1.75,3.0,640,640)
    if k=='ws-lamp':lamp(P,0,0,0,1.0,2.4);cam=(0,1.4,4.4,760,760)
    if k=='ws-floor':
        N=8;R=random.Random(9);x=-4
        while x<4-.01:
            w=min(4-x,R.choice((1.0,1.33,.8,1.6)));
            if 4-x-w<.5:w=4-x
            stone(x+w/2,-.22,w-.025,.44,P[R.choice(('st','st2','st'))],y=R.uniform(-.03,.03),d=1.6,b=.06);x+=w
        x=-4
        while x<4-.01:
            w=min(4-x,R.choice((.7,1.1,1.5)));
            if 4-x-w<.4:w=4-x
            stone(x+w/2,-.68,w-.025,.42,P['st3'],y=.12,d=1.4,b=.05);x+=w
        box(0,.3,-1.3,8,1.2,.9,P['ink'],0);cam=(0,-.5,8.0,1600,400)
    # the road
    if k=='r-campus':
        box(0,.2,.12,3.4,1.2,.24,P['st2'],.05);box(0,.2,.34,3.0,1.0,.2,P['st'],.04)
        plate([[(-1.35,.4),(-1.35,1.9),(1.35,1.9),(1.35,.4)],lancet(.62,.95,1.45)[0:0] or [(-.3,.4),(-.3,1.1),(0,1.45),(.3,1.1),(.3,.4)]],.7,P['paper'],y=.25)
        for x in(-1.1,-.62,.62,1.1):cyl(x,-.25,1.12,.1,1.4,P['paper'],b=.02);cyl(x,-.25,1.84,.14,.1,P['gold'])
        plate([[(-1.6,1.9),(0,2.75),(1.6,1.9)]],.9,P['red'],y=.15);plate([[(-1.2,1.98),(0,2.6),(1.2,1.98)]],.1,P['paper'],y=-.4);cyl(0,-.5,2.2,.17,.08,P['gold'],rot=(PI/2,0,0))
        plate([[(-.28,.4),(-.28,1.08),(0,1.4),(.28,1.08),(.28,.4)]],.05,P['win'],y=.3);cyl(0,.2,3.05,.03,.8,P['wd3']);plate([[(0,3.42),(.62,3.3),(0,3.12)]],.05,P['cloth'],y=.2)
        cam=(0,1.7,3.7,800,800)
    if k=='r-book':
        rock(0,.2,.2,1.1,.6,.35,P['st3'],seed=3,amp=.2)
        e=empty(0,-.1,1.15);e.rotation_euler=(rad(48),0,rad(-6))
        for s in(-1,1):
            q=empty(0,0,0,0,1,e);q.rotation_euler=(0,s*rad(-14),0);box(s*.78,0,-.06,1.6,1.9,.1,P['cloth'],.03,par=q);box(s*.72,0,.06,1.42,1.7,.16,P['paper'],.04,par=q)
            for i in range(5):box(s*.72,.55-.27*i,.16,1.0-.2*(i%3),.07,.03,P['leaf2' if s<0 else 'red'],.01,par=q)
        for i,(x,z,h) in enumerate(((-.6,2.0,.34),(.1,2.4,.42),(.75,2.05,.3))):
            e2=empty(x,-.6,z);e2.rotation_euler=(0,.3*(-1)**i,0)
            if i==0:tube([(.12,0,h*.6),(-.14,0,0),(.12,0,-h*.6)],.05,P['cy'],e2)
            if i==2:tube([(-.12,0,h*.6),(.14,0,0),(-.12,0,-h*.6)],.05,P['cy'],e2)
            if i==1:tube([(.1,0,h*.7),(-.1,0,-h*.7)],.05,P['cy'],e2)
        cam=(0,1.45,3.4,800,800)
    if k=='r-team':
        for x,c,h,y in((-.95,'teal',1.3,.1),(0,'red',1.75,.3),(.95,'gold',1.2,0)):
            cyl(x,y,h*.5,.72 if x else .85,h,P[c],b=0,r2=.03,v=8)
            for p in C.object.data.polygons:p.use_smooth=False
            plate([[(x-.2,0),(x,h*.62),(x+.2,0)]],.05,P['win'],y=y-.66 if x else y-.78,bevel=.01);cyl(x,y,h+.28,.025,.6,P['wd3']);plate([[(x,h+.56),(x+.36,h+.44),(x,h+.32)]],.04,P['paper'],y=y)
        rock(0,.2,-.12,1.9,.8,.2,P['sand'],seed=8,amp=.12);tube([(-1.7,-.7,.9),(-.9,-.8,.55),(0,-.85,.72),(.9,-.8,.5),(1.7,-.7,.9)],.025,P['wd3'])
        for i in range(7):ball(-1.45+.48*i,-.83,.62+.08*math.cos(i*1.9),.07,.07,.09,P['win'],seg=14)
        for s in(-1,1):cyl(s*1.7,-.7,.45,.05,.95,P['wd'])
        cam=(0,1.0,4.485,920,920)
    if k in('r-rock','r-rock2'):
        sd=2 if k=='r-rock' else 7;R=random.Random(sd)
        rock(0,.2,-.1,1.35,.8,.42,P['sand2'],seed=sd,amp=.16,sub=5);rock(0,.2,.12,1.12,.66,.2,P['sand'],seed=sd+1,amp=.08,sub=4)
        for i in range(6):
            s=(-1)**i;x=s*R.uniform(.75,1.35);h=R.uniform(.35,.8);c=P[['cor','cor2','pink','teal'][i%4]]
            for j in range(4):
                a=(j-1.5)*.35+.1*s;tube([(x+math.sin(a)*h*t+.05*math.sin(t*7+j),-.45-.05*j,-.25+math.cos(a)*h*t) for t in[q/8 for q in range(9)]],.06,c,taper=lambda t:1-.35*t);ball(x+math.sin(a)*h,-.45-.05*j,-.25+math.cos(a)*h,.065,.065,.065,c,seg=12)
        for i in range(5):rock(R.uniform(-1.3,1.3),-.6,-.38,.18,.15,.12,P['st2'],seed=i,sub=2)
        cam=(0,.1,3.9375,900,620)
    if k=='r-lamp':
        cyl(0,0,.75,.06,1.5,P['wd2']);tube([(0,0,1.45),(.12,0,1.7),(.42,0,1.72)],.05,P['wd2']);lantern(.42,0,1.18,.52,P['dk'],P['win']);rock(0,0,0,.36,.3,.16,P['sand2'],seed=4,sub=3);cam=(.2,.75,2.465,540,540)
    # the five small isles around the tree
    if k[:2]=='i-':
        t=k[2:];isle(P,2.0,{'web':'leaf','data':'leaf2','mobile':'leaf2','back':'leaf','ui':'cloth'}[t],{'web':1,'data':2,'mobile':3,'back':4,'ui':5}[t]);cc={'web':'#8FE4FF','data':'#FF9FC4','mobile':'#B8A2FF','back':'#8FF0D4','ui':'#FFB98F'}[t];cm=m_('cr_',cc);gm=g_('gl_',cc,1.4)
        for x,h,a in((-1.55,.7,-.25),(-1.25,.45,.1),(1.35,.8,.2),(1.65,.5,.35)):crystal(P,x,-.05,h,cm,a=a)
        if t=='web':  # a gate with a turning ring
            tor(0,0,1.25,1.0,.15,P['st2'],rot=(PI/2,0,0));tor(0,-.05,1.25,.78,.05,gm,rot=(PI/2,0,0));tor(0,.0,1.25,.5,.03,gm,rot=(PI/2,0,.8))
            for s in(-1,1):stone(s*.85,.25,.4,.7,P['st'],d=.6);ball(s*.85,-.1,.72,.12,.12,.12,P['gold'])
        if t=='data':  # an observatory
            cyl(0,0,.55,.85,1.1,P['st2'],b=.05);ball(0,0,1.1,.85,.85,.75,P['cor2']);e=empty(0,-.3,1.5);cyl(0,0,.45,.17,1.3,P['gold'],par=e,b=.03,r2=.24);ball(0,0,1.12,.2,.2,.05,gm,par=e);e.rotation_euler=(0,rad(38),0);tor(0,0,1.1,.87,.05,P['gold'])
            plate([lancet(.4,.5,.8)],.05,P['win'],y=-.86)
        if t=='mobile':  # three standing slabs that float
            for x,z,h,a in((-.8,1.05,1.3,-.12),(.05,1.5,1.7,.05),(.9,1.1,1.25,.16)):
                e=empty(x,0,z);box(0,0,0,.72,.16,h,P['st3'],.08,par=e);box(0,-.09,0,.58,.05,h-.18,gm,.05,par=e);e.rotation_euler=(0,a,0)
            stone(0,.1,2.2,.25,P['st2'],d=.8)
        if t=='back':  # stacked towers with rings
            for x,n in((-.62,3),(.55,4)):
                for i in range(n):cyl(x,0,.3+.5*i,.5-.03*i,.42,P['st' if i%2 else 'st2'],b=.05);tor(x,0,.55+.5*i,.47-.03*i,.035,gm)
                cyl(x,0,.3+.5*n,.42,.5,P['cloth'],b=0,r2=.02)
            tube([(-.62,-.3,1.3),(0,-.5,1.05),(.55,-.3,1.4)],.04,P['gold'])
        if t=='ui':  # a tent of many colours
            for i in range(8):
                a0,a1=i*PI/4,(i+1)*PI/4;vs=[(0,0,2.3),(1.15*math.cos(a0),1.0*math.sin(a0),.75),(1.15*math.cos(a1),1.0*math.sin(a1),.75)];me=bpy.data.meshes.new('t');me.from_pydata(vs,[],[(0,1,2)]);me.update();link(bpy.data.objects.new('t',me),P[['cor','paper'][i%2]])
            cyl(0,0,.4,1.05,.75,P['paper'],b=0,v=8);cyl(0,0,2.5,.04,.5,P['wd3']);ball(0,0,2.76,.1,.1,.1,P['gold']);plate([[(-.28,0),(-.2,.62),(.2,.62),(.28,0)]],.05,P['cloth'],y=-1.02)
            for i,c in enumerate(('teal','pink','gold')):ball(-.75+.75*i,-.95,.72,.13,.05,.13,P[c],seg=16)
        # life on every isle: blossom trees, a lamp, steps, small ruins, and light that falls off the edge
        def tree(x,y,h,c1,c2,sd):
            R=random.Random(sd);tube([(x,y,-.05),(x+.05*h,y,h*.35),(x-.04*h,y,h*.68)],.07,P['wd2'],taper=lambda q:1-.45*q)
            for i in range(9):
                a=i*2.4;r=.34*h*(.35+.65*R.random());ball(x+math.cos(a)*r,y-.12+.12*math.sin(a),h*.78+math.sin(a*1.3)*.24*h,.23*h,.2*h,.19*h,P[c1 if i%3 else c2],seg=14)
        def fall(x,w,h,sd):
            for i in range(3):
                q=(i-1)*w*.45;tube([(x+q+.03*math.sin(t*9+i+sd),-.98-.03*i,-.12-h*(1-.22*abs(i-1))*t) for t in[j/12 for j in range(13)]],w*.3,gm if i==1 else m_('fl_'+t,cc),taper=lambda v:1-.8*v)
        def steps(x):
            for i in range(4):stone(x+.05*i,-.02-.09*i,.62-.06*i,.1,P['st2' if i%2 else 'st'],y=-.92-.1*i,d=.22)
        def ruin(x,h,y=.3):
            for i in range(int(h/.24)):cyl(x,y,.12+.24*i,.15,.21,P['st2' if i%2 else 'st'],b=.03)
        T3={'web':((-1.08,.45,1.25,'pink','paper',3),(1.12,.5,.95,'pink','cor2',8)),'data':((-1.3,.4,1.0,'leaf2','sky',4),(1.2,.45,1.35,'cor2','pink',9)),'mobile':((-1.45,.4,1.2,'pink','paper',5),),'back':((-1.4,.45,.95,'teal','leaf',6),(1.38,.45,1.2,'teal','sky',7)),'ui':((-1.4,.4,1.15,'pink','paper',2),(1.42,.45,.9,'cor','pink',5))}[t]
        for q in T3:tree(*q)
        ruin({'web':1.5,'data':-1.75,'mobile':1.55,'back':-1.8,'ui':1.75}[t],{'web':.75,'data':.5,'mobile':1.0,'back':.5,'ui':.5}[t])
        lx={'web':-.62,'data':-1.0,'mobile':-1.05,'back':1.3,'ui':1.22}[t];cyl(lx,-.7,.35,.03,.8,P['wd3']);ball(lx,-.72,.82,.12,.12,.15,P['win'],seg=16);tor(lx,-.72,.96,.07,.025,P['gold'])
        steps({'web':0,'data':0,'mobile':.1,'back':0,'ui':0}[t]);fall({'web':.95,'data':-.95,'mobile':-.55,'back':.75,'ui':-.9}[t],.2,1.5,len(t))
        for i,(x,z,s) in enumerate(((-2.35,-.75,.2),(2.3,-1.05,.26),(-1.95,-1.6,.15),(1.75,-1.9,.13))):rock(x,0,z,s,s,s*.8,P['st3'] if i%2 else P['st'],seed=i+40,amp=.25,sub=2)
        cam=(0,-.05,6.1111,1100,1100)
    x,z,sw,w,h=cam;ortho(x,z,sw);toon(f"r6/{'' if Q==1 else 'q'}{k}.png",int(w*Q),int(h*Q));print('OK',k,flush=True)
for k in NAMES:
    try:draw(k)
    except Exception as e:print('FAIL',k,repr(e),flush=True)
