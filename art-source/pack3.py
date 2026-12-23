import re,os
src=open('pack2.py').read();exec(src[:src.index("sv(wrapblur")].replace("O='../mockup/img/'","O='../mockup/img/'"))
sv(grade(Image.open('r3/near.png'),'#1C1A60','#4A4CC4','#B9BEFF',.75,.8),'near',88)
for k in('top','bot','core','guard','grip','pom'):sv(lift(Image.open(f'r3/k_{k}.png'),.84,1.1),'k-'+k,88)
for w in('shard','coin','key','scissors','candle'):sv(lift(Image.open(f'r3/w_{w}.png'),.84,1.1),'w-'+w,86)
def sheet(w,k,c,n,name):
    fs=[f'r3/{w}_{k}_{i:02d}.png' for i in range(n)]
    if not all(map(E,fs)) or any(Image.open(f).width<600 for f in fs):return print('wait',w,k)
    r=(n+c-1)//c;b=Image.new('RGBA',(640*c,480*r))
    for i,f in enumerate(fs):b.paste(Image.open(f).convert('RGBA').resize((640,480),Image.LANCZOS),(i%c*640,i//c*480))
    sv(lift(b,.84,1.1),name,84)
sheet('ears','jump',4,8,'s-jump');sheet('ears','slash',5,10,'s-slash')
for w in('shard','coin','key','scissors','candle'):
    for k,c,n in(('run',4,12),('slash',5,10),('idle',4,8)):sheet(w,k,c,n,f's-{w}-{k}')
if E('r3/bough.png'):sv(lift(Image.open('r3/bough.png'),.72,1.2),'bough',88)
for f in('room','blade','hive','mural'):
    if E(O+f+'.webp'):os.remove(O+f+'.webp')
print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
