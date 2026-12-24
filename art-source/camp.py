from toon import *
s=math.sin
src=open('sky.py').read();exec(src[src.index("def norm"):src.index("def SKY")])
SIT=norm(dict(th=-40,bob=.24,lean=rad(5),nod=rad(4),yaw=rad(6),legL=rad(-58),legR=rad(-66),arm=(rad(-34),0,rad(-22)),reachA=.25,reach=.25,arm2=(rad(-34),0,rad(-46)),ph=0,shear=.10,flare=.10,scarf=(.62,-.30),nosword=1))
def idle(f,n=16):
    a=T*f/n;return dict(SIT,bob=.24+.014*s(a),nod=rad(4)+.03*s(a+.5),tilt=.04*s(a),ear=.22 if f==6 else .1 if f in(5,7) else 0,blink=1 if f==12 else .5 if f in(11,13) else 0,legL=rad(-58)+.10*s(a),legR=rad(-66)-.10*s(a),wag=.3*s(a*2),ph=a,arm=(rad(-34)+.10*s(a),0,rad(-22)),arm2=(rad(-34)-.10*s(a),0,rad(-46)))
WIND=dict(SIT,lean=rad(-9),nod=rad(-2),yaw=rad(14),arm2=(rad(-125),rad(46),0),reach=.7,arm=(rad(-20),0,rad(-10)),ear=.2,ph=2,scarf=(.5,-.1),tilt=.10)
PUSH=dict(SIT,lean=rad(20),nod=rad(-12),arm2=(rad(-52),0,rad(-58)),reach=.95,arm=(rad(-46),0,rad(-30)),reachA=.7,ear=-.15,ph=4,flare=.28,shear=.35,scarf=(1.15,.12),legL=rad(-40),legR=rad(-80))
GW=dict(SIT,lean=rad(-14),nod=rad(4),yaw=rad(24),arm2=(rad(-60),rad(20),rad(62)),reach=.8,arm=(rad(-120),rad(-30),rad(0)),reachA=.6,ear=.25,ph=2,scarf=(.3,-.2),tilt=-.10)
GP=dict(PUSH,lean=rad(24),arm2=(rad(-58),0,rad(-66)),arm=(rad(-54),0,rad(-44)),flare=.5,shear=.6,scarf=(1.35,.30),ear=-.3,ph=5)
def seq(ks):
    out=[]
    for (a,fa),(b,fb) in zip(ks,ks[1:]):
        for f in range(fa,fb):out.append(mixp(a,b,(f-fa)/(fb-fa)))
    return out+[ks[-1][0]]
UP=dict(SIT,bob=.58,lean=rad(-6),nod=rad(-12),yaw=rad(34),arm2=(rad(-120),rad(55),0),reach=.5,arm=(rad(-120),rad(-50),0),reachA=.4,flare=.5,scarf=(.7,.45),legL=rad(-20),legR=rad(-30),ear=.25,blink=0,ph=3)
JOY=dict(SIT,bob=.22,lean=rad(8),nod=rad(6),yaw=rad(36),tilt=.16,blink=1,wag=.8,arm2=(rad(-60),0,rad(30)),ph=5)
WA=lambda q:dict(SIT,yaw=rad(44),nod=rad(-2),tilt=.12*q,arm2=(rad(-120),rad(46+20*q),0),reach=.6,wag=.6*q,ear=.12*q,ph=q)
FLY=lambda f:(lambda a:norm(dict(th=60,piv=1,lean=rad(20)+.05*s(a),nod=rad(-26)+.04*s(a+1),yaw=rad(-22),tilt=.04*s(a),bob=.04*s(a),legL=.45+.16*s(a),legR=.15-.16*s(a),arm=(rad(-114)+.05*s(a),rad(-26),rad(-8)),sword=(0,rad(6),rad(-84)),arm2=(rad(40)+.12*s(a+1),0,rad(20)),ph=a*2,wag=.35*s(a*2),shear=.55+.06*s(a*2),flare=-.16,scarf=(.75+.05*s(a*2),-.95+.08*s(a*2)),ear=-.16-.05*s(a*2))))(T*f/12)
S={'sit':[idle(f) for f in range(16)],'cast':seq([(SIT,0),(WIND,3),(dict(WIND,tilt=.14,ph=3),5),(PUSH,7),(dict(PUSH,ph=6,lean=rad(17)),12),(SIT,15)]),'gust':seq([(SIT,0),(GW,3),(dict(GW,ph=3,lean=rad(-17)),5),(GP,7),(dict(GP,ph=8,lean=rad(20)),12),(SIT,15)]),'joy':seq([(SIT,0),(dict(SIT,bob=.14),1),(UP,4),(JOY,7),(dict(JOY,wag=-.8),9),(SIT,11)]),'wave':seq([(SIT,0),(WA(-1),3),(WA(1),5),(WA(-1),7),(WA(1),9),(SIT,11)]),'fly':[FLY(f) for f in range(12)]}
HP={}
if __name__=='__main__':
    import json
    for job in sys.argv[1].split(','):
        for f in ([int(a) for a in sys.argv[2:]] or range(1 if job=='log' else len(S[job]))):
            clear();M=mats();retint(M);P=None
            if job!='log':P=S[job][f];shiba2(M,P,empty(0,0,0,rad(P['th'])))
            if job=='log':
                bk=mat('lg','#8A5236',.9,fog=N0);en=mat('le_','#E2B07A',.9,fog=N0);rg=mat('rg','#B67F50',.9,fog=N0);import weapons;G=dict(globals(),weapons=weapons,M=M);exec(open('katlib.py').read(),G);sw=empty(1.36,.45,1.80,0,.47);G['TASS'][0]=2;G['w_katana'](M,sw);sw.rotation_euler=(0,rad(84),0);L=empty(0,.16,.27,rad(-26));cyl(0,0,0,.29,1.75,bk,rot=(0,math.pi/2,0),b=.05,par=L)
                for q in(-1,1):cyl(q*.885,0,0,.25,.03,en,rot=(0,math.pi/2,0),b=0,par=L);tor(q*.905,0,0,.15,.014,rg,rot=(0,math.pi/2,0),par=L,seg=28);tor(q*.905,0,0,.07,.012,rg,rot=(0,math.pi/2,0),par=L,seg=20)
            if job!='fly':ortho(-.25,1.75,5.8)
            else:ortho(.35,1.15,7.2)
            if job in('cast','gust'):
                bpy.context.view_layer.update();HP.setdefault(job,[]).append([[round(((o.matrix_world@Vector(v)).x+.25)/5.8+.5,3),round(.5-((o.matrix_world@Vector(v)).z-1.75)/4.35,3)] for o,v in HANDS])
            toon(f'r5/ears_{job}_{f:02d}.png',800,600)
            if job=='log':
                a=np.asarray(Image.open('r5/ears_log_00.png')).copy();x0=int(((1.02+.25)/5.8+.5)*800);y0=int((.5+(1.75-.12)/4.35)*600);
                for x in range(x0,800):a[y0+int(3*math.sin(x*.9)):,x,3]=0
                Image.fromarray(a).save('r5/ears_log_00.png')
    if HP:json.dump(HP,open('r5/hands.json','w'))
    print('CAMPOK',sys.argv[1],flush=True)
