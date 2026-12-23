from PIL import Image,ImageFilter,ImageDraw
import numpy as np,os,glob,sys
O='../mockup/img/';E=os.path.exists
def grade(im,lo,mid,hi,mixv=.8,gam=.8,keep=None):
    a=np.asarray(im.convert('RGBA')).astype(float)/255;rgb=a[...,:3];L=(rgb@np.array([.3,.55,.15]))**gam
    lo,mid,hi=[np.array([int(c[i:i+2],16)/255 for i in(1,3,5)]) for c in(lo,mid,hi)]
    t=L[...,None];m=np.where(t<.5,lo+(mid-lo)*t*2,mid+(hi-mid)*(t-.5)*2);mx=rgb.max(-1);mn=rgb.min(-1);sat=(mx-mn)/(mx+1e-6);w=((rgb[...,0]>rgb[...,2]*1.12)&(sat>.18))[...,None]
    k=np.where(w,.12,mixv);out=rgb**gam*(1-k)+m*k;return Image.fromarray((np.dstack([np.clip(out,0,1),a[...,3]])*255).astype('uint8'),'RGBA')
def lift(im,g=.78,s=1.18):
    a=np.asarray(im.convert('RGBA')).astype(float)/255;r=a[...,:3]**g;m=r.mean(-1,keepdims=True);r=np.clip(m+(r-m)*s,0,1);return Image.fromarray((np.dstack([r,a[...,3]])*255).astype('uint8'),'RGBA')
def wrapblur(im,b):
    w=im.width;x=Image.new('RGBA',(w*3,im.height));[x.paste(im,(w*i,0)) for i in range(3)];return x.filter(ImageFilter.GaussianBlur(b)).crop((w,0,w*2,im.height))
def sv(im,n,q=86):im.save(O+n+'.webp',quality=q,method=5)
sv(wrapblur(grade(Image.open('r/far.png'),'#5A5CD0','#A5A2F5','#E4EDF9',.85,.8),1.4),'far');sv(grade(Image.open('r/mid.png'),'#2A2A8E','#6A70E4','#C9CCFF',.82,.8),'mid');sv(grade(Image.open('r/near.png'),'#1C1A60','#4A4CC4','#B9BEFF',.75,.8),'near',88)
if E('r2/far.png'):sv(lift(Image.open('r2/far.png'),.72,1.1).filter(ImageFilter.GaussianBlur(1.4)),'hfar')
if E('r2/tree.png'):sv(lift(Image.open('r2/tree.png'),.72,1.2),'tree',88)
if E('r2/ledge.png'):sv(lift(Image.open('r2/ledge.png'),.76,1.15),'ledge',88)
if E('r2/frame.png'):
    f=Image.open('r2/frame.png').convert('RGBA');a=np.asarray(f).copy();a[...,:3]=np.array([30,21,74]);f=Image.fromarray(a).filter(ImageFilter.GaussianBlur(f.width/330));sv(f,'frame',80)
if E('r2/pool.png'):
    p=lift(Image.open('r2/pool.png'),.7,1.15);h=p.height;w=p.width;sv(p.crop((0,round(h*0),w,h)),'pool',86)
if E('r2/hive.png'):sv(lift(Image.open('r2/hive.png'),.86,1.35).convert('RGB'),'hive',84)
for k,(c,n) in dict(idle=(4,16),run=(4,12),slash=(5,10),fall=(4,8)).items():
    fs=[f'r2/{k}_{i:02d}.png' for i in range(n)]
    if not all(map(E,fs)):continue
    r=(n+c-1)//c;b=Image.new('RGBA',(640*c,480*r))
    for i,f in enumerate(fs):b.paste(Image.open(f).convert('RGBA').resize((640,480),Image.LANCZOS),(i%c*640,i//c*480))
    sv(lift(b,.84,1.1),'s-'+k,86)
if E('r2/idle_00.png'):
    f=Image.open('r2/idle_00.png').convert('RGBA');W,H=f.size;u=W/4.4;cx=(2.2-.35)*u;f2=f.crop((int(cx-.75*u),int((1.05+1.65-2.05)*u),int(cx+.75*u),int((1.05+1.65-.75)*u)));sv(lift(f2,.84,1.1).resize((180,156),Image.LANCZOS),'face',90)
    m=Image.open('r2/fall_00.png').convert('RGBA') if E('r2/fall_00.png') else f;m=f.crop(f.getbbox());sv(m.resize((m.width*2,m.height*2),Image.LANCZOS),'mural',70)
for n in('room','foot_moon','foot_ember','foot_spore'):
    if E('go2.log') and ('OK '+n) in open('go2.log').read():sv(lift(Image.open(f'r/{n}.png'),.78,1.15),n,88)
print({f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O)) if not f.startswith(('d-','p-'))})
