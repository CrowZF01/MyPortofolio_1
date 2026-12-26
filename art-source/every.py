# Every picture of the shiba, without a tail. python every.py <part> <parts>   or   python every.py one <sheet> <frame>...
# python every.py fit <part> <parts> works out the poses first (slow, kept in poses/); python every.py sum <sheet> lists what still touches.
# Frames that exist already are skipped, so it can be stopped and started again. PREVIEW=1 makes small ones.
import sys,json
ARGS=sys.argv[1:];sys.argv=['x','none']
from toon import *
import weapons
from weapons import WE,wm
s=math.sin
exec(open('katlib.py').read())
src=open('sky.py').read();exec(src[src.index("def norm"):src.index("if k=='sky'")])
src=open('atk.py').read();exec(src[src.index("W0=["):src.index("OPEN=[")]);W0=dict(W0);OPEN=[.17,.42,.46,.30,.03,.25,.48,.35,.02,.03,.1,.17]
src=open('atk2.py').read();exec(src[src.index("W1={"):src.index("if __name__")])
camp=open('camp.py').read();exec(camp[camp.index("SIT=norm"):camp.index("S={'sit'")])
def at(L,f):  # between two keyframes
    i=min(len(L)-2,int(f));t=f-i;a,b=L[i],L[i+1]
    return tuple(x+(y-x)*t for x,y in zip(a,b)) if isinstance(a,tuple) else a+(b-a)*t
full=lambda k:k+(0,0,.17)[len(k)-4:] if len(k)<7 else k
def lin2(a,b,t):  # like mixp, without easing
    a,b=norm(a),norm(b);return {c:tuple(x+(y-x)*t for x,y in zip(a[c],b[c])) if isinstance(a[c],tuple) else a[c]+(b[c]-a[c])*t for c in a}
def seqat(S,f):i=min(len(S)-2,int(f));return lin2(S[i],S[i+1],f-i)
def seq(ks,n):
    last=ks[-1][1];out=[]
    for j in range(n):
        f=j*last/(n-1)
        for (a,fa),(b,fb) in zip(ks,ks[1:]):
            if f<=fb:out.append(mixp(a,b,(f-fa)/(fb-fa)));break
    return out
def attack(w,v,f,N=20):
    k=f*11/(N-1)
    if v=='atk':
        a,e,bob,dx=at(W0[w],k);op=at(OPEN,k) if w=='scissors' else .17;turn=360*max(0,min(1,(k-2)/8)) if w=='key' else 0;roll=0;spin=w=='key' and 1.5<k<9.5
        return dict(th=62+turn,lean=e*.6,nod=-e*.4,yaw=rad(-20),bob=bob,arm=(rad(a+10),0,rad(-8)),sword=(0,rad(6),rad(-84)),arm2=(rad(30-max(0,e)*120),0,0),legL=-.35-max(0,e)*.6,legR=.35+max(0,e)*.5,ph=k*.8,shear=.12+max(0,e)*.7+(.3 if spin else 0),flare=max(0,bob)*.8+(.35 if spin else 0),scarf=(1.1+max(0,e)*.4,.35-e*.5),dx=dx,open=op)
    a,e,bob,dx,turn,roll,op=at([full(x) for x in W1[f'{w}_{v}']],k);air=max(0,bob);le=max(0,e);spin=0<turn%360 and abs(turn)>25
    return dict(th=62+turn,lean=e*.6,nod=-e*.4,yaw=rad(-20),bob=bob,arm=(rad(a+10),0,rad(-8)),sword=(rad(roll),rad(6),rad(-84)),arm2=(rad(30-le*120-air*70),0,0),legL=-.35-le*.6-air*.5,legR=.35+le*.5,ph=k*.8,shear=.12+le*.7+(.3 if spin else 0),flare=air*.9+(.35 if spin else 0),scarf=(1.1+le*.4-air*.3,.35-e*.5+air*.4),dx=dx,open=op)
def slash(f,N=20):
    k=f*9/(N-1);a=at([-150.,-162.,-158.,-80.,-22.,2.,8.,6.,-6.,-20.],k);e=at([0.,-.05,-.05,.25,.4,.42,.38,.28,.15,.05],k)
    return dict(th=62,lean=e*.6,nod=-e*.4,yaw=rad(-20),bob=-.03*(e>.3),arm=(rad(a+10),0,rad(-8)),sword=(0,rad(6),rad(-84)),arm2=(rad(30-e*120),0,0),legL=-.35-e*.5,legR=.35+e*.4,ph=k*.8,shear=.12+e*.7,flare=e*.35,scarf=(1.1+e*.4,.35-e*.5))
def runfree(f,n=16):
    P=pose('run',f,n);a=T*f/n;return dict(P,nosword=1,arm=(rad(-20)-.8*s(a),0,rad(-6)),arm2=(rad(-20)+.8*s(a),0,0))
CR=norm(dict(th=62,bob=-.13,lean=.36,nod=-.2,yaw=rad(-22),legL=-.55,legR=.5,arm=(rad(40),0,rad(-8)),arm2=(rad(40),0,0),shear=.2,scarf=(1.1,.2),nosword=1))
RE=norm(dict(th=58,bob=.02,lean=-.05,nod=-.3,yaw=rad(-16),legL=-1.0,legR=.35,arm=(rad(-76),0,rad(4)),arm2=(rad(-84),0,rad(-4)),reachA=.9,reach=.8,shear=.05,flare=.75,scarf=(.6,.8),ear=.16,ph=3,nosword=1))
TK=norm(dict(RE,arm=(rad(-86),0,rad(6)),arm2=(rad(-60),0,0),reachA=1.35,reach=.2,legL=-.8,legR=.1,flare=.95,scarf=(.5,1.0),ph=5))
GRAB=[(CR,0),(dict(CR,bob=-.16,lean=.42),2),(RE,7),(TK,11)]
jump=[pose('jump',i,8) for i in range(8)]
J,Ld=jump[4],jump[6]
DV=[mixp(J,DIVE,i/7) for i in range(1,8)]+[dict(DIVE,ph=3.2,legL=-.05,legR=.2)]+[mixp(DIVE,SKY(0),i/4) for i in range(1,5)]+[mixp(SKY(0),Ld,i/4) for i in range(1,5)]
SL=dict(idle=(.35,1.05,4.4,640,480),run=(-.9,1.25,6.2,902,676),slash=(.25,1.35,8.2,1009,757),idle2=(.35,.95,5.0,728,546),atkw=(.6,1.45,7.8,892,669),jump=(-.7,1.35,6.6,960,720),air=(.35,.9,8.4,1018,764),fly=(.35,1.5,8.1,900,675),atks=(.75,1.6,7.8,892,669),atk=(.75,1.25,7,800,600),atk2=(.75,1.3,8,880,660),camp=(-.25,1.75,5.8,800,600))
READY=norm(dict(th=60,bob=-.09,lean=.30,nod=-.22,yaw=rad(-24),legL=-.6,legR=.55,arm=(rad(-6),0,rad(48)),arm2=(rad(16),0,rad(6)),shear=.28,flare=.1,scarf=(1.25,.25),ph=1))
def draw_cut(f):  # hand on the hilt, one rising cut, and a held breath
    if f<5:return dict(READY,bob=-.09-.02*f/4,lean=.30+.03*f/4,ph=1+f*.7,out=0,nosword=1)
    if f<7:return dict(READY,lean=.22,ph=5+f*.5,out=[.35,.8][f-5],nosword=1)
    k=f-7;a=at([24.,-8.,-62.,-84.,-88.,-86.,-80.,-66.,-48.],k);e=at([.36,.42,.34,.24,.2,.18,.16,.12,.08],k)
    return dict(th=62,lean=e*.6,nod=-e*.4,yaw=rad(-20),bob=-.03*(k<3),arm=(rad(a+10),0,rad(-8)),sword=(0,rad(6),rad(-84)),arm2=(rad(30-e*120),0,0),legL=-.35-e*.5,legR=.35+e*.4,ph=6+k*.8,shear=.12+e*.7,flare=e*.5,scarf=(1.1+e*.4,.35-e*.5))
X={}  # name: (weapon, camera, poses)
X['idle']=('ears','idle',[pose('idle',f,16) for f in range(16)])
X['run']=('ears','run',[pose('run',f,16) for f in range(16)])
X['slash']=('ears','slash',[slash(f) for f in range(20)])
X['draw']=('ears','slash',[draw_cut(f) for f in range(16)])
X['jump']=('ears','jump',[seqat(jump,f*7/15) for f in range(16)])
X['dive']=('ears','air',[seqat(DV,f/2) for f in range(31)])
X['sky']=('ears','air',[SKY(f,18) for f in range(18)])
X['fly']=('ears','fly',[FLY(f*12/18) for f in range(18)])
X['free-run']=(None,'run',[runfree(f) for f in range(16)])
X['free-grab']=(None,'jump',seq(GRAB,12))
for w in('shard','coin','key','scissors','candle','fork','staff'):X[w+'-idle']=(w,'idle',[pose('idle',f,16) for f in range(16)])
for w in('shard','coin','key','scissors','candle','fork','staff'):
    for v in('atk','b','c'):X[f'{w}-{v}']=(w,'atk' if v=='atk' else 'atk2',[attack(w,v,f) for f in range(20)])
for v in 'bc':X['ears-'+v]=('ears','atk2',[attack('ears',v,f) for f in range(20)])
C16=lambda ks:seq(ks,16)
X['camp-sit']=(None,'camp',[dict(idle(f*16/24),blink=1 if f==18 else .5 if f in(17,19) else 0,ear=.22 if f==9 else .1 if f in(8,10) else 0) for f in range(24)])
X['camp-cast']=(None,'camp',C16([(SIT,0),(WIND,3),(dict(WIND,tilt=.14,ph=3),5),(PUSH,7),(dict(PUSH,ph=6,lean=rad(17)),12),(SIT,15)]))
X['camp-gust']=(None,'camp',C16([(SIT,0),(GW,3),(dict(GW,ph=3,lean=rad(-17)),5),(GP,7),(dict(GP,ph=8,lean=rad(20)),12),(SIT,15)]))
X['camp-joy']=(None,'camp',seq([(SIT,0),(dict(SIT,bob=.14),1),(UP,4),(JOY,7),(dict(JOY,wag=-.8),9),(SIT,11)],20))
X['camp-wave']=(None,'camp',seq([(SIT,0),(WA(-1),3),(WA(1),5),(WA(-1),7),(WA(1),9),(SIT,11)],20))
for n in('scissors-idle','coin-idle'):X[n]=(X[n][0],'idle2',X[n][2])
for n in('key-atk','coin-atk'):X[n]=(X[n][0],'atkw',X[n][2])
X['staff-idle']=(X['staff-idle'][0],'idle2',X['staff-idle'][2])
X['staff-atk']=(X['staff-atk'][0],'atkw',X['staff-atk'][2])
X['shard-atk']=(X['shard-atk'][0],'atks',X['shard-atk'][2])
small=os.environ.get('PREVIEW');OUT=os.environ.get('OUT','r6');FIT=os.environ.get('FIT','poses')
import fit,pickle
import numpy as np
LOOPS=('idle','run','sky','fly','free-run','camp-sit')
isloop=lambda n:n in LOOPS or n.endswith('-idle')
def grains(w,op,fl):
    """the weapon as a cloud of small balls"""
    clear();M=mats();retint(M);weapons.SCI[0]=op;weapons.FLOAT[0]=fl;K=empty(0,0,0)
    if w=='ears':w_katana(M,K)
    else:WE[w](wm(M),K)
    bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();pts=[]
    for o in list(bpy.data.objects):
        if o.type not in('MESH','CURVE'):continue
        e=o.evaluated_get(dg);m=e.to_mesh();a=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',a);a=a.reshape(-1,3)
        ed=np.empty(len(m.edges)*2,np.int64);m.edges.foreach_get('vertices',ed);ed=ed.reshape(-1,2);W_=np.array(o.matrix_world);a=a@W_[:3,:3].T+W_[:3,3]
        p,q=a[ed[:,0]],a[ed[:,1]];n=np.ceil(np.linalg.norm(q-p,axis=1)/.12).astype(int)
        pts.append(a)
        for k in np.unique(n[n>1]):
            u=n==k
            for t in range(1,k):pts.append(p[u]+(q[u]-p[u])*t/k)
        e.to_mesh_clear()
    a=np.vstack(pts);c=np.round(a/.17).astype(int);_,i=np.unique(c,axis=0,return_index=True);inv=np.unique(c,axis=0,return_inverse=True)[1].reshape(-1)
    m=np.stack([np.bincount(inv,a[:,k]) for k in range(3)],1)/np.bincount(inv)[:,None];return m,np.full(len(m),.075)
def drawgoal(o):
    def g(P):
        q,R=fit.saya_frame(P);return q+R@(np.array([-.72-3.2*o,0,.0])*.47)
    return g
def fitted(name):
    """the poses of one sheet, with nothing inside anything else; kept in poses/"""
    fn=f'{FIT}/{name}.pkl'
    if os.path.exists(fn):return pickle.load(open(fn,'rb'))
    w,cam,L=X[name];L=[fit.prep(norm(p)|{k:v for k,v in p.items()}) for p in L];sword=cam!='camp';cache={};Ws=[];outs=[];goals=[]
    for f,P in enumerate(L):
        o=P.get('out');P['_draw']=o is not None
        if w is None or P.get('nosword'):Ws.append(None)
        else:
            k=(round(P.get('open',.17),2),f/len(L) if w=='shard' else 0)
            if k not in cache:cache[k]=grains(w,*k)
            Ws.append(cache[k])
        outs.append(o if w=='ears' else 0 if sword else None);goals.append(drawgoal(o) if o is not None else None)
    if name=='draw':  # one part with the hand on the hilt, one with the blade out
        cut=next(i for i,p in enumerate(L) if p.get('out') is None);A=fit.fit_pose(L[:cut],Ws[:cut],outs[:cut],sword,goals=goals[:cut]);B=fit.fit_pose(L[cut:],Ws[cut:],outs[cut:],sword)
        for i,b in enumerate(B[:4]):b['saya']=tuple(v*(1-(i+1)/5) for v in A[-1]['saya'])
        F=A+B
    elif name=='candle-c':F=fit.fit_pose(L[::-1],Ws[::-1],outs[::-1],sword)[::-1]  # from its end, or the skewer ends up pointing at us
    else:F=fit.fit_pose(L,Ws,outs,sword,loop=isloop(name))
    for P,W,o in zip(F,Ws,outs):
        P['cloak']=fit.drape(P,W,o,sword);P['tails']=fit.trail(P,W,o,sword,P['cloak'])
    F=fit.calm(F,Ws,outs,sword,isloop(name));os.makedirs(FIT,exist_ok=True);pickle.dump(F,open(fn,'wb'));return F
def draw(name,f):
    out=f"{OUT}/{'p' if small else ''}{name}_{f:02d}.png"
    if os.path.exists(out) and not small:return
    w,cam,L=X[name];P=dict(L[f]) if os.environ.get('RAW') else dict(fitted(name)[f]);x,z,sw,W_,H_=SL[cam];clear();M=mats();retint(M);weapons.SCI[0]=P.pop('open',.17);dx=P.pop('dx',0);out_=P.pop('out',None)
    if w=='ears':P['wf']=lambda K:w_katana(M,K)
    if w in('shard','staff'):weapons.FLOAT[0]=f/len(L)
    if w is None:P['nosword']=1
    elif w!='ears':WW=wm(M);P['wf']=lambda K:WE[w](WW,K)
    RR=shiba2(M,P,empty(dx,0,0,math.radians(P['th'])));ortho(x,z,sw)
    if w=='ears':saya(M,RR,out_,move=P.get('saya'))
    elif cam!='camp':saya(M,RR,0,move=P.get('saya'))  # busy with something else, so the katana stays on his hip
    if name in('camp-cast','camp-gust') and not small:
        bpy.context.view_layer.update();json.dump([[round(((o.matrix_world@Vector(v)).x+.25)/5.8+.5,3),round(.5-((o.matrix_world@Vector(v)).z-1.75)/4.35,3)] for o,v in HANDS],open(f'{OUT}/{name}_{f:02d}.json','w'))
    toon(out,W_//3 if small else W_,H_//3 if small else H_)
def audit(name,raw=False):
    """which things cut through which, measured on the real shapes: pair -> {frame: triangles}"""
    from mathutils.bvhtree import BVHTree
    w,cam,L=X[name];F=[norm(p)|p for p in L] if raw else fitted(name);res={}
    for f,p0 in enumerate(F):
        P=dict(p0);clear();M=mats();retint(M);weapons.SCI[0]=P.pop('open',.17);o_=P.pop('out',None);P.pop('dx',0)
        if w=='ears':P['wf']=lambda K:w_katana(M,K)
        if w in('shard','staff'):weapons.FLOAT[0]=f/len(L)
        if w is None:P['nosword']=1
        elif w!='ears':WW=wm(M);P['wf']=lambda K:WE[w](WW,K)
        RR=shiba2(M,P,empty(0,0,0));body=set(o.name for o in bpy.data.objects)
        if w=='ears':saya(M,RR,o_,move=P.get('saya'))
        elif cam!='camp':saya(M,RR,0,move=P.get('saya'))
        for o in bpy.data.objects:
            if o.name.startswith('ck'):o.modifiers.clear()
        bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();A_,B_=HANDS[0][0],HANDS[1][0];G={};inv=RR.matrix_world.inverted()
        for o in list(bpy.data.objects):
            if o.type not in('MESH','CURVE'):continue
            ch=[];q=o.parent
            while q:ch.append(q);q=q.parent
            keep=lambda v:True
            if o.name not in body:k='scabbard'
            elif o.name.startswith('ck'):k='cloak'
            elif A_ in ch or B_ in ch:
                k='weapon' if A_ in ch and ch[0]!=A_ else 'right arm' if A_ in ch else 'left arm'
                if k!='weapon':
                    if o.name.startswith('sl') or o.data.materials[0].name.startswith('ck'):continue
                    iv=(A_ if A_ in ch else B_).matrix_world.inverted();keep=lambda v,iv=iv:(iv@v).length>.23
            elif o.name.startswith('sf'):k='scarf';keep=lambda v:(inv@v).y>.38
            elif len(ch)>1 and abs((inv@o.matrix_world.translation).z)<.45 and ch[0]!=RR:k='legs'
            elif ch[0]==RR:k='collar' if o.data.materials[0].name.startswith('sf') else 'body'
            else:k='head'
            e=o.evaluated_get(dg);m=e.to_mesh();co=[e.matrix_world@v.co for v in m.vertices];pl=[tuple(p.vertices) for p in m.polygons];e.to_mesh_clear();pl=[p for p in pl if keep(co[p[0]])]
            if pl:g=G.setdefault(k,([],[]));n=len(g[0]);g[0].extend(co);g[1].extend([tuple(a+n for a in p) for p in pl])
        T_={k:BVHTree.FromPolygons(*g) for k,g in G.items()}
        for a,b in(('weapon','cloak'),('scabbard','cloak'),('scarf','cloak'),('right arm','cloak'),('left arm','cloak'),('legs','cloak'),('weapon','head'),('weapon','collar'),('weapon','legs'),('weapon','body'),('weapon','scarf'),('weapon','scabbard'),('weapon','left arm'),('right arm','head'),('left arm','head'),('right arm','collar'),('left arm','collar'),('right arm','left arm'),('right arm','scabbard'),('left arm','scabbard'),('right arm','scarf'),('left arm','scarf'),('right arm','legs'),('left arm','legs'),('scarf','head'),('scarf','scabbard'),('scabbard','legs'),('scabbard','body'),('scabbard','head')):
            if a in T_ and b in T_:
                h=len(T_[a].overlap(T_[b]))
                if h:res.setdefault(a+'/'+b,{})[f]=h
    return res
if __name__=='__main__':
    if ARGS[0]=='fit':
        for n in (ARGS[3:] or list(X)[int(ARGS[1])::int(ARGS[2])]):fitted(n);print('fit',n,flush=True)
    elif ARGS[0]=='audit':
        for n in ARGS[1:]:print('AUDIT',n,audit(n,bool(os.environ.get('RAW'))),flush=True)
    elif ARGS[0]=='sum':
        for n in ARGS[1:]:print('AUDIT',n,{k:(len(v),max(v.values())) for k,v in audit(n,bool(os.environ.get('RAW'))).items()},flush=True)
    elif ARGS[0]=='one':
        for f in ([int(a) for a in ARGS[2:]] or range(len(X[ARGS[1]][2]))):draw(ARGS[1],f)
    else:
        a,b=int(ARGS[0]),int(ARGS[1]);jobs=[(n,f) for n in X for f in range(len(X[n][2]))][a::b];print(len(jobs),flush=True)
        for i,(n,f) in enumerate(jobs):
            draw(n,f)
            if i%20==0:print(i,n,f,flush=True)
    print('EVERYOK',flush=True)
