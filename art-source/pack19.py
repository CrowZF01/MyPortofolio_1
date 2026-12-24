# Puts the twelve frames of every second and third attack (atk2.py) on one sheet.
import sys,os
from PIL import Image
os.makedirs('v19/img',exist_ok=True)
for w in sys.argv[1:] or ('ears','shard','coin','key','scissors','candle'):
    for v in 'bc':
        b=Image.new('RGBA',(3520,1980));cut=[]
        for i in range(12):
            im=Image.open(f'r5/{w}_{v}_{i:02d}.png').convert('RGBA');x=im.getchannel('A').getbbox()
            if x[0]<=1 or x[1]<=1 or x[2]>=879 or x[3]>=659:cut.append((i,x))
            b.paste(im,(i%4*880,i//4*660))
        o=f'v19/img/s-{w}-{v}.webp';b.save(o,'WEBP',quality=84,method=4);print(w,v,os.path.getsize(o)//1024,'KB cut:',cut,flush=True)
