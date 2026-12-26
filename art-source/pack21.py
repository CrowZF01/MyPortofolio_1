# Trims every frame and puts each movement on one sheet; trims the things; writes atlas.js with all the measures.
import json,glob,os,re,sys
from PIL import Image
CAM=dict(idle=(.35,1.05,4.4),run=(-.9,1.25,6.2),slash=(.25,1.35,8.2),idle2=(.35,.95,5.0),atkw=(.6,1.45,7.8),jump=(-.7,1.35,6.6),air=(.35,.9,8.4),fly=(.35,1.5,8.1),atks=(.75,1.6,7.8),atk=(.75,1.25,7),atk2=(.75,1.3,8),camp=(-.25,1.75,5.8))
C={'idle':'idle','run':'run','slash':'slash','jump':'jump','dive':'air','sky':'air','fly':'fly','free-run':'run','free-grab':'jump'}
N={'idle':16,'run':16,'slash':20,'jump':16,'dive':31,'sky':18,'fly':18,'free-run':16,'free-grab':12}
for w in('shard','coin','key','scissors','candle','fork','staff'):
    C[w+'-idle']='idle';N[w+'-idle']=16
    for v in('atk','b','c'):C[f'{w}-{v}']='atk' if v=='atk' else 'atk2';N[f'{w}-{v}']=20
for v in 'bc':C['ears-'+v]='atk2';N['ears-'+v]=20
for k,n in(('sit',24),('cast',16),('gust',16),('joy',20),('wave',20)):C['camp-'+k]='camp';N['camp-'+k]=n
C['shard-atk']='atks';C['draw']='slash';N['draw']=16
C['scissors-idle']=C['coin-idle']=C['staff-idle']='idle2';C['key-atk']=C['coin-atk']=C['staff-atk']='atkw'
SRC=os.environ.get('OUT','r6');A={};tot=0;out='v21/img/'
for n,c in C.items():
    fs=[f'{SRC}/{n}_{i:02d}.png' for i in range(N[n])]
    if not all(map(os.path.exists,fs)):print('wait',n);continue
    ims=[Image.open(f).convert('RGBA') for f in fs];W,H=ims[0].size;bb=[]
    for i in ims:
        b=i.getchannel('A').point(lambda v:255*(v>3)).getbbox();b=(max(0,b[0]-1),max(0,b[1]-1),min(W,b[2]+1),min(H,b[3]+1));bb.append(b)
        if b[0]<=0 or b[1]<=0 or b[2]>=W or b[3]>=H:print('CUT',n,b)
    # rows of equal height frames, tallest first
    order=sorted(range(len(ims)),key=lambda i:-(bb[i][3]-bb[i][1]));best=None
    for MW in range(1200,3400,200):
        x=y=rh=0;pos={};mw=0
        for i in order:
            w,h=bb[i][2]-bb[i][0]+2,bb[i][3]-bb[i][1]+2
            if x+w>MW:x=0;y+=rh;rh=0
            pos[i]=(x,y);x+=w;rh=max(rh,h);mw=max(mw,x)
        if best is None or mw*(y+rh)<best[0]:best=(mw*(y+rh),mw,y+rh,pos)
    _,mw,mh,pos=best;S=Image.new('RGBA',(mw,mh))
    for i,im in enumerate(ims):S.paste(im.crop(bb[i]),pos[i])
    S.save(f'{out}a-{n}.webp','WEBP',quality=76,method=6,alpha_quality=70);tot+=os.path.getsize(f'{out}a-{n}.webp')
    x,z,cw=CAM[c];A[n]=dict(w=W,h=H,x=x,z=z,cw=cw,f=[[*pos[i],bb[i][2]-bb[i][0],bb[i][3]-bb[i][1],bb[i][0],bb[i][1]] for i in range(len(ims))])
print('sheets',len(A),tot//1024,'KB')
src=open('props21.py').read();P={};t2=0
cams={m[0]:None for m in re.findall(r"if k=='([\w-]+)'",src)}
def camof(k):
    if k=='w-key':return(0,.65,3.91,920,920)
    if k=='w-staff':return(0,.74,3.4,800,800)
    if k.startswith('w-'):return(0,.8,3.4,800,800)
    if k in('ws-niche','ws-empty'):return(0,1.95,4.8,960,960)
    if k in('r-rock','r-rock2'):return(0,.1,3.9375,900,620)
    if k[:2]=='i-':return(0,-.05,6.1111,1100,1100)
    b=src[src.index(f"if k=='{k}'"):];return eval(re.search(r"cam=(\([^)]*\))",b).group(1))
for f in sorted(glob.glob('r6/*.png')):
    k=os.path.basename(f)[:-4]
    if not re.match(r'(w|ws|r|i)-[a-z]+2?$',k):continue
    im=Image.open(f).convert('RGBA');x,z,sw,w,h=camof(k);s=w/sw;assert im.size==(w,h),(k,im.size)
    if k=='ws-floor':b=(0,0,w,h)
    else:b=im.getchannel('A').point(lambda v:255*(v>3)).getbbox()
    c=im.crop(b);c.save(f'{out}x-{k}.webp','WEBP',quality=86,method=5);t2+=os.path.getsize(f'{out}x-{k}.webp')
    P[k]=dict(w=c.width,h=c.height,s=round(s,2),x=round(w/2-x*s-b[0],1),y=round(h/2+z*s-b[1],1))
print('things',len(P),t2//1024,'KB')
open('v21/atlas.js','w').write('window.ATLAS='+json.dumps(A,separators=(',',':'))+';\nwindow.PROPS='+json.dumps(P,separators=(',',':'))+';\n')
