import sys;sys.path.insert(0,'.')
from shiba2 import *
k=sys.argv[1];q=float(sys.argv[2]);only=[int(a) for a in sys.argv[3:]];s=math.sin
def norm(P):
    d=dict(th=0,bob=0,lean=0,nod=0,tilt=0,yaw=0,legL=0,legR=0,arm=(0,0,0),sword=(0,0,0),arm2=(.2,0,0),ph=0,wag=0,shear=0,flare=0,scarf=(.9,.25),ear=0,roll=0,blink=0,piv=0,reach=0,reachA=0,nosword=0);d.update(P);return d
def mixp(a,b,t):
    a,b=norm(a),norm(b);t=t*t*(3-2*t);return {c:tuple(x+(y-x)*t for x,y in zip(a[c],b[c])) if isinstance(a[c],tuple) else a[c]+(b[c]-a[c])*t for c in a}
def SKY(f,n=12):
    a=T*f/n;return norm(dict(th=58,piv=1,lean=rad(72)+.05*s(a),nod=rad(-52)+.05*s(a+1),yaw=rad(-24),tilt=.05*s(a),roll=.10*s(a),bob=.03*s(a),legL=-.55+.38*s(a),legR=.35-.38*s(a),arm=(rad(-40)+.12*s(a+.5),0,rad(-70)),sword=(0,rad(-8)+.06*s(a),rad(-168)),arm2=(rad(-95)+.22*s(a+2),0,rad(30)),ph=a*2,wag=.4*s(a*2),shear=1.15+.12*s(a*2),flare=-.10,scarf=(1.35,.05+.12*s(a*2)),ear=.18+.08*s(a*2)))
DIVE=norm(dict(th=62,piv=1,lean=rad(106),nod=rad(-40),yaw=rad(-24),legL=.22,legR=-.12,arm=(rad(-86),0,rad(-6)),sword=(0,rad(6),rad(-84)),arm2=(rad(-100),0,rad(20)),ph=2,shear=.32,flare=-.16,scarf=(.9,-1.0),ear=.2,wag=.1))
if k=='sky':seq=[SKY(f) for f in range(12)]
else:
    J=pose('jump',4,8);L=pose('jump',6,8);seq=[mixp(J,DIVE,i/7) for i in range(1,8)]+[dict(DIVE,ph=3.2,legL=-.05,legR=.2)]+[mixp(DIVE,SKY(0),i/4) for i in range(1,5)]+[mixp(SKY(0),L,i/4) for i in range(1,5)]
for f in only or range(len(seq)):
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
    for c in (bpy.data.meshes,bpy.data.curves,bpy.data.materials,bpy.data.lights,bpy.data.cameras):
        for d in list(c):c.remove(d)
    M=mats();P=seq[f];e=empty(0,0,0,math.radians(P['th']));shiba2(M,P,e)
    area((-3.5,-5,4.5),(0,0,.9),3,420,'#FFF0DC');area((3.2,3.5,3.2),(0,0,1),2.4,700,'#7FC4FF');area((-3,3.5,1.5),(0,0,.8),2.4,420,'#D77BFF');area((0,-4,-2.5),(0,0,.8),3,160,'#FFB9DC');world('#4A4C98',.6)
    ortho(.35,.75,6.6);render(f'r4/{k}_{f:02d}.png',int(800*q),int(600*q),int(6+12*q),exp=.25)
print('OK',k)
