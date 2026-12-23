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
def w_shard(W,par,s=1):
    """curved sabre with red crystal splinters: VLR Agent"""
    e=empty(0,0,0,0,s,par);grip(W,e);top=[];bot=[];n=22
    for i in range(n+1):
        t=i/n;x=.1+4.5*t;c=.62*t*t;w=.23*(1-t**3.2)+.02;top.append((x,c+w*.75));bot.append((x-.05*t,c-w*1.05))
    flat(top+bot[::-1],.11,W['sl'],e)
    R=random.Random(4)
    for i in range(8):
        t=.10+.10*i;x=.1+4.5*t;z=.62*t*t+.23*(1-t**3.2)*.7;h=.34+.30*R.random();a=.5+.4*R.random();b=.16+.05*R.random()
        flat([(x-b,z-.05),(x+b*.8,z-.03),(x+a*h*.9+.05,z+h),(x+.02,z+h*.55)],.10,W['red'],e)
    for sy in(-1,1):tube([(.35+3.3*t,sy*.07,.62*((.25+3.3*t)/4.5)**2) for t in [i/14 for i in range(15)]],.024,W['red'],e,taper=lambda t:1-.7*t)
    for sz in(-1,1):flat([(-.14,0),(-.2,sz*.3),(-.02,sz*.62),(.16,sz*.34),(.14,0)],.16,W['go'],e)
    ball(0,0,0,.17,.17,.17,W['red'],par=e);flat([(-1.12,.1),(-1.36,.16),(-1.62,0),(-1.36,-.16),(-1.12,-.1)],.13,W['red'],e);return e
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
WE={'ears':w_ears,'shard':w_shard,'coin':w_coin,'key':w_key,'scissors':w_scissors,'candle':w_candle}
