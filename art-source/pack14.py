src=open('pack3.py').read();exec(src[:src.index("sv(grade(")].replace('../mockup/img','../mockup/img'))
sv(lift(Image.open('r5/mouth_A.png'),.72,1.18),'mouth-a',86)
b=np.asarray(Image.open('r5/mouth_B.png').convert('RGBA')).astype(float)/255;L=b[...,:3].max(-1);sv(Image.fromarray((np.dstack([b[...,:3]**.85,b[...,3]*np.clip(L*3,0,1)])*255).astype('uint8'),'RGBA'),'mouth-b',72)
d=Image.open('r5/sit.png').convert('RGBA');sv(d.crop(d.getbbox()),'sit',92)
for f in('foot_moon','foot_ember','foot_spore'):
    if E(O+f+'.webp'):os.remove(O+f+'.webp')
print(sum(os.path.getsize(O+f) for f in os.listdir(O))//1024,'KB')
