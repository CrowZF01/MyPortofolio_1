# Keeps the shiba's body, clothes and weapons out of each other. Pure numpy: no Blender in here.
# fit_pose moves hands and weapon to the nearest place where they touch nothing; drape hangs the cloak around what is there; trail lays the scarf over it.
import numpy as np, math
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
PI=math.pi
def eul(e):
    a,b,c=e;ca,sa,cb,sb,cc,sc=math.cos(a),math.sin(a),math.cos(b),math.sin(b),math.cos(c),math.sin(c)
    return np.array([[cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa],[sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa],[-sb,cb*sa,cb*ca]])
def capsule(p,a,b,r):
    a=np.asarray(a,float);d=np.asarray(b,float)-a;t=np.clip((p-a)@d/(d@d+1e-12),0,1);return np.linalg.norm(p-a-t[:,None]*d,axis=1)-r
def ell(p,c,s):
    q=(p-c)/s;k0=np.linalg.norm(q,axis=1);k1=np.linalg.norm(q/s,axis=1)+1e-9;return k0*(k0-1)/k1
def torus(p,c,R,r):q=p-c;return np.hypot(np.hypot(q[:,0],q[:,1])-R,q[:,2])-r
ARM=np.array([(0,0,0),(-.05,-.16,-.12),(-.05,-.34,-.16)]);ARM2=np.array([(0,0,0),(.05,-.12,-.12),(.02,-.24,-.18)])
SH1=np.array([-.24,-.10,.80]);SH2=np.array([.23,-.10,.78]);HAND1=np.array([-.05,-.38,-.16]);HAND2=np.array([.02,-.27,-.18])
def head_sdf(p,P):
    H=eul((P['nod'],P['tilt'],P['yaw']));q=(p-np.array([0,-.03,1.02]))@H   # inverse of a rotation
    d=ell(q,np.array([0,0,.30]),np.array([.475,.43,.405]))
    for s in(-1,1):
        d=np.minimum(d,ell(q,np.array([s*.235,-.20,.17]),np.array([.225,.205,.19])))
        d=np.minimum(d,np.linalg.norm(q-np.array([s*.44,-.05,.14]),axis=1)-.10)
        E=eul((math.radians(-9),s*math.radians(17)+(P['ear'] if s>0 else 0),0));b=np.array([s*.285,.02,.60])
        for h,r in((.0,.19),(.1,.145),(.2,.10),(.3,.055),(.36,.03)):
            c=b+E@np.array([0,0,h]);d=np.minimum(d,np.sqrt((q[:,0]-c[0])**2+((q[:,1]-c[1])/.62)**2*.8+(q[:,2]-c[2])**2)-r)
    d=np.minimum(d,ell(q,np.array([0,-.40,.165]),np.array([.15,.19,.118])));return np.minimum(d,np.linalg.norm(q-np.array([0,-.575,.215]),axis=1)-.06)
BODY=(np.array([0,.02,.62]),np.array([.27,.25,.33]))
def body_sdf(p):return np.minimum(ell(p,*BODY),ell(p,np.array([0,-.13,.66]),np.array([.18,.15,.25])))
def collar_sdf(p):return np.minimum(torus(p,np.array([0,-.01,.93]),.245,.085),torus(p,np.array([0,-.03,.85]),.275,.07))
def legs_caps(P):
    out=[]
    for s,a in((-1,P['legL']),(1,P['legR'])):
        R=eul((a,0,0));o=np.array([s*.17,.02,.42]);f=lambda *v:o+R@np.array(v)
        out+=[(f(0,0,.02),f(0,0,-.28),.095),(f(0,.0,-.33),f(0,-.13,-.33),.105)]
    return out
def legs_sdf(p,P):return np.min([capsule(p,*c) for c in legs_caps(P)],0)
def curve(t):return .42*t**1.8
SAYA=dict(o=(.455,-.13,.585),r=(math.radians(13),0,math.radians(86)))
def saya_frame(P):
    q=P.get('saya') or (0,0,0,0,0);o=np.array(SAYA['o'])+np.array(q[:3]);r=SAYA['r'];return o,eul((r[0]+q[3],r[1],r[2]+q[4]))
def saya_caps(P,out):
    """scabbard, and the hilt that stands out of its mouth when the sword is home (out: how far it is drawn; None: sword is elsewhere)"""
    o,R=saya_frame(P);s=.47;f=lambda x,z:o+R@(np.array([x,0,z])*s);c=[]
    n=9
    for i in range(n):
        a,b=i/n,(i+1)/n;c.append((f(.05+5*a,-curve(a)),f(.05+5*b,-curve(b)),(.2*(1-.22*a)+.03)*s))
    if out is not None:c.append((f(0-3.2*out,0),f(-1.5-3.2*out,0),.15*s));c.append((f(-3.2*out,0),f(-3.2*out+.02,0),.37*s));c.append((f(-1.5-3.2*out,-.05),f(-1.62-3.2*out,-.3),.05*s));c.append((f(-1.62-3.2*out,-.3),f(-1.48-3.2*out,-.8),.07*s))
    if out:c.append((f(0,0),f(-3.2*out,0),.1*s))
    return c
def saya_sdf(p,P,out):return np.min([capsule(p,*c) for c in saya_caps(P,out)],0)
def arm_pts(P,which,n=9):
    """points along the arm outside its sleeve, and the hand: positions and radii"""
    pts,sh,h,e,k,r=((ARM,SH1,HAND1,P['arm'],max(.8,1+P['reachA']),.075),(ARM2,SH2,HAND2,P['arm2'],max(.8,1+P['reach']),.07))[which];R=eul(e)
    L=[pts[0]+(pts[1]-pts[0])*t for t in np.linspace(0,1,n)]+[pts[1]+(pts[2]-pts[1])*t for t in np.linspace(0,1,n)[1:]];L=np.array(L)[4:]
    return np.vstack([sh+k*L@R.T,(sh+k*R@h)[None]]),np.r_[np.full(len(L),r*k**.4),.095*k**.4]
def weapon_frame(P):
    R=eul(P['arm']);k=1+P['reachA'];o=SH1+k*R@np.array([-.05,-.40,-.16]);Q=R@eul(P['sword']);return o+Q@np.array([.27,0,0]),Q*.47
def weapon_pts(P,W):
    o,Q=weapon_frame(P);return o+W[0]@Q.T,W[1]*.47
def cloak_target(P,rows=15,n=90,inner=0.):
    sh,fl,ph=P['shear'],P['flare'],P['ph'];t=(np.arange(rows)/(rows-1))[:,None];a=(2*PI*np.arange(n)/n)[None]
    r=.17+.31*t**.8+fl*t*t*.34;z=.94-.62*t+fl*t*t*.42;k=a*7/(2*PI)%1;leaf=1-np.abs(k*2-1);w=1+.055*np.sin(a*7)*t+.03*np.sin(a*3+ph)*t
    edge=np.clip((t-.80)/.20,0,1)**1.4;zz=z-.17*leaf**.8*edge*(1-1.2*fl*.4);x=r*w*np.cos(a);y=r*w*np.sin(a)
    y=y+sh*t**1.6*(1+.12*np.sin(ph+t*3))*(.55+.45*np.sin(a));zz=zz+abs(sh)*t**2*.32*np.maximum(0,np.sin(a));x=x+.03*np.sin(ph+t*4)*t
    return np.stack([x,y,zz],-1)
def normals(V):
    du=np.roll(V,-1,1)-np.roll(V,1,1);dv=np.empty_like(V);dv[1:-1]=V[2:]-V[:-2];dv[0]=V[1]-V[0];dv[-1]=V[-1]-V[-2]
    n=np.cross(dv,du);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-9;return n   # outwards
KEYS=[('arm',3),('reachA',1),('sword',3),('arm2',3),('reach',1),('saya',5)]
def pack(P):return np.concatenate([np.atleast_1d(np.asarray(P[k],float)) for k,_ in KEYS])
def unpack(P,x):
    P=dict(P);i=0
    for k,n in KEYS:P[k]=float(x[i]) if n==1 else tuple(float(v) for v in x[i:i+n]);i+=n
    return P
REG=np.array([.55,.55,.55, 1.6, .5,.5,.5, .4,.4,.4, 1.6, 4,4,4,2.,2.])
def prep(P):
    P=dict(P);P.setdefault('saya',(0.,)*5);P['saya']=P['saya'] or (0.,)*5;return P
def contacts(P,W,out,has_saya,floor=-.10):
    """how deep things are in each other: name -> array of depths"""
    D={};n=lambda d,r,m=0:np.maximum(0,r+m-d)
    a1,r1=arm_pts(P,0);a2,r2=arm_pts(P,1);own=len(a1)
    for nm,a,r in(('right arm',a1,r1),('left arm',a2,r2)):
        D[nm+' in head']=n(head_sdf(a,P),r,.012);D[nm+' in body']=n(body_sdf(a[3:]),r[3:],.03);D[nm+' in legs']=n(legs_sdf(a[3:],P),r[3:],.03);D[nm+' in collar']=n(collar_sdf(a[3:]),r[3:],.01)
        if has_saya:
            d=n(saya_sdf(a[2:],P,out),r[2:],.008)
            if out is not None and nm=='right arm' and P.get('nosword') and P.get('_draw'):d=d*0
            D[nm+' in scabbard']=d
    d=np.linalg.norm(a1[3:,None]-a2[None,3:],axis=2);D['arms in each other']=np.maximum(0,(r1[3:,None]+r2[None,3:]-d)).max(1)
    if W is not None:
        w,rw=weapon_pts(P,W);D['weapon in head']=n(head_sdf(w,P),rw,.012);D['weapon in body']=n(body_sdf(w),rw,.03);D['weapon in legs']=n(legs_sdf(w,P),rw,.012);D['weapon in collar']=n(collar_sdf(w),rw,.01)
        if has_saya:D['weapon in scabbard']=n(saya_sdf(w,P,out),rw,.012)
        d=np.linalg.norm(w[:,None]-a2[None],axis=2);D['weapon in left arm']=np.maximum(0,rw[:,None]+r2[None]+.01-d).max(1)
        far=np.linalg.norm(w-a1[-1],axis=1)>.24;d=np.linalg.norm(w[far][:,None]-a1[None,:-3],axis=2);D['weapon in right arm']=np.maximum(0,rw[far][:,None]+r1[None,:-3]-d).max(1) if far.any() else np.zeros(1)
    if has_saya:
        c=saya_caps(P,out);pts=[];rs=[]
        for a,b,r in c:
            for t in np.linspace(0,1,4):pts.append(a+(b-a)*t);rs.append(r)
        pts=np.array(pts);rs=np.array(rs);D['scabbard in body']=n(body_sdf(pts),rs,.035);D['scabbard in legs']=n(legs_sdf(pts,P),rs,.03);D['scabbard in head']=n(head_sdf(pts,P),rs,.01)
    return D
def cloth_soft(P,W,tree,V,N,last):
    """how far hands and weapon are inside the cloak as it would hang by itself"""
    out=[]
    L=[tuple(v[3:] for v in arm_pts(P,0)),tuple(v[3:] for v in arm_pts(P,1))]
    if W is not None:L.append(weapon_pts(P,W))
    for p,r in L:
        d,i=tree.query(p);s=((p-V[i])*N[i]).sum(1);hem=last[i]&(((p-V[i])[:,2])<0);out.append(np.where((s<r+.02)&~hem&(d<.45),np.minimum(r+.02-s,.3),0))
    return np.concatenate(out)
def cost(P,W,out,has_saya,cl,goal):
    r=[np.sort(v)[::-1][:12]*30 for v in contacts(P,W,out,has_saya).values()];r=[np.pad(v,(0,12-len(v))) for v in r]
    s=np.sort(cloth_soft(P,W,*cl))[::-1];r.append(np.pad(s[:24],(0,max(0,24-len(s))))*2.6)
    if goal is not None:r.append((arm_pts(P,0)[0][-1]-goal(P))*30)
    return np.concatenate(r)
def fit_pose(Ps,Ws,outs,has_saya,loop=False,goals=None,sweeps=3,log=None):
    Ps=[prep(p) for p in Ps];n=len(Ps);X0=[pack(p) for p in Ps];X=[x.copy() for x in X0];mask=np.ones(16,bool)
    if Ws[0] is None:mask[4:7]=False
    cls=[]
    for p in Ps:
        V=cloak_target(p);N=normals(V);last=np.zeros(V.shape[:2],bool);last[-2:]=True;v=V.reshape(-1,3);cls.append((cKDTree(v),v,N.reshape(-1,3),last.reshape(-1)))
    def solve(i,x,near,k):
        g=goals[i] if goals else None;m=mask.copy()
        if not has_saya or g is None:m[11:]=False
        idx=np.where(m)[0]
        def f(z):
            y=X0[i].copy();y[idx]=z;P=unpack(Ps[i],y);r=[cost(P,Ws[i],outs[i],has_saya,cls[i],g),(y-X0[i])*REG*(np.r_[np.full(11,.3),np.full(5,.12)] if g is not None else .5)]
            if near is not None:r.append((y-X0[i]-near)*k)
            return np.concatenate(r)
        s=least_squares(f,x[idx],diff_step=2e-3,max_nfev=22,x_scale=1.);y=X0[i].copy();y[idx]=s.x;return y,s.cost
    prev=None
    for i in range(n):   # each one starts where the one before ended
        best=None
        starts=[X0[i]+(prev if prev is not None else 0)]
        if prev is None:
            for z in(-.5,-.9,.4):
                q=X0[i].copy();q[2]+=z;starts.append(q)
            for z in(.5,-.5):
                q=X0[i].copy();q[2]-=.5;q[6]+=z;starts.append(q)
        for st in starts:
            y,c=solve(i,st,prev,.6)
            if best is None or c<best[1]:best=(y,c)
        X[i]=best[0];prev=X[i]-X0[i]
    for sw in range(sweeps):
        for i in (range(n) if sw%2==0 else range(n-1,-1,-1)):
            nb=[X[j%n]-X0[j%n] for j in(i-1,i+1) if loop or 0<=j<n]
            if nb:X[i],_=solve(i,X[i],np.mean(nb,0),2.2)
        if log:log(f'sweep {sw}')
    return [unpack(p,x) for p,x in zip(Ps,X)]
def lap(D):
    """mean of the neighbours on the cloak"""
    a=np.roll(D,1,1)+np.roll(D,-1,1);b=np.empty_like(D);b[1:-1]=D[2:]+D[:-2];b[0]=2*D[0];b[-1]=2*D[-2];return (a+b)/4
def push(V,c,r,a=None,b=None):
    """moves V out of a row of spheres or capsules"""
    return V
def out_of_caps(v,caps,m):
    for a,b,r in caps:
        d=b-a;t=np.clip((v-a)@d/(d@d+1e-12),0,1);q=v-a-t[:,None]*d;l=np.linalg.norm(q,axis=1);k=l<r+m
        if k.any():v[k]+=q[k]/(l[k,None]+1e-9)*(r+m-l[k])[:,None]
    return v
def out_of_balls(v,c,r,m):
    """c: a few balls of any size, and maybe a tree of many equal ones"""
    few,tree=c
    q=v[:,None]-few[None];d=np.sqrt((q*q).sum(2))-r[0][None];i=d.argmin(1);g=d[np.arange(len(v)),i];k=np.where(g<m)[0]
    if len(k):
        q=v[k]-few[i[k]];v[k]+=q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-9)*(m-g[k])[:,None]
    if tree is not None:
        d,i=tree.query(v,distance_upper_bound=r[1]+m);k=np.where(np.isfinite(d))[0]
        if len(k):q=v[k]-tree.data[i[k]];v[k]+=q/(d[k,None]+1e-9)*(r[1]+m-d[k])[:,None]
    return v
def out_of_body(v,m):
    for c,s in(BODY,(np.array([0,-.13,.66]),np.array([.18,.15,.25]))):
        s=s+m;q=(v-c)/s;l=np.linalg.norm(q,axis=1);k=l<1
        if k.any():v[k]=c+(v[k]-c)/np.maximum(l[k],.05)[:,None]
    return v
def finer(V):
    U=np.empty((V.shape[0]*2-1,V.shape[1]*2,3));U[::2,::2]=V;U[::2,1::2]=(V+np.roll(V,-1,1))/2;U[1::2]=(U[:-1:2]+U[2::2])/2;return U
def cuts(V,P,W,out,has_saya):
    """how much of the cloak is inside something, looked at closely"""
    U=finer(finer(V[2:])).reshape(-1,3);d=legs_sdf(U,P);n=np.maximum(0,.004-body_sdf(U)).sum()+np.maximum(0,.004-d).sum()
    if has_saya:n+=np.maximum(0,.012-saya_sdf(U,P,out)).sum()
    for w in(0,1):
        p,r=arm_pts(P,w);n+=np.maximum(0,(r+.002-np.linalg.norm(U[:,None]-p[None,2:],axis=2) if 0 else (r[None,2:]+.002-np.linalg.norm(U[:,None]-p[None,2:],axis=2))).max(1)).sum()
    if W is not None:
        p,r=weapon_pts(P,W);t=cKDTree(p);d,_=t.query(U,distance_upper_bound=.1);n+=np.maximum(0,.03-d).sum()
    return n
def drape(P,W,out,has_saya):
    best=None
    for kw in({},dict(soft=.72),dict(steps=130),dict(steps=130,soft=.8,tight=.9),dict(steps=200,soft=.68),dict(steps=110,soft=.85,tight=.82)):
        V=hang(P,W,out,has_saya,**kw);c=cuts(V,P,W,out,has_saya)
        if best is None or c<best[0]:best=(c,V)
        if c<.02:break
    return best[1]
def hang(P,W,out,has_saya,steps=70,rows=19,n=108,soft=.55,tight=1.,start=None):
    """the cloak: starts rolled up around the waist, inside everything he carries, and unrolls until it meets something"""
    T=cloak_target(P,rows,n);t=(np.arange(rows)/(rows-1))[:,None];a=(2*PI*np.arange(n)/n)[None]
    z=.94-.34*t;rad=.17+.15*tight*np.sin(np.clip(t*1.6,0,1)*PI/2);S=np.stack([rad*np.cos(a),rad*np.sin(a)*.95,z+0*a],-1)
    legs=legs_caps(P);sc=saya_caps(P,out) if has_saya else [];balls=[];br=[]
    p1,r1=arm_pts(P,0);p2,r2=arm_pts(P,1);balls+=[p1[1:],p2[1:]];br+=[r1[1:],r2[1:]]
    balls=[np.vstack(balls),None];br=[np.concatenate(br),0]
    if W is not None:w,rw=weapon_pts(P,W);balls[1]=cKDTree(w);br[1]=rw[0]
    V=S.copy();free=np.clip((t-.10)/.15,0,1)[...,None]
    def shift(U):
        v=U.reshape(-1,3).copy();v=out_of_body(v,.03);v=out_of_caps(v,legs,.026);v=out_of_caps(v,sc,.034);v=out_of_balls(v,balls,br,.022);return v.reshape(U.shape)-U
    def away(V,fine):
        V=V+shift(V)*free
        if fine:   # the middles between its points must stay out too
            d=shift((V+np.roll(V,-1,1))/2)*free;V=V+(d+np.roll(d,1,1))*.7
            d=shift((V[1:]+V[:-1])/2)*free[1:];V=V.copy();V[1:]+=d*.7;V[:-1]+=d*.7*(free[:-1]>0)
        return V
    if start is not None:   # only out of whatever it is in
        V=start.copy()
        for _ in range(14):V=away(V,True)
        return V
    for i in range(steps+14):
        g=min(1,(i+1)/steps);g=g*g*(3-2*g);goal=S+(T-S)*g
        D=V-goal;D=D*.55 if i<steps else D*.9
        D=D*(1-soft)+lap(D)*soft;V2=goal+D;mv=V2-V;l=np.linalg.norm(mv,axis=-1,keepdims=True);V=V+mv*np.minimum(1,.035/(l+1e-9))
        for _ in range(2):V=away(V,i>=steps-20)
    # one gentle smoothing where it was pushed, then out again
    for _ in range(5):
        D=V-T;V=T+D*.6+lap(D)*.4
        for _ in range(4):V=away(V,True)
    return V
def tails_target(P,q):
    sd,ph=P['scarf'],P['ph'];t=np.arange(26)/25
    return np.stack([.10-.18*q+.05*np.sin(ph+t*5+q),.24+sd[0]*t*(1-.22*q),.90+sd[1]*t+.10*np.sin(ph-t*6.5+q*1.3)*t**.7-.06*q],1)
def trail(P,W,out,has_saya,V,steps=50,start=None):
    """the two ends of the scarf, over the cloak and around the rest"""
    V=finer(V)
    N=normals(V);v=V.reshape(-1,3);nn=N.reshape(-1,3);tree=cKDTree(v);t=np.arange(26)/25;m=.036
    p1,r1=arm_pts(P,0);p2,r2=arm_pts(P,1);balls=[p1[1:],p2[1:]];br=[r1[1:],r2[1:]]
    if W is not None:a,b=weapon_pts(P,W);balls.append(a);br.append(b)
    sc=saya_caps(P,out) if has_saya else [];res=[]
    B=np.vstack(balls);R=np.concatenate(br)
    for q in(0,1):
        T=tails_target(P,q);root=T[0];X=root+(T-root)*.08;X[:,1]+=.04*t
        free=np.clip(t/.10,0,1)[:,None]
        if start is not None:X=start[q].copy();T=X.copy()
        for i in range(steps+30) if start is None else range(steps,steps+16):
            g=min(1,.08+(i+1)/steps);goal=root+(T-root)*g;D=X-goal;D=D*.6
            E=D.copy();E[1:-1]=(D[2:]+D[:-2])/2;E[-1]=D[-2];D=D*.3+E*.7;X2=goal+D;mv=X2-X;l=np.linalg.norm(mv,axis=1,keepdims=True);X=X+mv*np.minimum(1,.05/(l+1e-9))
            tw=np.sin(P['ph']-t*4+q)*.5;side=np.stack([-np.sin(tw),0*tw,np.cos(tw)],1)*(.075+.075*t)[:,None]
            for _ in range(3):
                Y=X.copy()
                for e in(-1,-.5,0,.5,1):   # both edges and the middle of the ribbon
                    Z=Y+e*side
                    if e==0:Z[-1,1]+=.05
                    d,j=tree.query(Z);u=((Z-v[j])*nn[j]).sum(1);k=(u<.065)&(d<.30);Y[k]+=nn[j[k]]*(.065-u[k])[:,None];Z=Y+e*side
                    h=head_sdf(Z,P);k=h<m
                    if k.any():
                        G=np.stack([(head_sdf(Z[k]+np.eye(3)[c]*1e-3,P)-h[k])/1e-3 for c in range(3)],1);Y[k]+=G*(m-h[k])[:,None];Z=Y+e*side
                    for a,b,r in sc:
                        dd=b-a;u=np.clip((Z-a)@dd/(dd@dd),0,1);qv=Z-a-u[:,None]*dd;L=np.linalg.norm(qv,axis=1);k=L<r+m
                        if k.any():Y[k]+=qv[k]/(L[k,None]+1e-9)*(r+m-L[k])[:,None];Z=Y+e*side
                    dm=np.linalg.norm(Z[:,None]-B[None],axis=2)-R[None];j=dm.argmin(1);gp=dm[np.arange(26),j];k=gp<m
                    if k.any():qv=Z[k]-B[j[k]];Y[k]+=qv/(np.linalg.norm(qv,axis=1,keepdims=True)+1e-9)*(m-gp[k])[:,None]
                if q:
                    dm=np.linalg.norm(Y[:,None]-res[0][None],axis=2);j=dm.argmin(1);gp=dm[np.arange(26),j];k=(gp<.07)&(t>.1)
                    if k.any():qv=Y[k]-res[0][j[k]];Y[k]+=(qv/(np.linalg.norm(qv,axis=1,keepdims=True)+1e-9)*(.07-gp[k])[:,None])
                X=X+(Y-X)*free
        res.append(X)
    return res

def calm(F,Ws,outs,has_saya,loop,rounds=4):
    """from one picture to the next the cloak and the scarf may not jump: each takes some of its neighbours, and then gets out of things again"""
    n=len(F);C=[p['cloak'] for p in F];S=[p['tails'] for p in F];base=[cuts(C[i],F[i],Ws[i],outs[i],has_saya) for i in range(n)]
    nb=lambda i:[j%n for j in(i-1,i+1) if loop or 0<=j<n]
    for k in range(rounds):
        D=[]
        for i in range(n):
            m=np.mean([C[j] for j in nb(i)],0);V=hang(F[i],Ws[i],outs[i],has_saya,start=C[i]*.5+m*.5)
            D.append(V if cuts(V,F[i],Ws[i],outs[i],has_saya)<=max(base[i],.006) else C[i])
        C=D
        for _ in range(2):S=[[S[i][q]*.5+np.mean([S[j][q] for j in nb(i)],0)*.5 for q in(0,1)] for i in range(n)]
    for i in range(n):F[i]['cloak']=C[i];F[i]['tails']=trail(F[i],Ws[i],outs[i],has_saya,C[i],start=S[i])
    return F
