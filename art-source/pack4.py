import json,glob
src=open('pack3.py').read();exec(src[:src.index("sv(grade(")].replace('../mockup/img','../mockup/img'))
fs=[f'r4/fall_{i:02d}.png' for i in range(8)];b=Image.new('RGBA',(840*4,630*2))
for i,f in enumerate(fs):b.paste(Image.open(f).convert('RGBA'),(i%4*840,i//4*630))
sv(lift(b,.84,1.1),'s-fall',86)
for i in range(10):
    f=f'r4/cave_{i}.png'
    if E(f):
        m=Image.open(f).convert('RGBA');print(i,m.size);sv(lift(m,.74,1.14),f'c-{i}',88)
info=json.load(open('r4/cave.json'));p='v4/app.js';t=open(p).read();import re;t=re.sub(r"const CV = .*?;\n","const CV = "+json.dumps({k:info[k] for k in('foot','hole','fire','unit','box','ring')})+";\n",t,1);open(p,'w').write(t)
if E(O+'frame.webp'):os.remove(O+'frame.webp')
