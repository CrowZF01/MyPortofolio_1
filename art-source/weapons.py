from shiba2 import *
def wm(M):
    W=dict(M);W['gold']=mat('gold','#F2B84B',.3,.75,fog=N0);W['gold2']=mat('gold2','#FFD98A',.35,.5,fog=N0);W['wood']=mat('wood','#7A4634',.6,fog=N0,bump=20);W['terra']=mat('terra','#D9582E',.6,fog=N0);W['ros']=mat('ros','#FF9FC4',.35,.2,fog=N0)
    W['red']=mat('red','#F0283E',.22,.1,em='#FF2038',es=.35,fog=N0);W['tealx']=mat('tealx','#39C9B4',.35,fog=N0);W['org']=mat('org','#FF8A4C',.35,fog=N0);W['navy']=mat('navy','#2B2C78',.5,fog=N0);W['win']=mat('winx','#FFE2A8',em='#FFC46B',es=5,fog=N0);return W
def flat(vs,t,m,par,x=0):
    """double-edged slab from an outline in x,z ; thickness t, bevelled"""
    return plate([vs],t,m,bevel=min(.05,t*.45),par=par)
def grip(W,e,l=1.05,r=.075,col='rb'):
    cyl(-.62,0,0,r,l,W['gp'],rot=(0,math.pi/2,0),par=e)
    for i in range(9):tor(-.2-.1*i,0,0,r+.007,.022,W[col],rot=(0,math.pi/2+.35,0),par=e,seg=20)
def w_ears(W,par,s=1):e=empty(0,0,0,0,s,par);blade(W['sl'],W['go'],W['ru'],W['gp'],W['rb'],e);return e
FLOAT=[0.]
def crys(W,e,x,z,h,w,a,y=0,t=.12):
    """one crystal: dark side, lit side, bright rim"""
    ca,sa=math.cos(a),math.sin(a);p=lambda u,v:(x+u*sa+v*ca,z+u*ca-v*sa)
    for vs,m,tt in(([p(0,-w),p(h*.62,-w*.8),p(h,0),p(0,.05*w)],'red',t),([p(0,0),p(h,0),p(h*.55,w*.85),p(0,w)],'redd',t*.94),([p(h*.12,-w*.52),p(h*.56,-w*.46),p(h*.78,-w*.12),p(h*.2,-w*.2)],'redl',t*1.12)):
        o=flat(vs,tt,W[m],e);o.location.y+=y
def w_shard(W,par,s=1):
    """VLR Agent: a dark sabre with a burning edge, out of which red crystal grows; the last pieces float free"""
    for n,c,k in(('redd','#A3123A',0),('redl','#FFB3B0',0),('hot2','#FF4A5E',3),('blk','#5B1440',0)):
        if n not in W:W[n]=mat('w'+n,c,.3,em=c if k else None,es=k,fog=N0) if k else mat('w'+n,c,.3,.2,fog=N0)
    e=empty(0,0,0,0,s,par);R=random.Random(4);n=26;c=lambda t:.72*t**2.1
    top=[];mid=[];bot=[];rim=[]
    for i in range(n+1):
        t=i/n;x=.1+4.75*t;w=(.46+.14*math.sin(math.pi*t))*(1-t**4)+.015
        top.append((x,c(t)+w*.62));mid.append((x,c(t)-w*.18));bot.append((x-.04*t,c(t)-w*.72));rim.append((x-.07*t,c(t)-w*.98))
    flat(top+mid[::-1],.15,W['blk'],e);flat(mid+bot[::-1],.12,W['sl'],e);flat(bot+rim[::-1],.07,W['hot2'],e)
    # a broken line of fire down the middle of the dark steel
    for sy in(-1,1):
        for a,b in((.05,.3),(.34,.55),(.59,.76),(.8,.9)):tube([(.1+4.75*t,sy*.125,c(t)+.10+.03*math.sin(t*60)) for t in[a+(b-a)*i/10 for i in range(11)]],.04,W['redl'],e,taper=lambda q:.45+.55*math.sin(math.pi*min(1,q+.02)))
    # crystal along the back, tallest past the middle
    for t,h,a in((.09,.42,.25),(.19,.62,.42),(.30,.5,.3),(.40,.92,.45),(.52,.64,.34),(.62,1.12,.5),(.74,.7,.42),(.85,.56,.62)):crys(W,e,.1+4.75*t,c(t)+.12,h*1.05,.15+.07*h,a,y=.02*(-1)**int(t*100))
    # pieces that have broken off and hang in the air
    for i,(x,z,h,a) in enumerate(((2.75,1.52,.3,.4),(3.95,2.0,.4,.7),(4.6,1.65,.3,.9))):
        d=.07*math.sin(FLOAT[0]*2*math.pi+i*1.9);crys(W,e,x+d*.5,z+d,h,.1+.03*i%.05+.02,a,t=.1)
    grip(W,e,1.1,.085)
    # guard: two wings of crystal around a burning eye
    for sz in(-1,1):
        flat([(-.16,0),(-.28,sz*.30),(-.14,sz*.56),(.06,sz*.72),(.1,sz*.48),(.24,sz*.32),(.18,0)],.2,W['blk'],e)
        flat([(-.06,sz*.12),(-.13,sz*.32),(-.02,sz*.56),(.05,sz*.38),(.1,sz*.14)],.24,W['go'],e)
        crys(W,e,-.06,sz*.5,.36,.11,(.35 if sz>0 else math.pi-.35),t=.16)
    ball(0,0,0,.2,.2,.2,W['hot2'],par=e);
    for sy in(-1,1):tor(0,sy*.12,0,.215,.05,W['go'],rot=(math.pi/2,0,0),par=e,seg=26);ball(0,sy*.2,.0,.06,.03,.13,W['blk'],par=e,seg=16)
    cyl(-1.22,0,0,.12,.14,W['go'],rot=(0,math.pi/2,0),b=.03,par=e);crys(W,e,-1.28,0,.55,.15,-math.pi/2,t=.18)
    return e
def w_coin(W,par,s=1):
    """mallet with a coin for a head: FinLix"""
    e=empty(0,0,0,0,s,par);grip(W,e,1.2,.085,'gold');cyl(1.35,0,0,.085,3.4,W['wood'],rot=(0,math.pi/2,0),par=e)
    for x in(.0,2.35):tor(x,0,0,.12,.04,W['gold'],rot=(0,math.pi/2,0),par=e,seg=24)
    cx=3.45;cyl(cx,0,0,1.02,.62,W['gold'],rot=(math.pi/2,0,0),b=.08,par=e);
    for sy in(-1,1):
        tor(cx,sy*.31,0,.83,.055,W['gold2'],rot=(math.pi/2,0,0),par=e)
        ball(cx,sy*.32,-.16,.32,.07,.25,W['wood'],par=e)
        for dx,dz in((-.36,.12),(-.13,.33),(.13,.33),(.36,.12)):ball(cx+dx,sy*.32,dz,.115,.06,.15,W['wood'],par=e,seg=24)
    for i in range(18):
        a=i*2*math.pi/18;box(cx+1.03*math.cos(a),0,1.03*math.sin(a),.09,.5,.09,W['gold2'],.015,rot=(0,-a,0),par=e)
    tor(-1.36,0,0,.15,.05,W['gold'],rot=(math.pi/2,0,0),par=e);return e
def w_key(W,par,s=1):
    """house key glaive: Acrolia"""
    e=empty(0,0,0,0,s,par);cyl(1.25,0,0,.1,4.6,W['go'],rot=(0,math.pi/2,0),par=e)
    for x in(.1,.35,2.2,3.05):tor(x,0,0,.14,.045,W['terra'],rot=(0,math.pi/2,0),par=e,seg=24)
    # bit shaped like stepped roof and doors
    plate([[(2.35,.05),(2.35,.95),(2.62,.95),(2.62,.72),(2.82,.72),(2.82,1.12),(3.12,1.38),(3.42,1.12),(3.42,.05)],[(3.0,.42),(3.0,.8),(3.24,.8),(3.24,.42)]],.17,W['go'],bevel=.035,par=e)
    box(3.12,0,.61,.24,.06,.38,W['win'],.01,par=e)
    flat([(3.45,.2),(4.0,.17),(4.75,0),(4.0,-.17),(3.45,-.2)],.13,W['sl'],e)
    # bow : little house with a warm window
    c=-1.55;plate([[(c-.52,-.5),(c-.52,.18),(c,.72),(c+.52,.18),(c+.52,-.5)],[(c-.26,-.26),(c-.26,.1),(c,.36),(c+.26,.1),(c+.26,-.26)]],.2,W['terra'],bevel=.05,par=e)
    ball(c,0,-.0,.15,.15,.15,W['win'],par=e)
    for i in range(6):tor(-.35-.1*i,0,0,.108,.022,W['terra'],rot=(0,math.pi/2+.35,0),par=e,seg=20)
    return e
SCI=[.17]
def w_scissors(W,par,s=1):
    """giant scissors: Imar Salon"""
    e=empty(0,0,0,0,s,par)
    for sg,y in((1,-.06),(-1,.06)):
        q=empty(.55,y,0,0,1,e);q.rotation_euler=(0,-sg*SCI[0],0)
        flat([(-.25,-.13),(-.15,.16),(.8,.24),(2.6,.17),(4.1,0),(2.6,-.05),(.6,-.12)] if sg>0 else [(-.25,.13),(-.15,-.16),(.8,-.24),(2.6,-.17),(4.1,0),(2.6,.05),(.6,.12)],.09,W['sl'],q)
        pts=[(-.2,0,0),(-.7,0,-sg*.12),(-1.05,0,-sg*.26)];tube(pts,.1,W['ros'],q);o=tor(-1.55,0,-sg*.42,.42,.095,W['ros'],rot=(math.pi/2,0,0),par=q);o.scale=(1.25,.92,1)
        tube([(.4,-.055 if y<0 else .055,sg*.05),(1.6,-.055 if y<0 else .055,sg*.05),(2.7,-.05 if y<0 else .05,sg*.04)],.02,W['gold'],q)
    cyl(.55,0,0,.15,.34,W['gold'],rot=(math.pi/2,0,0),b=.04,par=e);return e
def w_candle(W,par,s=1):
    """lance made of candlesticks: AiTrad"""
    e=empty(0,0,0,0,s,par);cyl(1.4,0,0,.055,5.4,W['go'],rot=(0,math.pi/2,0),par=e);grip(W,e,1.1,.08,'tealx')
    for i,(x,h,w,m) in enumerate([(.25,.5,.42,'tealx'),(.9,.36,.62,'org'),(1.5,.6,.5,'tealx'),(2.15,.42,.74,'tealx'),(2.75,.5,.56,'org'),(3.35,.4,.36,'tealx')]):
        z=[.10,-.12,.12,-.06,.10,0][i];box(x,0,z,h,.26,w,W[m],.05,par=e);tube([(x,0,z-w*.5-.28),(x,0,z+w*.5+.28)],.026,W['gold2'],e)
    flat([(3.7,.2),(4.05,.24),(4.95,0),(4.05,-.24),(3.7,-.2)],.13,W['sl'],e);tor(-1.35,0,0,.14,.05,W['org'],rot=(math.pi/2,0,0),par=e);return e
def w_fork(W,par,s=1):
    """giant fork: Nutrify. A leaf-green grip, two leaves at the neck and a tomato for a pommel"""
    for n,c in(('leaf','#7FD65A'),('leaf2','#3F9A4A'),('tom','#F0473E')):
        if n not in W:W[n]=mat('w'+n,c,.4,fog=N0)
    e=empty(0,0,0,0,s,par);grip(W,e,1.15,.085,'leaf');cyl(1.2,0,0,.09,3.1,W['wood'],rot=(0,math.pi/2,0),par=e)
    for x in(.02,1.5,2.5):tor(x,0,0,.13,.045,W['go'],rot=(0,math.pi/2,0),par=e,seg=24)
    z=[-.66,-.22,.22,.66];w=.115;top=[(2.45,.13),(2.72,.2),(2.95,.6),(3.2,.79)];o=list(top)
    for i in(3,2,1,0):
        o+=[(3.35 if i==3 else 3.42,z[i]+w),(4.62,z[i]+w*.72),(4.86,z[i]),(4.62,z[i]-w*.72),(3.42 if i else 3.35,z[i]-w)]
        if i:o+=[(3.33,(z[i]+z[i-1])/2)]
    o+=[(x,-v) for x,v in top[::-1]];flat(o,.17,W['sl'],e)
    for sy in(-1,1):tube([(2.75,sy*.09,0),(2.95,sy*.1,0),(3.15,sy*.09,0)],.05,W['go'],e,taper=lambda t:1-.7*t)
    for sg in(-1,1):
        leaf=[(1.62,0),(1.85,sg*.32),(2.25,sg*.58),(2.72,sg*.66),(2.5,sg*.3),(2.1,sg*.06)];flat(leaf,.09,W['leaf' if sg>0 else 'leaf2'],e)
        tube([(1.7,.0,sg*.05),(2.1,.0,sg*.3),(2.55,.0,sg*.57)],.055,W['leaf2' if sg>0 else 'leaf'],e,taper=lambda t:1-.6*t)
    ball(-1.45,0,0,.27,.27,.25,W['tom'],par=e)
    for i in range(5):
        a=i*2*math.pi/5;o=ball(-1.2+.02,.15*math.cos(a),.15*math.sin(a),.05,.11,.06,W['leaf2'],par=e,seg=14)
    return e
def curve(p,k=6):
    q=[p[0]]+p+[p[-1]]
    return [tuple(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3) for a,b,c,d in zip(*q[i:i+4])) for i in range(len(p)-1) for t in [j/k for j in range(k)]]+[p[-1]]
def w_staff(W,par,s=1):
    """wizard's staff: Passura. Buffalo horns, bands of carving and an orb for each of the four elements"""
    for n,c in(('pblack','#2A1E22'),('pred','#D8402B'),('pyel','#F5B83D'),('pcream','#FBE8C6'),('fire','#FF6A2E'),('water','#3FA9FF'),('earth','#F0B03E'),('volt','#A878FF')):
        if n not in W:W[n]=mat('s'+n,c,.4,fog=N0) if n[0]=='p' else mat('s'+n,c,.2,em=c,es=1.6,fog=N0)
    e=empty(0,0,0,0,s,par);cyl(1.0,0,0,.095,4.9,W['pblack'],rot=(0,math.pi/2,0),par=e)
    for i in range(6):tor(-.38-.13*i,0,0,.108,.026,W[('pred','pyel')[i%2]],rot=(0,math.pi/2+.35,0),par=e,seg=20)
    for x,m in((.28,'pyel'),(.42,'pred'),(1.55,'pyel'),(1.68,'pcream'),(1.81,'pred'),(2.55,'pyel')):tor(x,0,0,.12,.045,W[m],rot=(0,math.pi/2,0),par=e,seg=24)
    # carved plate: black, red diamond, yellow heart
    flat([(2.6,.12),(2.95,.5),(3.4,.42),(3.4,-.42),(2.95,-.5),(2.6,-.12)],.24,W['pblack'],e)
    flat([(2.68,0),(3.0,.36),(3.32,0),(3.0,-.36)],.30,W['pred'],e);flat([(2.86,0),(3.0,.17),(3.14,0),(3.0,-.17)],.35,W['pyel'],e)
    for sg in(-1,1):  # horns
        tube(curve([(3.12,0,sg*.34),(3.12,0,sg*.78),(3.42,0,sg*1.1),(3.95,0,sg*1.12),(4.45,0,sg*.86),(4.72,0,sg*.62)]),.19,W['pcream'],e,taper=lambda t:1.05-.93*t**1.4)
        tor(3.14,0,sg*.62,.2,.05,W['pyel'],rot=(0,0,0),par=e,seg=24)
    ball(3.98,0,0,.42,.42,.42,W['volt'],par=e);ball(3.86,-.3,.16,.12,.1,.12,W['pcream'],par=e,seg=20)
    ph=FLOAT[0]*2*math.pi
    for i,(m,x,z) in enumerate((('fire',2.35,.74),('water',4.78,0),('earth',2.35,-.74))):
        ball(x+.05*math.cos(ph+i*2.1),0,z+.07*math.sin(ph+i*2.1),.21,.21,.21,W[m],par=e);ball(x-.05,-.17,z+.07,.05,.045,.05,W['pcream'],par=e,seg=14)
    flat([(-1.42,.12),(-1.62,.2),(-1.86,0),(-1.62,-.2),(-1.42,-.12)],.16,W['pred'],e);tor(-1.42,0,0,.12,.045,W['pyel'],rot=(0,math.pi/2,0),par=e,seg=24)
    return e
WE={'staff':w_staff,'fork':w_fork,'ears':w_ears,'shard':w_shard,'coin':w_coin,'key':w_key,'scissors':w_scissors,'candle':w_candle}
