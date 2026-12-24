# Makes the light copies of every picture in public/img: l/ for a wide window and s/ for a phone, both AVIF.
# Run it after adding or changing a .webp there: python avif.py          (only what is new or newer)
#                                                python avif.py a-idle   (only these)
# A picture without copies still works, the site then takes the .webp itself.
import os,sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
IMG=os.environ.get('IMG','../public/img')+'/'
# how large the copy for a phone is, by the first letters of the name; the rest is 0.7
R6=os.environ.get('OUT','r6')
SMALL={'a-':.66,'x-':.6,'wd-':.6,'p-':.6,'d-':.6}
def frames(name):
    """The shiba straight from the renders in r6 (or OUT), when they are there: better than from the .webp."""
    import json
    at=json.load(open('../src/shiba/atlas.json')) if os.path.exists('../src/shiba/atlas.json') else json.load(open('../site/src/shiba/atlas.json'))
    F=at[name]['frames'];fs=[f'{R6}/{name}_{i:02d}.png' for i in range(len(F))]
    if not all(map(os.path.exists,fs)):return None
    S=Image.new('RGBA',(max(f[0]+f[2] for f in F)+2,max(f[1]+f[3] for f in F)+2))
    for p,f in zip(fs,F):S.paste(Image.open(p).convert('RGBA').crop((f[4],f[5],f[4]+f[2],f[5]+f[3])),(f[0],f[1]))
    size=Image.open(IMG+f'a-{name}.webp').size
    return S.crop((0,0,*size))
def make(name):
    src=IMG+name+'.webp';out=[IMG+d+name+'.avif' for d in('l/','s/')]
    if len(sys.argv)<2 and all(os.path.exists(o) and os.path.getmtime(o)>=os.path.getmtime(src) for o in out):return 0
    i=(frames(name[2:]) if name.startswith('a-') else None) or Image.open(src);i=i.convert('RGBA' if 'A' in i.mode else 'RGB')
    k=next((v for p,v in SMALL.items() if name.startswith(p)),.7)
    i.save(out[0],quality=52,speed=5);i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS).save(out[1],quality=52,speed=5)
    return 1
if __name__=='__main__':
    for d in('l','s'):os.makedirs(IMG+d,exist_ok=True)
    names=sys.argv[1:] or sorted(f[:-5] for f in os.listdir(IMG) if f.endswith('.webp'))
    with ProcessPoolExecutor() as x:print(sum(x.map(make,names)),'made')
    for d in('l','s'):print(d,sum(os.path.getsize(IMG+d+'/'+f) for f in os.listdir(IMG+d))>>10,'KB')
