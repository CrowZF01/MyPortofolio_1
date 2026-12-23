import random
src=open('pack3.py').read();exec(src[:src.index("sv(grade(")].replace('../mockup/img','../mockup/img'))
def sheet(w,k,c,n,name,W=640,Hh=480):
    r=(n+c-1)//c;b=Image.new('RGBA',(W*c,Hh*r))
    for i in range(n):b.paste(Image.open(f'r5/{w}_{k}_{i:02d}.png').convert('RGBA'),(i%c*W,i//c*Hh))
    sv(b,name,88)
sheet('ears','idle',4,16,'s-idle');sheet('ears','run',4,12,'s-run');sheet('ears','slash',5,10,'s-slash');sheet('ears','jump',4,8,'s-jump');sheet('ears','sky',4,12,'s-sky',800,600);sheet('ears','dive',4,16,'s-dive',800,600)
for w in('shard','coin','key','scissors','candle'):
    for k,c,n in(('run',4,12),('slash',5,10),('idle',4,8)):sheet(w,k,c,n,f's-{w}-{k}')
f=Image.open('r5/ears_idle_00.png').convert('RGBA');W,H=f.size;u=W/4.4;cx=(2.2-.35)*u;sv(f.crop((int(cx-.75*u),int((1.05+1.65-2.05)*u),int(cx+.75*u),int((1.05+1.65-.75)*u))).resize((180,156),Image.LANCZOS),'face',92)
dog=Image.open('r5/sit.png').convert('RGBA')
for v,tint in(('moon',(1,1,1)),('ember',(1,.88,.86)),('spore',(.9,1,.95))):
    if not E(f'r5/foot_{v}.png'):print('no',v);continue
    bg=lift(Image.open(f'r5/foot_{v}.png'),.78,1.15);a=np.asarray(dog).astype(float);a[...,:3]*=np.array(tint);d=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA');x,y=1315-450,496-551;im=bg.copy()
    sh=Image.new('RGBA',bg.size);ImageDraw.Draw(sh).ellipse((1315-135,478,1315+145,520),fill=(20,14,60,120));im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12)));l=Image.new('RGBA',bg.size);l.paste(d,(x,y));im.alpha_composite(l)
    m=Image.new('L',bg.size,0);q=ImageDraw.Draw(m);R=random.Random(3)
    for i in range(170):gx=1315+R.uniform(-150,150);h=R.uniform(14,38);t=R.uniform(-9,9);q.polygon([(gx-3,520),(gx+3,520),(gx+t,514-h)],fill=255)
    q.rectangle((1150,508,1480,520),fill=255);src2=bg.transform(bg.size,Image.AFFINE,(1,0,0,0,1,60));im.paste(src2,(0,0),m.filter(ImageFilter.GaussianBlur(.6)));sv(im,'foot_'+v,88);im.convert('RGB').save(f'r5/fp_{v}.png')
print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
