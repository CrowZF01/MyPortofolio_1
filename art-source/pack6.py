src=open('pack3.py').read();exec(src[:src.index("sv(grade(")].replace('../mockup/img','../mockup/img'))
for k,n in(('sky',12),('dive',16)):
    b=Image.new('RGBA',(3200,600*((n+3)//4)))
    for i in range(n):b.paste(Image.open(f'r4/{k}_{i:02d}.png').convert('RGBA'),(i%4*800,i//4*600))
    sv(lift(b,.84,1.1),'s-'+k,86);print(k,os.path.getsize(O+'s-'+k+'.webp'))
if E(O+'s-fall.webp'):os.remove(O+'s-fall.webp')
