import bpy,math,random,sys
from mathutils import Vector,noise
C=bpy.context
A='/tmp/claude-0/s/253504225046/scratchpad/porto/a/'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4) for c in v)+(1,)
FOG=['#7FB0CC',0,0,0,1]   # colour, base, extra at bottom, z0, z1
def mat(n,col,rough=.7,metal=0,em=None,es=0,coat=0,sub=0,fog=None,bump=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];o=t.nodes['Material Output']
    b.inputs['Base Color'].default_value=lin(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Subsurface Weight'].default_value=sub
    if em:b.inputs['Emission Color'].default_value=lin(em);b.inputs['Emission Strength'].default_value=es
    if bump:
        tx=t.nodes.new('ShaderNodeTexNoise');tx.inputs['Scale'].default_value=bump;tx.inputs['Detail'].default_value=8
        bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.12
        tc=t.nodes.new('ShaderNodeTexCoord');t.links.new(tc.outputs['Object'],tx.inputs['Vector']);t.links.new(tx.outputs[0],bp.inputs['Height']);t.links.new(bp.outputs[0],b.inputs['Normal'])
    f=FOG if fog is None else fog
    if f[1] or f[2]:
        g=t.nodes.new('ShaderNodeNewGeometry');s=t.nodes.new('ShaderNodeSeparateXYZ');r=t.nodes.new('ShaderNodeMapRange')
        r.inputs[1].default_value=f[3];r.inputs[2].default_value=f[4];r.inputs[3].default_value=min(1,f[1]+f[2]);r.inputs[4].default_value=f[1]
        e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=lin(f[0]);x=t.nodes.new('ShaderNodeMixShader')
        L=t.links;L.new(g.outputs['Position'],s.inputs[0]);L.new(s.outputs['Z'],r.inputs[0]);L.new(r.outputs[0],x.inputs[0]);L.new(b.outputs[0],x.inputs[1]);L.new(e.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0])
    return m
def img(n,f,st):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear()
    o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(A+f)
    e.inputs[1].default_value=st;t.links.new(i.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],o.inputs[0]);return m
def link(o,m=None,par=None):
    sc.collection.objects.link(o)
    if m:o.data.materials.append(m)
    if par:o.parent=par
    return o
def smooth(o):
    for p in o.data.polygons:p.use_smooth=True
def bev(o,w,s=3):
    if w:
        d=o.modifiers.new('b','BEVEL');d.width=w;d.segments=s;d.limit_method='ANGLE';smooth(o);o.modifiers.new('n','WEIGHTED_NORMAL')
def box(x,y,z,sx,sy,sz,m,b=.03,rot=(0,0,0),par=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=rot);o=C.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);bev(o,b)
    if par:o.parent=par
    return o
def ball(x,y,z,sx,sy,sz,m,rot=(0,0,0),par=None,seg=40):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg*2//3,location=(x,y,z),rotation=rot);o=C.object;o.scale=(sx,sy,sz);o.data.materials.append(m);smooth(o)
    if par:o.parent=par
    return o
def cyl(x,y,z,r,h,m,rot=(0,0,0),b=.02,par=None,r2=None,v=48):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=v)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,location=(x,y,z),rotation=rot,vertices=v)
    o=C.object;o.data.materials.append(m);bev(o,b)
    if not b:smooth(o)
    if par:o.parent=par
    return o
def tor(x,y,z,R,r,m,rot=(0,0,0),par=None,seg=64):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=seg,minor_segments=16,location=(x,y,z),rotation=rot);o=C.object;o.data.materials.append(m);smooth(o)
    if par:o.parent=par
    return o
def empty(x,y,z,rz=0,s=1,par=None):
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.location=(x,y,z);e.rotation_euler=(0,0,rz);e.scale=(s,s,s)
    if par:e.parent=par
    return e
def tube(pts,r,m,par=None,taper=None,res=4):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=res;cu.use_fill_caps=True
    s=cu.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=1 if taper is None else taper(i/(len(pts)-1))
    s.use_smooth=True;return link(bpy.data.objects.new('t',cu),m,par)
def plate(loops,depth,m,x=0,y=0,z=0,bevel=.03,par=None):
    """2D loops (x,z), first is outer, others are holes; extruded along y"""
    cu=bpy.data.curves.new('p','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=depth/2;cu.bevel_depth=bevel;cu.bevel_resolution=2
    for l in loops:
        s=cu.splines.new('POLY');s.points.add(len(l)-1);s.use_cyclic_u=True
        for i,(a,b) in enumerate(l):s.points[i].co=(a,b,0,1)
    o=bpy.data.objects.new('p',cu);o.rotation_euler=(math.pi/2,0,0);o.location=(x,y,z);return link(o,m,par)
def lancet(w,h0,h1,x=0,n=18):
    """pointed arch outline: width w, springs at h0, tip at h1"""
    r=((h1-h0)**2+(w/2)**2)/w;a=math.asin(min(1,(h1-h0)/r));p=[(x-w/2,0)]
    p+=[(x-w/2+r-r*math.cos(a*i/n),h0+r*math.sin(a*i/n)) for i in range(n+1)]
    p+=[(x+w/2-r+r*math.cos(a*i/n),h0+r*math.sin(a*i/n)) for i in range(n-1,-1,-1)]
    return p+[(x+w/2,0)]
def circ(cx,cz,r,n=36):return [(cx+r*math.cos(2*math.pi*i/n),cz+r*math.sin(2*math.pi*i/n)) for i in range(n)]
def curl(x,y,z,s,flip,m,r=.05,turns=1.6,par=None):
    pts=[]
    for i in range(70):
        t=i/69;a=t*turns*2*math.pi;R=s*(1-t)**1.25
        pts.append((x+flip*(s-R*math.cos(a)),y,z+R*math.sin(a)))
    return tube(pts,r,m,par,taper=lambda t:1-.75*t)
def rock(x,y,z,sx,sy,sz,m,seed=0,amp=.35,sub=4,par=None,fr=1.3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=(x,y,z));o=C.object
    for v in o.data.vertices:
        p=v.co.copy();n=noise.fractal(p*fr+Vector((seed*7.3,seed,0)),.9,2.1,5);v.co=p*(1+amp*n)
    o.scale=(sx,sy,sz);o.data.materials.append(m)
    if par:o.parent=par
    return o
def spike(x,y,z,r,h,m,seed=0,down=True):
    bpy.ops.mesh.primitive_cone_add(vertices=22,radius1=r,radius2=.01,depth=h,location=(x,y,z-h/2 if down else z+h/2),rotation=(math.pi if down else 0,0,0));o=C.object
    s=o.modifiers.new('s','SUBSURF');s.subdivision_type='SIMPLE';s.levels=s.render_levels=4
    bpy.ops.object.modifier_apply(modifier='s')
    for v in o.data.vertices:
        p=v.co;n=noise.fractal(Vector((p.x*2+seed*3,p.y*2,p.z*.9+seed)),.9,2.1,4);k=1+.45*n;v.co=(p.x*k+.12*math.sin(p.z*1.4+seed),p.y*k,p.z)
    o.data.materials.append(m);return o
def chain(x,y,z1,z0,m,r=.07):
    n=int((z1-z0)/(r*2.6))
    for i in range(n):tor(x,y,z1-i*r*2.6,r,r*.3,m,rot=(math.pi/2,0,math.pi/2*(i%2)),seg=14).scale=(1,1.45,1)
def lantern(x,y,z,s,m,glow,par=None):
    e=empty(x,y,z,0,s,par)
    cyl(0,0,.62,.34,.26,m,r2=.05,par=e);cyl(0,0,-.42,.26,.1,m,par=e);cyl(0,0,.46,.36,.06,m,par=e);ball(0,0,.02,.27,.27,.38,glow,par=e)
    for i in range(6):
        a=i*math.pi/3;tube([(.3*math.cos(a)*k,.3*math.sin(a)*k,h) for h,k in((-.4,.8),(-.2,1.03),(.02,1.12),(.25,1.05),(.46,.9))],.025,m,e)
    tor(0,0,.86,.1,.025,m,rot=(math.pi/2,0,0),par=e);return e
def area(loc,tgt,size,pw,col,gl=True):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=pw;l.color=lin(col)[:3];o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_glossy=gl;return o
def point(loc,pw,col,r=.2,par=None):
    l=bpy.data.lights.new('p','POINT');l.energy=pw;l.color=lin(col)[:3];l.shadow_soft_size=r;o=bpy.data.objects.new('p',l);sc.collection.objects.link(o);o.location=loc
    if par:o.parent=par
    return o
def world(col,s):
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=lin(col);b.inputs[1].default_value=s
def ortho(cx,cz,scale):
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=scale;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=(cx,-60,cz);o.rotation_euler=(math.pi/2,0,0);c.clip_end=300;sc.camera=o;return o
def persp(loc,tgt,lens):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.camera=o;return o
def render(out,w,h,s=24,alpha=True,view='AgX',exp=0):
    r=sc.render;r.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=s;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;r.film_transparent=alpha
    r.resolution_x=w;r.resolution_y=h;r.filepath=out;r.image_settings.file_format='PNG';r.image_settings.color_mode='RGBA' if alpha else 'RGB';sc.view_settings.view_transform=view;sc.view_settings.exposure=exp
    bpy.ops.render.render(write_still=True)
def blade(m,edge,rune,grip,rib,par=None,s=1):
    """original blade pointing +x: leaf shaped, guard with two dog ears, ring pommel"""
    e=empty(0,0,0,0,s,par)
    prof=[(0,.16),(.5,.2),(1.4,.27),(2.4,.3),(3.3,.24),(4.1,.13),(4.75,0)]
    vs=[];fs=[]
    for x,w in prof:
        t=.085*(1-x/6);vs+=[(x,0,w),(x,-t,0),(x,0,-w),(x,t,0)]
    for i in range(len(prof)-1):
        for k in range(4):a=i*4+k;b=i*4+(k+1)%4;fs.append((a,b,b+4,a+4))
    me=bpy.data.meshes.new('bl');me.from_pydata(vs,[],fs);me.update();link(bpy.data.objects.new('bl',me),m,e)
    for sy in(-1,1):tube([(x,sy*(.093*(1-x/6)),0) for x in(.35,1.2,2.2,3.2,3.7)],.022,rune,e,taper=lambda t:1-.7*t)
    for sy in(-1,1):
        for x in(.9,1.6,2.3):
            tube([(x-.12,sy*.088*(1-x/6),.1),(x,sy*.09*(1-x/6),0),(x-.12,sy*.088*(1-x/6),-.1)],.014,rune,e)
    # guard : a small dog mask seen from above, ears swept toward the tip
    for sz in(-1,1):plate([[(-.1,0),(-.16,sz*.34),(.02,sz*.62),(.42,sz*.8),(.2,sz*.42),(.16,0)]],.13,edge,bevel=.035,par=e)
    ball(.02,0,0,.2,.15,.2,edge,par=e);ball(.05,-.13,0,.07,.05,.07,rune,par=e);ball(.05,.13,0,.07,.05,.07,rune,par=e)
    cyl(-.62,0,0,.075,1.05,grip,rot=(0,math.pi/2,0),par=e)
    for i in range(9):tor(-.2-.1*i,0,0,.082,.022,rib,rot=(0,math.pi/2+.35,0),par=e,seg=20)
    tor(-1.3,0,0,.15,.045,edge,rot=(math.pi/2,0,0),par=e);return e
def shiba(par,cloak=None,scarf=None,sit=False,lanternm=None):
    ct=mat('ct','#F39A45',.75,sub=.05,fog=[0,0,0]);cr=mat('cr','#FFF3E0',.75,sub=.05,fog=[0,0,0]);ink=mat('ink','#1A0F12',.18,coat=1,fog=[0,0,0]);er=mat('er','#FFB7A0',.8,fog=[0,0,0]);bl=mat('bl','#FF9A9A',.8,fog=[0,0,0]);wh=mat('wh','#FFFFFF',.4,em='#FFFFFF',es=1,fog=[0,0,0])
    D=par;H=1.2
    if cloak:
        n=64;prof=[(.20,.92),(.30,.84),(.40,.62),(.50,.36),(.58,.12),(.61,.03)];vs=[];fs=[]
        for j,(r,z) in enumerate(prof):
            for i in range(n):
                a=2*math.pi*i/n;f=1+.09*math.sin(a*9)*(j/5)**1.2+.05*math.sin(a*5+1)*(j/5)
                zz=z-(.09*abs(math.sin(a*6.5+.4)) if j==5 else 0);vs.append((r*f*math.cos(a),r*f*math.sin(a),zz))
        for j in range(5):
            for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
        me=bpy.data.meshes.new('ck');me.from_pydata(vs,[],fs);me.update();o=link(bpy.data.objects.new('ck',me),cloak,D);smooth(o);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.03;q=o.modifiers.new('q','SUBSURF');q.levels=q.render_levels=1
        for s in(-1,1):ball(s*.17,-.5,.06,.12,.17,.085,cr,par=D)
        if scarf:
            tor(0,-.02,.88,.29,.085,scarf,par=D);tor(0,-.03,.79,.33,.07,scarf,par=D)
            tube([(.2+1.15*u/24,.18+.24*math.sin(u/24*1.6),.86-.05*u/24+.06*math.sin(u/24*9)) for u in range(25)],.078,scarf,D,taper=lambda t:.75+.45*t)
    else:
        ball(0,.05,.5,.42,.40,.52,ct,par=D);ball(0,-.17,.55,.29,.25,.40,cr,par=D)
        for s in(-1,1):
            ball(s*.33,.0,.24,.21,.30,.24,ct,par=D);ball(s*.36,-.27,.08,.12,.17,.085,cr,par=D);ball(s*.155,-.33,.30,.105,.105,.30,ct,par=D);ball(s*.155,-.38,.08,.115,.15,.085,cr,par=D)
        if scarf:tor(0,-.04,.86,.315,.075,scarf,par=D)
    for s in(-1,1):
        cyl(s*.33,-.02,1.68,.2,.44,ct,rot=(math.radians(8),s*math.radians(17),0),b=.05,r2=.03,par=D);cyl(s*.325,-.095,1.65,.125,.3,er,rot=(math.radians(8),s*math.radians(17),0),b=.03,r2=.02,par=D)
        ball(s*.25,-.27,1.03,.235,.2,.2,cr,par=D);ball(s*.185,-.415,1.215,.055,.035,.074,ink,par=D);ball(s*.185-.018,-.449,1.245,.017,.01,.02,wh,par=D)
        ball(s*.18,-.385,1.385,.058,.03,.036,cr,rot=(0,s*.3,0),par=D);ball(s*.335,-.38,1.07,.062,.03,.04,bl,par=D);tor(s*.045,-.507,1.045,.045,.0105,ink,rot=(math.pi/2,0,0),par=D)
    ball(0,-.02,1.2,.49,.43,.41,ct,par=D);ball(0,-.38,1.05,.165,.15,.12,cr,par=D);ball(0,-.52,1.105,.056,.035,.04,ink,par=D)
    tor(.42,.42,.55,.17,.125,ct,rot=(math.pi/2,0,.7),par=D)
def fern(x,y,z,h,lean,m,seed=0,n=11):
    R=random.Random(seed);pts=[(x+lean*(i/12)**2,y,z+h*(i/12)*(1-.25*(i/12))) for i in range(13)];tube(pts,.035,m,taper=lambda t:1-.8*t,res=2)
    vs=[];fs=[]
    for i in range(2,13):
        p=pts[i];L=h*.36*math.sin(math.pi*min(1,(i-.5)/12.5))+.05
        for s in(-1,1):
            k=len(vs);dx=s*L;dz=L*.42;vs+=[p,(p[0]+dx*.45,p[1]-.05,p[2]+dz*.25+.1*L),(p[0]+dx,p[1],p[2]+dz*.55-.25*L),(p[0]+dx*.45,p[1]+.05,p[2]+dz*.25-.13*L)];fs.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('f');me.from_pydata(vs,[],fs);me.update();link(bpy.data.objects.new('f',me),m)
