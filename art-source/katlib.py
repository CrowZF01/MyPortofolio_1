# the katana, its hilt and scabbard: run with exec inside every.py, camp.py
flat=weapons.flat
TASS=[0]
def curve(t):return .42*t**1.8
def w_katana(M,par,s=1,upto=1.0):
    """long, slim, one edge, a line of light along the temper; guard with four notches, hilt wrapped in the scarf's red"""
    e=empty(0,0,0,0,s,par);n=26;top=[];bot=[]
    for i in range(n+1):
        t=i/n*upto;x=.08+4.9*t;c=curve(t);w=.17*(1-.28*t);top.append((x,c+w*.62));bot.append((x,c-w))
    if upto==1:top[-1]=(5.12,curve(1)+.16);bot[-1]=(4.86,curve(1)-.05)
    ridge=[(x,z-.075) for x,z in top];flat(top[:-1]+ridge[:-1][::-1],.13,mat('spine','#8FA6E8',.4,.5,fog=N0),e)
    flat(top+bot[::-1],.09,M['sl'],e)
    for sy in(-1,1):tube([(.2+4.5*q,sy*.055,curve((.12+4.5*q)/4.9)-.06+.022*math.sin(q*44)) for q in[i/60*max(.03,upto-.03) for i in range(61)]],.02,mat('ham','#6FC8F2',fog=N0),e,taper=lambda t:1-.5*t)
    hilt(M,e);return e
def hilt(M,e):
    # guard
    pts=[]
    for i in range(48):
        a=i*2*math.pi/48;r=.36-.07*max(0,math.cos(4*a))**6;pts.append((r*math.cos(a),r*math.sin(a)))
    g=plate([pts],.1,M['go'],bevel=.03,par=e);g.rotation_euler=(g.rotation_euler[0],g.rotation_euler[1],g.rotation_euler[2]+math.pi/2)
    cyl(.1,0,0,.13,.12,M['ru'],rot=(0,PI/2,0),par=e);cyl(-.75,0,0,.115,1.4,M['ck2'],rot=(0,PI/2,0),b=.03,par=e)
    for i in range(6):
        x=-.2-.2*i
        for k in(-1,1):tor(x,0,0,.118,.03,M['rb'],rot=(0,PI/2+k*.55,0),par=e,seg=22)
    cyl(-1.48,0,0,.135,.14,M['go'],rot=(0,PI/2,0),b=.04,par=e)
    P_={0:((-1.5,0,-.05),(-1.62,.02,-.3),(-1.55,-.02,-.62),(-1.55,-.02,-.74)),1:((-1.5,0,.05),(-1.62,.02,.3),(-1.5,-.02,.62),(-1.48,-.02,.74)),2:((-1.52,0,.02),(-1.6,0,.24),(-1.2,0,.34),(-1.02,0,.35))}[TASS[0]]
    tube(P_[:3],.035,M['rb'],e);o=ball(*P_[3],*((.07,.07,.13) if TASS[0]<2 else (.13,.07,.07)),M['rb'],par=e,seg=16)
PI=math.pi
def saya(M,R,out=None,s=.47,move=None):
    """scabbard on the hip; out=None: empty, 0: sword home, up to 1: blade drawn that far"""
    import fit;m=move or (0,)*5;o,r_=fit.SAYA['o'],fit.SAYA['r'];S=empty(o[0]+m[0],o[1]+m[1],o[2]+m[2],par=R);S.rotation_euler=(r_[0]+m[3],r_[1],r_[2]+m[4]);S.scale=(s,)*3   # local +x runs backwards and down
    q=empty(0,0,0,par=S);q.rotation_euler=(0,0,0)
    f=lambda t:-curve(t)
    tube([(.05+5.0*t,0,-curve(t)) for t in[i/24 for i in range(25)]],.2,M['ck2'],q,taper=lambda t:1-.22*t)
    for x,m in((.12,'go'),(.34,'ru'),(1.15,'rb'),(1.3,'rb'),(5.0,'go')):t=(x-.05)/5;tor(x,0,-curve(t),.2*(1-.22*t),.05,M[m],rot=(0,PI/2,0),par=q,seg=26)
    tube([(1.18,-.19,.02),(1.3,-.24,-.16),(1.55,-.25,-.26),(1.8,-.22,-.16)],.045,M['rb'],q)
    if out is not None:
        K=empty(-3.2*out,0,0,par=q);K.rotation_euler=(PI,0,0)
        TASS[0]=1
        if out>.02:w_katana(M,K,upto=min(1,(3.2*out+.12)/4.9))
        else:hilt(M,K)
        TASS[0]=0
    return S
