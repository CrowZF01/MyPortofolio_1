src=open('pack3.py').read();exec(src[:src.index("sv(grade(")].replace('../mockup/img','../mockup/img'))
for k,n,o in(('sit',16,'s-camp-sit'),('cast',16,'s-camp-cast'),('gust',16,'s-camp-gust'),('joy',12,'s-camp-joy'),('wave',12,'s-camp-wave')):
    b=Image.new('RGBA',(3200,600*(n//4)))
    for i in range(n):b.paste(Image.open(f'r5/ears_{k}_{i:02d}.png').convert('RGBA'),(i%4*800,i//4*600))
    sv(b,o,87)
sv(Image.open('r5/ears_log_00.png').convert('RGBA'),'log',90)
if E(O+'sit.webp'):os.remove(O+'sit.webp')
