from lib import *
import lib
N0=[0,0,0]
def mats():
    M={}
    M['ct']=mat('ct','#E98A34',.8,sub=.06,fog=N0,bump=85);M['dk']=mat('dkc','#C4641E',.85,fog=N0,bump=85);M['cr']=mat('cr','#FFF0DA',.8,sub=.06,fog=N0,bump=85)
    M['ink']=mat('ink','#120A10',.12,coat=1,fog=N0);M['er']=mat('er','#F3B49A',.85,fog=N0);M['wh']=mat('wh','#FFFFFF',.4,em='#FFFFFF',es=2.2,fog=N0)
    M['ck']=mat('ck','#4146B4',.75,fog=N0,bump=30);M['ck2']=mat('ck2','#1B1D50',.9,fog=N0);M['sf']=mat('sf','#E8452C',.75,sub=.05,fog=N0,bump=60)
    M['sl']=mat('sl','#E9F2FA',.32,.55,fog=N0);M['go']=mat('go','#B9C6DA',.28,.9,fog=N0);M['ru']=mat('ru','#9FF0FF',em='#5FDCFF',es=6,fog=N0);M['gp']=mat('gp','#26264F',.8,fog=N0);M['rb']=mat('rb','#E8452C',.7,fog=N0)
    return M
def patch(o,cr_mat,f):
    """second material on faces where f(local co) is true"""
    o.data.materials.append(cr_mat)
    for p in o.data.polygons:
        if f(p.center):p.material_index=1
def tail(M,par,w):
    pts=[];n=40
    for i in range(n):
        t=i/(n-1);a=-1.2+t*5.0;R=.30*(1-.55*t);pts.append((.0+w*.25*t,.40+.30-R*math.cos(a)*1.0,.62+.34+R*math.sin(a)))
    pts=[(0,.28,.42),(0,.36,.5)]+pts
    tube(pts,.17,M['ct'],par,taper=lambda t:.62+.55*math.sin(math.pi*min(1,t*1.05))**.7,res=8);tube([(x+.0,y-.0,z+.0) for x,y,z in pts[int(n*.45):]],.176,M['cr'],par,taper=lambda t:.45+.5*math.sin(math.pi*min(1,.2+t*.85)),res=8)
def shiba2(M,P,par):
    """P: bob lean yaw tilt blink ear arm(x-rot) armz legL legR wag ph shear flare scarf"""
    g=lambda k,d=0:P.get(k,d)
    R=empty(0,0,g('bob'),0,1,par);R.rotation_euler=(g('lean'),0,g('roll'))
    if g('piv'):
        q_=g('piv')*.85;R.location=(0,q_*math.sin(g('lean')),g('bob')+q_-q_*math.cos(g('lean')))
    # legs
    for s,a in((-1,g('legL')),(1,g('legR'))):
        L=empty(s*.17,.02,.42,par=R);L.rotation_euler=(a,0,0)
        cyl(0,0,-.13,.095,.3,M['ct'],b=.03,par=L);ball(0,-.055,-.33,.115,.17,.09,M['cr'],par=L)
        for d in(-.045,.045):ball(d,-.2,-.33,.03,.04,.05,M['cr'],par=L,seg=16)
    ball(0,.02,.62,.27,.25,.33,M['ct'],par=R);ball(0,-.13,.66,.18,.15,.25,M['cr'],par=R)
    if g("tail"):tail(M,R,g("wag"))
    # cloak with leaf shaped hem; P['cloak']: its points, already hung around his body, hands and scabbard (fit.py)
    n=90;rows=9;vs=[];fs=[];sh=g('shear');fl=g('flare');ph=g('ph')
    for j in range(rows):
        t=j/(rows-1);r=.17+.31*t**.8+fl*t*t*.34;z=.94-.62*t+fl*t*t*.42
        for i in range(n):
            a=2*math.pi*i/n;k=a*7/(2*math.pi)%1;leaf=1-abs(k*2-1);w=1+.055*math.sin(a*7)*t+.03*math.sin(a*3+ph)*t
            zz=z-(.17*(leaf**.8)*(1 if j==rows-1 else .35 if j==rows-2 else 0))*(1-1.2*fl*.4);x=r*w*math.cos(a);y=r*w*math.sin(a)
            y+=sh*t**1.6*(1+.12*math.sin(ph+t*3))*(.55+.45*math.sin(a));zz+=abs(sh)*t**2*.32*max(0,math.sin(a));x+=.03*math.sin(ph+t*4)*t
            vs.append((x,y,zz))
    for j in range(rows-1):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    if P.get('cloak') is not None:
        G=P['cloak'];rows,n=len(G),len(G[0]);vs=[tuple(map(float,p)) for l in G for p in l];fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(rows-1) for i in range(n)]
    me=bpy.data.meshes.new('ck');me.from_pydata(vs,[],fs);me.update();o=link(bpy.data.objects.new('ck',me),M['ck'],R);o.data.materials.append(M['ck2']);smooth(o);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.028;s.material_offset=1;s.offset=-1
    # collar and scarf tails
    tor(0,-.01,.93,.245,.085,M['sf'],par=R);tor(0,-.03,.85,.275,.07,M['sf'],par=R)
    sd=g('scarf',(.9,.25));
    for q in(0,1):
        pts=[]
        for i in range(26):
            t=i/25;pts.append((.10-.18*q+.05*math.sin(ph+t*5+q),.24+sd[0]*t*(1-.22*q),.90+sd[1]*t+.10*math.sin(ph-t*6.5+q*1.3)*t**.7-.06*q))
        if P.get('tails') is not None:pts=[tuple(map(float,p)) for p in P['tails'][q]]
        vs=[];fs=[]
        for i,(x,y,z) in enumerate(pts):
            t=i/25;w=.075+.075*t;tw=math.sin(ph-t*4+q)*.5;vs+=[(x-w*math.sin(tw),y,z-w*math.cos(tw)),(x+w*math.sin(tw),y,z+w*math.cos(tw))]
            if i:fs.append((2*i-2,2*i-1,2*i+1,2*i))
        k=len(vs);vs.append((pts[-1][0],pts[-1][1]-.09,pts[-1][2]));fs.append((k-2,k-1,k))
        me=bpy.data.meshes.new('sf');me.from_pydata(vs,[],fs);me.update();o=link(bpy.data.objects.new('sf',me),M['sf'],R);smooth(o);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.035
    # head
    H=empty(0,-.03,1.02,par=R);H.rotation_euler=(g('nod'),g('tilt'),g('yaw'));hz=.30
    h=ball(0,0,hz,.475,.43,.405,M['ct'],par=H,seg=170)
    patch(h,M['cr'],lambda c:c.y<-.02 and c.z<-.03+.17*math.exp(-(c.x/.16)**2)-.10*abs(c.x))
    for s in(-1,1):
        ball(s*.235,-.20,.17,.225,.205,.19,M['cr'],par=H)
        for a,(dx,dy,dz,l) in enumerate([(.40,-.06,.21,.24),(.405,-.03,.11,.25),(.36,-.05,.02,.21)]):
            c=cyl(s*dx,dy,dz,.085,l,M['cr'] if a else M['ct'],b=0,r2=.006,par=H,v=20);c.rotation_euler=(0,s*math.radians(104+a*16),0)
        E=empty(s*.285,.02,hz+.30,par=H);E.rotation_euler=(math.radians(-9),s*math.radians(17)+(g('ear') if s>0 else 0),0)
        e=cyl(0,0,.15,.205,.42,M['ct'],b=.04,r2=.03,par=E,v=40);e.scale=(1,.52,1);e=cyl(0,-.062,.125,.128,.29,M['er'],b=.02,r2=.02,par=E,v=32);e.scale=(1,.42,1)
        bl=g('blink');ey=ball(s*.185,-.372,hz+.0,.068,.045,.088*(1-.92*bl)+.004,M['ink'],par=H,rot=(0,s*math.radians(-14),math.radians(s*18)))
        if bl<.5:ball(s*.185-.02,-.416,hz+.036,.022,.012,.026,M['wh'],par=H,seg=20);ball(s*.185+.022,-.413,hz-.03,.01,.008,.012,M['wh'],par=H,seg=12)
        ball(s*.165,-.352,hz+.155,.06,.035,.034,M['cr'],par=H,rot=(0,s*math.radians(-18),0),seg=24)
    ball(0,-.40,.165,.150,.19,.118,M['cr'],par=H);ball(0,-.45,.085,.09,.11,.05,M['cr'],par=H);ball(0,-.575,.215,.064,.045,.046,M['ink'],par=H)
    tube([(0,-.592,.185),(0,-.592,.14)],.0095,M['ink'],H);
    for s in(-1,1):tube([(0,-.590,.14),(s*.03,-.585,.118),(s*.07,-.568,.118),(s*.10,-.535,.142)],.0105,M['ink'],H)
    # short sleeves, so that an arm comes out of the cloak instead of through it. An arm that reaches gets longer, hardly thicker.
    def arm(par,p,r,hand,hs,k):
        t=k**.4;p=[tuple(c*k for c in q) for q in p];tube(p,r*t,M['ct'],par,res=6);ball(*(c*k for c in hand),*(c*t for c in hs),M['cr'],par=par)
        a=Vector(p[0]);d=(Vector(p[1])-a).normalized();L=.21;r*=t;ball(*(a-d*.01),r*1.25,r*1.25,r*1.2,M['ck'],par=par,seg=32);u=d.orthogonal().normalized();w=d.cross(u);vs=[];fs=[];m=36
        rings=[(0,1.2),(.35,1.36),(.7,1.5),(1.0,1.66),(1.0,1.5),(.6,1.3)]
        for t,g in rings:
            for i in range(m):
                e=2*math.pi*i/m;vs.append(a+d*(L*t)+(u*math.cos(e)+w*math.sin(e))*r*g)
        for j in range(len(rings)-1):
            for i in range(m):fs.append((j*m+i,(j+1)*m+i,(j+1)*m+(i+1)%m,j*m+(i+1)%m))
        me=bpy.data.meshes.new('sl');me.from_pydata([tuple(v) for v in vs],[],fs);me.update();o=link(bpy.data.objects.new('sl',me),M['ck'],par);o.data.materials.append(M['ck2']);smooth(o)
        for f in me.polygons:f.material_index=1 if f.index>=3*m else 0
    # sword arm
    A=empty(-.24,-.10,.80,par=R);A.rotation_euler=g('arm',(0,0,0));k=1+g('reachA');arm(A,[(0,0,0),(-.05,-.16,-.12),(-.05,-.34,-.16)],.075,(-.05,-.38,-.16),(.095,.1,.09),k)
    if not P.get('nosword'):
        W=empty(-.05*k,-.40*k,-.16*k,par=A);W.rotation_euler=g('sword',(0,0,0));K=empty(.27,0,0,par=W,s=.47);(P['wf'](K) if P.get('wf') else blade(M['sl'],M['go'],M['ru'],M['gp'],M['rb'],K))
    B2=empty(.23,-.10,.78,par=R);B2.rotation_euler=g('arm2',(.2,0,0));k2=1+g('reach');arm(B2,[(0,0,0),(.05,-.12,-.12),(.02,-.24,-.18)],.07,(.02,-.27,-.18),(.09,.09,.085),k2)
    HANDS[:]=[(A,(-.05*k,-.42*k,-.16*k)),(B2,(.02*k2,-.33*k2,-.18*k2))]
    return R
HANDS=[]
T=2*math.pi;rad=math.radians
def pose(k,f,n):
    t=f/n;s=math.sin
    if k=='idle':
        return dict(th=34,bob=.012*s(T*t),nod=.02*s(T*t+.6),tilt=.035*s(T*t),yaw=rad(-14),blink=1 if f in(11,) else .5 if f in(10,12) else 0,ear=.22 if f==5 else .1 if f in(4,6) else 0,arm=(rad(4)+.02*s(T*t),0,rad(-22)),sword=(0,rad(17),rad(-50)),arm2=(rad(10),0,0),ph=T*t,wag=.25*s(T*t*2),shear=.10+.03*s(T*t),scarf=(.95,.16+.05*s(T*t)))
    if k=='run':
        return dict(th=66,bob=.07*abs(s(T*t))-.02,lean=rad(15),nod=rad(-10)+.05*s(2*T*t),yaw=rad(-26),legL=.95*s(T*t),legR=-.95*s(T*t),arm=(rad(58)+.12*s(T*t),0,rad(-10)),sword=(0,rad(74),rad(90)),arm2=(rad(-30)+.7*s(T*t),0,0),ph=T*t,wag=.3*s(T*t),shear=.42,flare=.18,scarf=(1.35,.22),ear=-.12)
    if k=='slash':
        a=[-150,-162,-158,-80,-22,2,8,6,-6,-20][f];e=[0,-.05,-.05,.25,.4,.42,.38,.28,.15,.05][f]
        return dict(th=62,lean=e*.6,nod=-e*.4,yaw=rad(-20),bob=-.03*(e>.3),arm=(rad(a+10),0,rad(-8)),sword=(0,rad(6),rad(-84)),arm2=(rad(30-e*120),0,0),legL=-.35-e*.5,legR=.35+e*.4,ph=f*.8,shear=.12+e*.7,flare=e*.35,scarf=(1.1+e*.4,.35-e*.5))
    if k=='fall':
        return dict(th=24,bob=.02*s(T*t),yaw=rad(-10),nod=rad(14),legL=.7+.12*s(T*t),legR=.35-.12*s(T*t),arm=(rad(20),0,rad(26)),sword=(0,rad(88),0),arm2=(rad(24),0,rad(-30)),ph=T*t*1,flare=1.0+.12*s(T*t),shear=.05,scarf=(.35,1.25),ear=.12*s(T*t),wag=.3*s(T*t))

    if k=='jump':
        q=[(-.10,.30,0,.2,-.5,.5),(.02,.10,.1,-.2,-.9,.7),(.0,-.02,.2,-.35,-1.1,.35),(.0,-.02,.35,-.3,-.9,.1),(.0,.04,.5,-.1,-.6,-.2),(.0,.08,.75,.15,-.3,-.5),(.0,.05,.9,.3,.1,-.5),(-.12,.34,.35,.25,-.5,.6)][f]
        return dict(th=60,bob=q[0],lean=q[1]+.12,nod=-q[1],yaw=rad(-22),legL=q[4],legR=q[5],arm=(rad(50-60*q[2]),0,rad(-10)),sword=(0,rad(66-50*q[2]),rad(90)),arm2=(rad(-40-70*q[2]),0,0),ph=f*.8,shear=.30-.1*q[2],flare=.1+.75*q[2],scarf=(1.2-.5*q[2],.2+.7*q[2]),ear=.14*q[2])
