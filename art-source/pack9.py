src=open('pack3.py').read();exec(src[:src.index("sv(grade(")].replace('../mockup/img','../mockup/img'))
for w in('shard','coin','key','scissors','candle'):
    b=Image.new('RGBA',(3200,1800))
    for i in range(12):b.paste(Image.open(f'r5/{w}_atk_{i:02d}.png').convert('RGBA'),(i%4*800,i//4*600))
    sv(b,f's-{w}-atk',86)
    for k in('run','slash'):
        if E(O+f's-{w}-{k}.webp'):os.remove(O+f's-{w}-{k}.webp')
    if E(O+f'w-{w}.webp'):os.remove(O+f'w-{w}.webp')
for k in('top','bot','core','guard','grip','pom'):
    if E(O+f'k-{k}.webp'):os.remove(O+f'k-{k}.webp')
print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
