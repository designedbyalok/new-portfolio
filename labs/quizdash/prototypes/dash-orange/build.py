"""Blender model, groom, posing controls and Cycles portrait for the orange Dash."""
import bpy, os, sys, math, json
import numpy as np
from math import sin, cos, pi, sqrt
from mathutils import Vector
from pathlib import Path

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
sys.path.insert(0,str(ROOT))
from body import fit,key_body
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
sc = bpy.context.scene
sc.render.fps = 30
rig = bpy.data.collections.new('Dash | pose controls')
sc.collection.children.link(rig)
# All measurements in the game's coordinates, Y up, +Z toward the player.
def xyz(p): return (p[0], -p[2], p[1])
def rgb(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def paint(name,h,rough=.65,silk=0,emit=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value=m.diffuse_color=rgb(h)
    b['Roughness'].default_value=rough
    b['Sheen Weight'].default_value=silk
    b['Emission Color'].default_value=rgb(h)
    b['Emission Strength'].default_value=emit
    return m
orange=paint('Mandarin','ff6806',.79,.10)

gold=paint('Saffron','ffcf09',.46,.12,.146)

rust=paint('Cinnamon','8a270a',.85,.08)

cream=paint('Porcelain','fff2db',.24)
iris=paint('Chestnut','5e1d18',.29)
pupil=paint('Black cherry','220b1a',.18)
shine=paint('Catchlight','fffdf5',.15,0,1.8)
mouth=paint('Mouth','3d040c',.97)
tongue=paint('Strawberry','ff5061',.55)
for m in (mouth,pupil,iris,orange,rust,gold):
    m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.1 if m!=gold else .26

zero=(0,0,0)
controls={}
def attach(name,data,parent,pos):
    o=bpy.data.objects.new(name,data)
    rig.objects.link(o)
    o.parent=parent
    o.location=xyz(pos)
    o.rotation_mode='ZXY'
    return o
def ctrl(name,parent=None,pos=zero):
    o=attach(name,None,parent,pos)
    o.empty_display_type='CIRCLE'
    o.empty_display_size=.11
    controls[name]=o
    return o

def mesh(name,parent,mat,verts,faces,at=zero):
    me=bpy.data.meshes.new(name)
    me.from_pydata([xyz(v) for v in verts],[],faces)
    me.update()
    me.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
    me.materials.append(mat)
    return attach(name,me,parent,at)

def grid(name,parent,mat,fn,n=36,m=20,rev=False):
    v=[fn(i/n,j/m) for j in range(m+1) for i in range(n+1)]
    f=[(k,k+1,k+n+2,k+n+1) for j in range(m) for i in range(n) for k in [j*(n+1)+i]]
    return mesh(name,parent,mat,v,[a[::-1] for a in f] if rev else f)

def egg(name,parent,mat,center,r,n=32,m=18):
    def pt(u,v):
        a=u*2*pi
        b=(v-.5)*pi
        return (center[0]+r[0]*sin(a)*cos(b),center[1]+r[1]*sin(b),center[2]+r[2]*cos(a)*cos(b))
    return grid(name,parent,mat,pt,n,m)

# Bezier spines carry elliptical sections. Each vane has a soft root and its own tip.
def curl(name,parent,mat,points,width,depth,skew=0,axis=(0,0,1),n=20,m=26):
    a,b,c,d=map(Vector,points)
    def pt(u,t):
        s=1-t
        p=a*s**3+3*b*s*s*t+3*c*s*t*t+d*t**3
        ray=((b-a)*s*s+2*(c-b)*s*t+(d-c)*t*t).normalized()
        across=Vector(axis).cross(ray).normalized()
        top=ray.cross(across)
        w=sin(pi*t)**.56*(1+skew*(.5-t))
        return p+across*(width*w*cos(2*pi*u))+top*(depth*w*sin(2*pi*u))
    return grid(name,parent,mat,pt,n,m)

body=ctrl('DashFace')
coat=[]
def down(obj,n,kind): coat.append((obj,n,kind))
def fluff(u,v):
    a=u*2*pi
    b=(v-.5)*pi
    x=sin(a)*cos(b)*(1-.045*sin(b))
    y=.945*sin(b)
    z=.90*cos(a)*cos(b)
    if z>0:
        socket=math.exp(-(((abs(x)-.305)/.254)**2+((y-.095)/.24)**2)*1.22)
        cheek=math.exp(-(((abs(x)-.394)/.24)**2+((y+.174)/.141)**2))
        z+=.06*cheek-.068*socket
    return (x,y,z)
down(grid('Plumage',body,orange,fluff,96,60),23500,'body')

# One continuous lightning silhouette. Horizontal sections cut the negative
# space between the two arms, then wrap around the slope of the forehead.
tuft=ctrl('Crown',body,(-.054,.342,.872))
lock=ctrl('Forelock',tuft)
sections=np.array([
  # height, left contour, right contour, depth
  [.342,-.054,-.054,0], [.37,-.066,-.016,.035],
  [.49,-.052,.132,.083], [.62,-.007,.316,.113],
  [.69,.036,.435,.137], [.71,.026,.477,.145],
  [.703,-.289,.504,.156], [.716,-.366,.53,.157],
  [.753,-.372,.564,.165], [.816,-.338,.58,.17],
  [.837,-.32,.554,.176], [.849,-.307,.302,.174],
  [.871,-.289,.29,.176], [.903,-.259,.353,.179],
  [1.001,-.128,.535,.161], [1.103,.063,.701,.132],
  [1.188,.326,.835,.093], [1.227,.572,.878,.062],
  [1.241,.785,.889,.027], [1.247,.871,.871,0]])
def section(t):
    a=min(t*(len(sections)-1),len(sections)-1.00001)
    i=int(a)
    f=a-i
    q,r=sections[i:i+2]
    left=sections[max(0,i-1)]
    right=sections[min(i+2,len(sections)-1)]
    return q+(r-q)*(3-2*f)*f*f+.31*f*(1-f)*((r-left)*(1-f)-(right-q)*f)
def bolt(u,v):
    a=2*pi*u
    y,l,r,h=section(v)
    x=l+(r-l)*(.5+.5*sin(a))
    z=.905-.54*(y-.342)-.301*(y-.342)**2-.21*x*x
    return (x+.054,y-.342,z+h*cos(a)-.872)
down(grid('Lightning',lock,gold,bolt,64,96),12000,'crest')
for side,s in [('L',1),('R',-1)]:
    eye=ctrl('Eye'+side,body,(s*.302,.073,.765))
    r=.245
    egg('White'+side,eye,cream,zero,(r,r,r),48,32)
    look=ctrl('Look'+side,eye)
    def disc(name,material,radius,angle,center):
        def pt(u,v):
            a=2*pi*u
            b=angle*v
            q=Vector((sin(a)*sin(b),cos(a)*sin(b),cos(b)))*radius
            return Vector((0,0,1)).rotation_difference(Vector(center).normalized())@q
        return grid(name+side,look,material,pt,40,10)
    disc('Iris',iris,r+.001,.596,(0,0,1))
    disc('Pupil',pupil,r+.002,.539,(0,.038,1))
    disc('Light',shine,r+.004,.119,(.195,.246,1))
    disc('Glint',shine,r+.004,.048,(-.368,-.117,1))
    for high in [True,False]:
        lid=ctrl(('Upper' if high else 'Lower')+side,eye)
        rad=r+(.009 if high else .006)
        def shell(u,v):
            a=pi*(u-.5)
            b=pi*v
            return (rad*sin(a),rad*cos(a)*sin(b)*(1 if high else -1),rad*cos(a)*cos(b))
        grid('Lid'+lid.name,lid,orange,shell,36,18,not high)
        if high:
            def rim(u,v):
                a=pi*(u-.5)
                return ((rad+.001)*sin(a),.014*v*cos(a),(rad+.001)*cos(a))
            grid('Lash'+side,lid,rust,rim,32,2)
    brow=ctrl('Brow'+side,body,(s*.303,.425,.775))
    down(curl('Arch'+side,brow,rust,[(-s*.216,-.03,.081),(-s*.116,.018,.064),(s*.093,.157,-.045),(s*.26,-.075,-.105)],.051,.052,1.12),620,'brow')

# Smooth mouth patches share their moving edge. The tongue sits just inside the smile.
shapes={}
def lip(u,v,opened,smile,roundness,pink):
    x=2*u-1
    if pink: x*=.687
    arc=max(0,1-x*x)
    w=.184-.082*roundness
    top=-.226+smile*(x*x*.052-.01)+roundness*.051
    depth=.021*sqrt(arc)+opened*.245*arc**.80
    y=top-depth*(1-v)
    if pink: y=top-depth+opened*(.122-.133*x*x)*sqrt(max(0,1-(x/.687)**4))*v*(1-.09*math.exp(-(x/.13)**2))
    z=.90*sqrt(max(0,1-(w*x)**2-(y/.945)**2))+.022+.011*arc
    if pink:z+=.005+.012*sin(pi*v)*arc
    return (w*x,y,z)
for name,material,pink in [('Smile',mouth,False),('Tongue',tongue,True)]:
    def lips(*args):return [lip(i/44,j/10,*args,pink) for j in range(11) for i in range(45)]
    o=grid(name,body,material,lambda u,v:lip(u,v,0,0,0,pink),44,10)
    o.shape_key_add(name='Basis')
    shapes[name]={}
    for k,args in [('Open',(1,0,0)),('Curve',(0,1,0)),('Round',(0,0,1))]:
        key=o.shape_key_add(name=k)
        key.slider_min=-1 if k=='Curve' else 0
        for point,p in zip(key.data,lips(*args)): point.co=xyz(p)
        shapes[name][k]=key

# Two curved shells, soft cutting edges and a recessed interior. Both hinges
# share an axis just under the cheeks, so the tip travels in an arc.
bill=ctrl('Bill',body,(0,-.245,.81))
top=ctrl('Maxilla',bill)
bottom=ctrl('Mandible',bill)
apricot=paint('Golden keratin','ffb11b',.36)
nectar=paint('Lower bill','ff870b',.43)
inside=paint('Palate','521313',.83)
nostril=paint('Nares','ad4d0a',.64)
def sculpt(name,parent,mat,fn,n=44,m=24,rev=False,keys=('Curve','Round')):
    obj=grid(name,parent,mat,lambda u,v:fn(u,v,0,0),n,m,rev)
    obj.shape_key_add(name='Basis')
    shapes[name]={}
    for k in keys:
        key=obj.shape_key_add(name=k)
        if k=='Curve':key.slider_min=-1
        for i,q in enumerate(key.data):
            q.co=xyz(fn((i%(n+1))/n,(i//(n+1))/m,int(k=='Curve'),int(k=='Round')))
        shapes[name][k]=key
    return obj
def billpt(t,a,smile,small,high,flat=False):
    # Rounded wedge tapering to a small hook.
    x=(.207-.046*small)*cos(a)*sqrt(max(0,1-t**1.65))*(1-.195*t)
    y=.006-.017*t**3+smile*(.059*(1-t)**2*cos(a)**2-.018*t*t)
    h=(.143 if high else -.122)*sqrt(max(0,1-t**2))*(1-.32*t)
    y+= (.009 if high else -.009)*(1-.35*t)
    if not flat:y+=h*sin(a)
    z=t*(.363 if high else .345)
    return (x,y,z)
for high,parent,mat in [(True,top,apricot),(False,bottom,nectar)]:
    side='Upper' if high else 'Lower'
    sculpt('Bill'+side,parent,mat,lambda u,v,c,r:billpt(v,pi*u,c,r,high),rev=not high)
    # Inset the dark palate so the bill retains a golden edge even when wide open.
    sculpt('Edge'+side,parent,mat,lambda u,v,c,r:billpt(v,pi*u,c,r,high,True),rev=high)
    def palate(u,v,c,r):
        x,y,z=billpt(v*(.98 if high else .86),pi*u,c,r,high,True)
        return (x*(.97 if high else .895),y+(-.001 if high else .001),z)
    sculpt('Inner'+side,parent,inside,palate,rev=high)
    for k in (-1,1):
        def edge(u,v,c,r):
            x,y,z=billpt(v,0 if k==1 else pi,c,r,high)
            radius=(.0065 if high else .005)*sin(pi*v)**.25
            return x+radius*cos(2*pi*u),y+radius*sin(2*pi*u),z
        sculpt('Rim'+side+('L' if k==1 else 'R'),parent,mat,edge,9,30)

for k in (-1,1):
    o=egg('Nostril'+str(k),top,nostril,(k*.074,.134,.094),(.013,.006,.022),20,10)
egg('BillTongue',bottom,tongue,(0,.017,.178),(.107,.034,.106))
# Inner folds at the hinge close the gap against the face in profile.
def lining(u,v,opening,curve=0,rounding=0):
    a=u*pi
    t=.27+.16*sin(a)
    x,y,z=billpt(t,a,curve,rounding,True,True)
    theta=(-.12+.625*v)*opening
    return ((.964-.09*sin(pi*v))*x,y+(.002-.021*v)-z*sin(theta),z*cos(theta))
web=grid('Gape',bill,inside,lambda u,v:lining(u,v,0),40,14)
web.shape_key_add(name='Basis')
shapes['Gape']={}
for k,args in [('Open',(1,0,0)),('Curve',(0,1,0)),('Round',(0,0,1))]:
    key=web.shape_key_add(name=k)
    if k=='Curve': key.slider_min=-1
    for i,q in enumerate(key.data):q.co=xyz(lining(i%41/40,(i//41)/14,*args))
    shapes['Gape'][k]=key

# Export at rest. Both clients pose the same hierarchy using motion.js.
bpy.ops.export_scene.gltf(filepath=str(ROOT/'face.glb'),export_format='GLB',export_animations=False,export_yup=True,export_morph_normal=False)

# Comb the down in local space and share the root, normal and sweep with the game.
rng=np.random.default_rng(528)
def unit(v):return v/np.maximum(1e-9,np.linalg.norm(v,axis=-1,keepdims=True))
def smooth(x):
    t=np.clip(x,0,1)
    return t*t*(3-2*t)
def sample(obj,count,kind):
    me=obj.data
    me.calc_loop_triangles()
    tri=np.array([tuple(t.vertices) for t in me.loop_triangles])
    area=np.array([t.area for t in me.loop_triangles])
    ids=tri[rng.choice(len(tri),size=count,p=area/area.sum())]
    w=rng.exponential(size=(count,3,1))
    w/=w.sum(1,keepdims=True)
    def read(attr):
        a=np.array([tuple(getattr(v,attr)) for v in me.vertices])
        return (a[ids]*w).sum(1)[:,[0,2,1]]*[1,1,-1]
    p=read('co')
    n=unit(read('normal'))
    x,y,z=p.T
    if kind=='body':
        # Keep short velvet around the eye sockets and the entire mouth envelope.
        eye=np.hypot(abs(x)-.302,y-.073)
        lip=(np.hypot(x/.22,(y+.32)/.181)-.98)*.191
        face=np.where(z>0,np.minimum(smooth((eye-.176)/.16),smooth(lip/.095)),1.)
        flow=np.stack([1.4*x+.125*np.sin(9*y),1.45*y-.24-.76*smooth(-y/.45),-.2+0*x],1)
        length=(.124+.052*np.abs(x)+.021*np.sin(22*x+9*y))*face+.003
        length+=.031*(1.-face)*smooth((eye-.205)/.055)
        keep=(face>.01)|(length>.008)
    else:
        flow=np.tile({'wing':(.15,-1,.13),'brow':(1 if obj.name.endswith('L') else -1,.02,-.33),'crest':(1,.53,-.58)}[kind],(count,1))
        length={'wing':.068,'brow':.034,'crest':.054}[kind]
        keep=np.ones(count,dtype=bool)
    comb=.47 if kind=='crest' else 1.0
    flow+=comb*(.19*np.sin(19*p[:,[1,2,0]]+8*p)+rng.normal(0,.126,p.shape))
    tangent=unit(flow-(flow*n).sum(1,keepdims=True)*n)
    loft={'body':.49,'brow':.31,'crest':.21,'wing':.42}[kind]
    d=unit(tangent+n*(loft+rng.normal(0,.1,(count,1))))*(length*rng.uniform(.61,1.21,count))[:,None]
    return p[keep],n[keep],d[keep]

def plume(obj,p,n,d,kind):
    # Clusters of fine tapered fibres. Custom normals keep the undercoat soft.
    num=len(p)
    t=unit(np.cross(d,n))
    w={'body':.00245,'brow':.00168,'crest':.0022,'wing':.00245}[kind]
    a=rng.uniform(-0.86,.86,(num,1))
    side=(t*np.cos(a)+n*np.sin(a))*w
    lift=n*np.linalg.norm(d,axis=1,keepdims=True)*.14
    root=p-n*.002
    mid=p+.49*d+lift
    verts=np.stack([root-side,root+side,mid-side*.75,mid+side*.75,p+d],1).reshape(-1,3)
    face=(np.arange(num)[:,None,None]*5+np.array([[0,1,2],[2,1,3],[2,3,4]])).reshape(-1,3)
    data=bpy.data.meshes.new(obj.name+' silk')
    data.vertices.add(len(verts))
    data.vertices.foreach_set('co',np.ascontiguousarray(verts[:,[0,2,1]]*[1,-1,1],np.float32).ravel())
    data.loops.add(face.size)
    data.loops.foreach_set('vertex_index',face.astype(np.int32).ravel())
    data.polygons.add(len(face))
    data.polygons.foreach_set('loop_start',np.arange(len(face),dtype=np.int32)*3)
    data.polygons.foreach_set('use_smooth',np.ones(len(face),dtype=bool))
    data.update(calc_edges=True)
    normals=unit(n+.29*unit(d)+rng.normal(0,.125,p.shape))
    data.normals_split_custom_set_from_vertices(np.repeat(normals[:,[0,2,1]]*[1,-1,1],5,axis=0))
    mat=obj.data.materials[0]
    silk=mat.copy()
    silk.name='Strands '+obj.name
    tint=data.color_attributes.new(name='Honey',type='FLOAT_COLOR',domain='POINT')
    bright=rng.uniform(.62,1.16,(num,1))*np.array([.42,.42,.86,.86,1.14])[None,:]
    if kind=='crest': bright*=1.07
    cols=np.tile(np.array(mat.diffuse_color),(num*5,1))
    cols[:,:3]*=bright.reshape(-1,1)
    tint.data.foreach_set('color',cols.astype(np.float32).ravel())
    tree=silk.node_tree
    color=tree.nodes.new('ShaderNodeVertexColor')
    color.layer_name='Honey'
    tree.links.new(color.outputs[0],tree.nodes['Principled BSDF'].inputs['Base Color'])
    data.materials.append(silk)
    hair=attach('Down '+obj.name,data,obj,zero)
    hair.visible_shadow=False
    hair.hide_select=True

fiber=bytearray()
for obj,count,kind in coat:
    p,n,d=sample(obj,count,kind)
    # 12 bytes per guide. Object boundaries keep individual controls articulable.
    fiber.extend(obj.name.encode().ljust(16,b'\0'))
    fiber.extend(len(p).to_bytes(4,'little'))
    coords=np.round(p*20000).astype('<i2').view('u1')
    vec=np.round(np.hstack([n*127,d*480])).clip(-127,127).astype('i1').view('u1')
    fiber.extend(np.hstack([coords,vec]).tobytes())
    if 'bare' not in sys.argv:
        copies=2 if 'quick' in sys.argv else 5
        P,N,D=[np.repeat(a,copies,axis=0) for a in (p,n,d)]
        scatter=rng.normal(0,.006 if kind!='brow' else .0025,P.shape)
        P+=scatter-N*(scatter*N).sum(1,keepdims=True)
        D+=rng.normal(0,.086,D.shape)*np.linalg.norm(D,axis=1,keepdims=True)
        plume(obj,P,N,D,kind)
Path('down.bin').write_bytes(fiber)

def place(pose,key=False):
    for name,values in pose.items():
        if name=='face':
            for keys in shapes.values():
                for channel,k in keys.items():
                    k.value=values[('Open','Curve','Round').index(channel)]
                    if key:k.keyframe_insert(data_path='value')
            continue
        o=controls[name]
        rot,pos,scale=(values+[None,None])[:3]
        if rot is not None:o.rotation_euler=xyz(rot)
        if pos is not None:o.location=xyz(pos)
        if scale is not None:o.scale=(scale[0],scale[2],scale[1])
        if key:
            for path,val in [('rotation_euler',rot),('location',pos),('scale',scale)]:
                if val is not None:o.keyframe_insert(data_path=path)
for name in ['Smile','Tongue']:
    bpy.data.objects[name].hide_render=True
    bpy.data.objects[name].hide_set(True)
clip=json.loads(Path(sys.argv[sys.argv.index('bake')+1]).read_text())
arm,pin=fit(ROOT,clip,mesh,paint,orange,gold,cream)
body.location=xyz((0,2.656,0))
body.scale=(.756,.693,.755)
pin(body,'head')
sc.frame_end=len(clip['frames'])
for frame,values in enumerate(clip['frames'],1):
    sc.frame_current=frame
    place(values['pose'],True)
    key_body(arm,values['bones'])
for frame,name in clip['markers']: sc.timeline_markers.new(name,frame=frame)
sc.frame_set(1)
studio=bpy.data.collections.new('Sunrise | lights and set')
sc.collection.children.link(studio)
def aim(o,at):o.rotation_euler=(Vector(xyz(at))-o.location).to_track_quat('-Z','Y').to_euler()
def stage(name,data,pos):
    o=bpy.data.objects.new(name,data)
    studio.objects.link(o)
    o.location=xyz(pos)
    return o
for name,loc,w,size,color in [
    ('Softbox',(-3.4,5,4.8),275,3.6,'ffecd0'),
    ('Peach fill',(3,2.4,4),113,3.7,'ffdbc7'),
    ('Lemon edge',(-2.1,3,-1.75),320,1.8,'fff189'),
    ('Coral edge',(3,1.2,-2.4),201,2.4,'ff778c')]:
    l=bpy.data.lights.new(name,'AREA')
    l.energy=w
    if 'edge' in name:l.spread=1.48
    l.shape='DISK'
    l.size=size
    l.color=rgb(color)[:3]
    aim(stage(name,l,loc),(0,1.25,0))
sc.world=bpy.data.worlds.new('Warm bounce')
sc.world.use_nodes=True
bg=sc.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(1,.755,.635,1)
bg.inputs[1].default_value=.44
floor=paint('Eggshell','ffc16d',.88)
# Seamless studio sweep
pts=[(10,0),(-2,0)]+[(-2-3*sin(i*pi/44),3-3*cos(i*pi/44)) for i in range(1,23)]+[(-5,20)]
cyc=mesh('Cyclorama',None,floor,[(x,y,z) for z,y in pts for x in (-25,25)],[(j,j+1,j+3,j+2) for j in range(0,len(pts)*2-2,2)])
rig.objects.unlink(cyc)
studio.objects.link(cyc)
cam=stage('Portrait',bpy.data.cameras.new('Portrait'),(-1.45,2.89,10.9))
aim(cam,(0,2.17,0))
cam.data.lens=77
sc.camera=cam
sc.render.engine='CYCLES'
sc.cycles.samples=9 if 'quick' in sys.argv else 24
sc.cycles.max_bounces=3
sc.cycles.use_denoising=True
sc.view_settings.view_transform='Standard'
sc.render.resolution_y=740 if 'quick' in sys.argv else 1500
sc.render.resolution_x=620 if 'quick' in sys.argv else 1240
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.render.filepath='//Dash.png'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.overlay.show_overlays=False
        space.region_3d.view_perspective='CAMERA'
        space.shading.color_type='MATERIAL'
        space.shading.light='STUDIO'
if 'save' in sys.argv:bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Dash.blend'),compress=True)
if 'render' in sys.argv:
    sc.render.filepath=str(ROOT/('study.png' if 'quick' in sys.argv else 'Dash.png'))
    bpy.ops.render.render(write_still=True)
if 'movie' in sys.argv:
    sc.render.resolution_x=544
    sc.render.resolution_y=656
    sc.cycles.samples=5
    sc.render.filepath=str(Path(sys.argv[sys.argv.index('bake')+1]).parent / 'frames')+'/dash'
    bpy.ops.render.render(animation=True)
if 'closeup' in sys.argv:
    cam.location=xyz((-.24,3.2,8))
    aim(cam,(0,3.01,0))
    cam.data.lens=122
    sc.render.resolution_x=sc.render.resolution_y=672
    sc.render.filepath=str(Path(sys.argv[sys.argv.index('bake')+1]).parent / 'face.png')
    bpy.ops.render.render(write_still=True)
if 'test' in sys.argv:
    sc.render.resolution_x=384
    sc.render.resolution_y=464
    sc.cycles.samples=4
    for frame in [1,75,134,168,208,252]:
        sc.frame_set(frame)
        sc.render.filepath=str(Path(sys.argv[sys.argv.index('bake')+1]).parent / ('frame%d.png'%frame))
        bpy.ops.render.render(write_still=True)
