"""The 3D awards. Run: Blender -b --factory-startup --python prototypes/awards/build.py -- OUT [name …]
Each one is a chunky toy with soft edges, lit the same way, on a clear background.
The pictures go in public/art; then run `bun scripts/art.ts`."""
import bpy, bmesh, sys, math, os
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:]; OUT = args[0]; only = args[1:]
tau = math.tau

def fresh():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for m in list(bpy.data.materials): bpy.data.materials.remove(m)

def lin(h):
    c = [int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]

def paint(hexa, metal=0, rough=.28):
    m = bpy.data.materials.new(hexa); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(hexa); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = .7; b.inputs['Coat Roughness'].default_value = .12
    return m
GOLD = lambda: paint('#ffbe1a', .12, .2)

def done(o, mat, bevel=0, seg=6, smooth=True):
    o.data.materials.clear(); o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new('b','BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(35)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp = False
    return o

def slab(points, depth, mat, round=.12, y=0, bevel=.11):
    """A flat outline (x,z) with rounded corners, pulled into a thick shape. Bevelled as a curve, so edges stay even."""
    pts = [Vector((x,z)) for x,z in points]; n = len(pts); out = []
    for i,p in enumerate(pts):
        a,b = pts[i-1]-p, pts[(i+1)%n]-p; r = min(round, a.length*.45, b.length*.45)
        s,e = p+a.normalized()*r, p+b.normalized()*r
        for k in range(9):
            t = k/8; out.append(s*(1-t)**2+p*2*t*(1-t)+e*t*t)
    # Remeshed and smoothed rather than bevelled: a bevel tears where a corner is tighter than it is wide.
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((v.x,v.y,-depth/2)) for v in out]); e = bmesh.ops.extrude_face_region(bm,geom=[f])
    bmesh.ops.translate(bm,vec=(0,0,depth),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.triangulate(bm,faces=bm.faces); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me = bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); o.rotation_euler = (math.pi/2,0,0); o.location.y = y
    v = min(.022,depth/8); m = o.modifiers.new('r','REMESH'); m.mode = 'VOXEL'; m.voxel_size = v; m.use_smooth_shade = True
    m = o.modifiers.new('s','SMOOTH'); m.factor = .5; m.iterations = int((bevel/v)**2*.9)+3
    me.materials.append(mat); return o

def ball(r, loc, mat, scale=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=64, ring_count=32); o = bpy.context.object; o.scale = scale; return done(o,mat)
def ring(R, r, loc, mat, rot=(0,0,0), scale=(1,1,1)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=96, minor_segments=24); o = bpy.context.object; o.scale = scale; return done(o,mat)
def puck(r, depth, loc, mat, bevel=.06, rot=(math.pi/2,0,0), verts=96):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts); return done(bpy.context.object,mat,bevel)
def lathe(profile, mat, loc=(0,0,0)):
    n = 96; bm = bmesh.new(); rows = []
    for r,z in profile: rows.append([bm.verts.new((r*math.cos(tau*i/n), r*math.sin(tau*i/n), z)) for i in range(n)])
    for a,b in zip(rows,rows[1:]):
        for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    for row,flip in ((rows[0],True),(rows[-1],False)): bm.faces.new(row[::-1] if flip else row)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('l'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location = loc
    for p in me.polygons: p.use_smooth = True
    me.materials.append(mat); s = o.modifiers.new('s','SUBSURF'); s.levels = s.render_levels = 2; return o
def tube(points, r, mat):
    c = bpy.data.curves.new('t','CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 8; c.use_fill_caps = True; c.resolution_u = 24
    s = c.splines.new('NURBS'); s.points.add(len(points)-1); s.use_endpoint_u = True; s.order_u = 4
    for q,p in zip(s.points,points): q.co = (*p,1)
    o = bpy.data.objects.new('t',c); bpy.context.collection.objects.link(o); c.materials.append(mat); return o
def star(R, k=.5, n=5, turn=0): return [((R if i%2==0 else R*k)*math.sin(turn+tau*i/(2*n)), (R if i%2==0 else R*k)*math.cos(turn+tau*i/(2*n))) for i in range(2*n)]
def group(objs, rot): 
    e = bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
    for o in objs: o.parent = e
    e.rotation_euler = [math.radians(a) for a in rot]

def spark():
    b = [(.28,1.18),(-.72,-.12),(-.1,-.12),(-.36,-1.18),(.74,.24),(.1,.24),(.62,1.18)]
    slab(b,.62,paint('#ff7a1f'),.16,bevel=.17); slab([(x*.62+.0,z*.62) for x,z in b],.2,paint('#ffd23f'),.1,y=-.27,bevel=.08)
def rising():
    slab(star(1.22,.56),.66,paint('#8a5bff'),.3,bevel=.2); slab(star(.66,.56),.2,paint('#ffd23f'),.16,y=-.3,bevel=.08)
def orbit():
    ball(.82,(0,0,0),paint('#12c9ad')); 
    for z,r in ((.34,.755),(-.3,.77)): ring(r-.02,.05,(0,0,z),paint('#0a9e8b'),scale=(1,1,1.3))
    a = ring(1.2,.12,(0,0,0),GOLD(),rot=(math.radians(16),math.radians(-22),0),scale=(1,1,.7)); ball(.17,(1.02,-.5,.82),paint('#ff6b57'))
def crown():
    g = GOLD(); n = 5; bm = bmesh.new(); N = 200; inner,outer = [],[]
    def h(a): return .28+.72*(abs(((a/tau*n)%1)-.5)*2)**1.15
    rows=[]
    for i in range(N):
        a = tau*i/N; t = h(a-tau/4+tau/n/2); fl = 1+.16*t
        rows.append([bm.verts.new((R*f*math.cos(a),R*f*math.sin(a),z)) for R,f,z in ((.92,1,-.62),(.92,fl,t),(.76,fl,t),(.76,1,-.62))])
    for i in range(N):
        p,q = rows[i],rows[(i+1)%N]
        for k in range(4): bm.faces.new((p[k],q[k],q[(k+1)%4],p[(k+1)%4]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('c',me); bpy.context.collection.objects.link(o); done(o,g,.07,5)
    ring(.88,.15,(0,0,-.62),g)
    for i in range(n):
        a = tau/4-tau/n/2+tau*i/n+tau/n/2; a = -tau/4+tau*i/n; ball(.17,(1.05*math.cos(a),1.05*math.sin(a),1.1),paint('#ff4f7b' if i%2==0 else '#8a5bff'))
        a += tau/n/2; ball(.13,(.95*math.cos(a),.95*math.sin(a),-.2),paint('#2ea7f2'),(1,1,1.2))
    ball(.72,(0,0,-.45),paint('#d9304f'),(1,1,.9))
def cup():
    g = GOLD(); lathe([(.02,-.2),(.3,-.18),(.62,.08),(.78,.55),(.84,1.12),(.9,1.16),(.9,1.24),(.8,1.24),(.74,1.12),(.66,.6),(.45,.2),(.02,.1)],g)
    lathe([(.4,-.86),(.38,-.8),(.14,-.62),(.12,-.35),(.26,-.18)],g); puck(.62,.36,(0,0,-1.02),paint('#7a3be8'),.09,rot=(0,0,0))
    for s in (1,-1): tube([(s*.78,0,.98),(s*1.1,0,1.1),(s*1.42,0,.85),(s*1.25,0,.35),(s*.95,0,.12),(s*.52,0,.1)],.1,g)
    slab(star(.36,.52),.2,paint('#ffffff'),.08,y=-.78,bevel=.05).location.z = .66
def target():
    puck(1.15,.42,(0,0,0),paint('#f0383c'),.12)
    for r,c,y in ((.86,'#ffffff',-.2),(.58,'#f0383c',-.25),(.3,'#ffd23f',-.3)): puck(r,.14,(0,y,0),paint(c),.05)
    d = Vector((.62,-.95,.72)); p = Vector((.02,-.36,.02)); tube([p,p+d*.35,p+d*.7,p+d],.06,paint('#3a3a46'))
    q = d.to_track_quat('Z','Y')
    for k in range(3):
        o = slab([(0,-.05),(.3,.16),(.3,.56),(0,.36)],.09,paint('#2ea7f2'),.06,bevel=.035); o.rotation_mode='QUATERNION'
        from mathutils import Quaternion
        o.rotation_quaternion = q @ Quaternion((0,0,1),tau*k/3) @ Quaternion((1,0,0),math.pi/2); o.location = p+d*.72
def flame():
    def drop(s,h,mat,loc,lean):
        prof = [(.02,-1),(.42,-.96),(.78,-.68),(.9,-.3),(.8,.12),(.55,.5),(.3,.85),(.12,1.12),(.02,1.28)]
        o = lathe([(r*s,z*h) for r,z in prof],mat,loc); 
        for v in o.data.vertices: t = max(0,v.co.z/h+.1); v.co.x += lean*t*t*s; v.co.y *= .72
        return o
    drop(1,1,paint('#ff5a1f'),(0,0,-.08),.34); drop(.55,.72,paint('#ff5a1f'),(-.56,.02,-.1),-.4); drop(.5,.6,paint('#ff5a1f'),(.62,.02,-.3),.35)
    drop(.66,.66,paint('#ff9d1f'),(.02,-.36,-.3),.2); drop(.4,.42,paint('#ffe052'),(.03,-.66,-.52),.1)
def rosette():
    for s in (1,-1): slab([(s*.06,-.3),(s*.62,-.42),(s*.86,-1.36),(s*.52,-1.2),(s*.26,-1.45)][::s],.16,paint('#1f6bff'),.05,y=.12,bevel=.05)
    n = 14; w = [((1.0 if i%2==0 else .86)*math.cos(tau*i/(2*n)),(1.0 if i%2==0 else .86)*math.sin(tau*i/(2*n))+.24) for i in range(2*n)]
    slab(w,.34,paint('#2ea7f2'),.12,bevel=.1); puck(.7,.2,(0,-.16,.24),paint('#ffffff'),.07)
    slab(star(.46,.52),.2,GOLD(),.1,y=-.3,bevel=.07).location.z = .24
def compass():
    puck(1.08,.44,(0,0,-.08),GOLD(),.14); puck(.88,.12,(0,-.2,-.08),paint('#fff6e2'),.03); ring(.9,.07,(0,-.24,-.08),GOLD(),rot=(math.pi/2,0,0)); ring(.2,.075,(0,0,1.2),GOLD(),rot=(math.pi/2,0,0)); puck(.16,.24,(0,0,1.0),GOLD(),.05,rot=(0,0,0))
    for i in range(4): a = tau*i/4; ball(.07,(.7*math.sin(a),-.27,-.08+.7*math.cos(a)),paint('#7a4300'),(1,.5,1))
    t = math.radians(35)
    for s,c in ((1,'#f0383c'),(-1,'#2b2b33')):
        o = slab([(-.19,0),(0,s*.64),(.19,0)][::-s],.16,paint(c),.03,y=-.38,bevel=.05); o.rotation_euler = (math.pi/2,t,0); o.location.z = -.08
    ball(.12,(0,-.48,-.08),GOLD(),(1,.6,1))
def party():
    lathe([(.86,-1),(.84,-.94),(.62,-.36),(.4,.22),(.18,.78),(.05,1.04)],paint('#ff4f9a'))
    for z,c in ((-.6,'#ffd23f'),(-.08,'#2ea7f2'),(.4,'#ffd23f')): r = .05+.81*(1.04-z)/2.04; ring(r-.005,.075,(0,0,z),paint(c),scale=(1,1,1.5))
    n = 16
    for i in range(n): a = tau*i/n; ball(.17,(.86*math.cos(a),.86*math.sin(a),-1.0),paint('#ffffff'))
    for i in range(26):
        z = 1-2*(i+.5)/26; r = math.sqrt(1-z*z); a = i*2.4; ball(.13,(.2*r*math.cos(a),.2*r*math.sin(a),1.16+.2*z),paint('#ffd23f'))

shapes = {'15':(spark,(6,0,-20)),'100':(rising,(6,0,-20)),'400':(orbit,(14,0,-10)),'900':(crown,(20,0,-8)),'win':(cup,(12,0,-8)),'perfect':(target,(4,0,-26)),'week':(flame,(4,0,-14)),'friend':(rosette,(4,0,-22)),'explorer':(compass,(6,0,-24)),'party':(party,(12,14,0))}
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = int(os.environ.get('SAMPLES',64)); sc.cycles.use_denoising = True
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d,'use',True) for d in p.devices]; sc.cycles.device = 'GPU'
except Exception as e: print('CPU',e)
sc.render.resolution_x = sc.render.resolution_y = 480; sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'WEBP'; sc.render.image_settings.quality = 86; sc.render.image_settings.color_mode = 'RGBA'
if not sc.world: sc.world = bpy.data.worlds.new('w')
sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.9,.93,1,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value = .55
for name,(make,rot) in shapes.items():
    if only and name not in only: continue
    fresh(); make(); parts = [o for o in bpy.data.objects]; group(parts,rot); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in parts:
        e = o.evaluated_get(dg); me = e.to_mesh(); pts += [e.matrix_world@v.co for v in me.vertices]; e.to_mesh_clear()
    lo = [min(p[i] for p in pts) for i in range(3)]; hi = [max(p[i] for p in pts) for i in range(3)]
    cam = bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
    cam.data.ortho_scale = max(hi[0]-lo[0],hi[2]-lo[2])*1.06; cam.location = ((lo[0]+hi[0])/2,-10,(lo[2]+hi[2])/2); cam.rotation_euler = (math.pi/2,0,0)
    for loc,power,size,col in (((-3,-5,5),420,3,(1,.97,.92)),((4,-4,1),130,4,(.85,.92,1)),((1,4,4),170,2.5,(1,1,1))):
        l = bpy.data.lights.new('l','AREA'); l.energy = power; l.size = size; l.color = col; o = bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath = os.path.join(OUT,'medal-'+name+'.webp'); bpy.ops.render.render(write_still=True); print('OK',name)
