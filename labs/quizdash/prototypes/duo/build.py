"""Run on a copy of the original Dash scene in Blender. All external meshes are embedded."""
import bpy,sys,json,math
import numpy as np
from pathlib import Path
from mathutils import Matrix, Vector, Euler
from mathutils.bvhtree import BVHTree
here=Path(__file__).resolve().parent
site=here.parent/'blender-bird/site'
sys.path.insert(0,str(here.parent/'dash-orange'))
from body import key_body
clip=json.loads(Path(sys.argv[sys.argv.index('--')+1]).read_text())
sc=bpy.context.scene
O=bpy.data.objects
M=bpy.data.materials
sc.frame_set(1)
sc.timeline_markers.clear()
sc.frame_end=len(clip['frames'])
sc.sync_mode='FRAME_DROP'
for f,label in clip['markers']: sc.timeline_markers.new(label,frame=f)
dash=O['Dash | skeleton']
studio=bpy.data.collections['Sunrise | lights and set']
orig=[o for o in sc.objects if o not in list(studio.objects)]
for o in orig:
    o.animation_data_clear()
    if o.type=='MESH' and o.data.shape_keys:o.data.shape_keys.animation_data_clear()
for p in dash.pose.bones:p.matrix_basis=Matrix.Identity(4)
bpy.context.view_layer.update()
bpy.ops.import_scene.gltf(filepath=str(site/'bird.glb'),bone_heuristic='BLENDER')
zobjs=[o for o in sc.objects if o not in orig and o.name not in studio.objects]
ziprig=next(o for o in zobjs if o.type=='ARMATURE')
ziprig.name='Zip | skeleton'
print('ZIP',[(o.name,o.parent and o.parent.name) for o in zobjs],flush=True)
def collection(label):
    c=bpy.data.collections.new(label)
    sc.collection.children.link(c)
    return c
def move(o,c):
    for old in list(o.users_collection):old.objects.unlink(o)
    c.objects.link(o)
def material(label,hex,rough=.62,metal=0):
    m=M.new(label);m.use_nodes=True
    col=tuple(((int(hex[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
    m.diffuse_color=col
    shader=m.node_tree.nodes['Principled BSDF'].inputs
    shader['Base Color'].default_value=col
    shader['Roughness'].default_value=rough
    shader['Metallic'].default_value=metal
    return m
def texture(m,scale,strength,depth,nap):
    tree=m.node_tree
    b=tree.nodes.get('Principled BSDF')
    if not b:return
    noise=tree.nodes.new('ShaderNodeTexNoise');noise.location=(-735,-250)
    coord=tree.nodes.new('ShaderNodeTexCoord');coord.location=(-980,-250)
    tree.links.new(coord.outputs['Generated'],noise.inputs['Vector'])
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=2
    bump=tree.nodes.new('ShaderNodeBump');bump.location=(-420,-240)
    bump.inputs['Strength'].default_value=strength
    bump.inputs['Distance'].default_value=depth
    tree.links.new(noise.outputs['Fac'],bump.inputs['Height'])
    tree.links.new(bump.outputs[0],b.inputs['Normal'])
    b.inputs['Sheen Weight'].default_value=nap
def pin(o,arm,bone):
    o.parent=arm;o.parent_type='BONE';o.parent_bone=bone
    b=arm.data.bones[bone]
    o.matrix_parent_inverse=(arm.matrix_world@b.matrix_local@Matrix.Translation((0,b.length,0))).inverted()
def newmesh(name,verts,faces,mat,c):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces);me.update()
    o=O.new(name,me);c.objects.link(o)
    me.materials.append(mat)
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
    return o
def tube(name,pts,r,mat,c,arm,bone,closed=False):
    d=bpy.data.curves.new(name,'CURVE'); d.dimensions='3D';d.bevel_depth=r;d.bevel_resolution=2;d.use_fill_caps=True
    s=d.splines.new('POLY');s.points.add(len(pts)-1)
    for p,v in zip(s.points,pts):p.co=(*v,1)
    s.use_cyclic_u=closed
    o=O.new(name,d);c.objects.link(o);d.materials.append(mat);pin(o,arm,bone)
    return o
def ring(name,at,n,r,w,mat,c,arm,bone):
    q=Vector((0,0,1)).rotation_difference(n.normalized())
    pts=[at+q@Vector((r*math.cos(a),r*math.sin(a),0)) for a in np.arange(32)*math.pi/16]
    return tube(name,pts,w,mat,c,arm,bone,True)
steel=material('Brushed pewter','6a7891',.29,.76)
ink=material('Woven night','182441',.82)
lemon=material('Lightning thread','ffcd19',.46)
linen=material('Topstitch','e6eaca',.76)
suit=M['Lime fleece']
rib=M['Cuff']
zipcoat=material('Zip | pear fleece','9bce25',.88)
blue=material('Azure down','1594dc',.86)
dark=material('Indigo brow','083874',.72)
for m in [suit,rib,zipcoat,M['Graphite'],M['Drawcord']]:texture(m,215,.35,.006,.28)
for m in [M['Golden keratin'],M['Lower bill']]:texture(m,80,.17,.0025,0)
def hair(o,count,length):
    # Native short fibres follow the animated emitter. The dense groom is for final renders.
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.particle_system_add()
    ps=o.particle_systems[-1];ps.name='Microfleece'
    s=ps.settings;s.name=o.name+' | brushed nap';s.type='HAIR'
    s.count=count;s.hair_length=length;s.hair_step=2;s.use_modifier_stack=True
    s.root_radius=.68;s.tip_radius=.08;s.radius_scale=.00125;s.display_percentage=8
    s.child_type='INTERPOLATED';s.child_percent=1;s.rendered_child_count=5
    s.roughness_1=.002;s.roughness_endpoint=.0025
    s.material=1
    return ps
def detail(arm,pieces,c):
    # Fit the trim by raycasting the actual sculpt, including its asymmetrical panels.
    def surface(part):
        me=pieces[part].data
        return BVHTree.FromPolygons([v.co for v in me.vertices],[p.vertices[:] for p in me.polygons])
    last=surface('white')
    pocket=surface('pocket')
    def front(x,z):
        v,n,*_=pocket.ray_cast(Vector((x,-1.4,z)),Vector((0,1,0)))
        return v+Vector((0,-.005,0))
    for side in [-1,1]:
        foot='footL' if side>0 else 'footR'
        def top(u,v):
            x=side*(.37+u*math.cos(.22)+v*math.sin(.22))
            y=-.14-v*math.cos(.22)+u*math.sin(.22)
            return last.ray_cast(Vector((x,y,.68)),Vector((0,0,-1)))[:2]
        for j in range(5):
            for g in [-1,1]:
                v=.045+.05*j+(.014 if j%2 else -.014)*g
                pt,n=top(-.01+g*.112,v)
                if pt is not None:ring('Eyelet',pt+n*.004,n,.017,.0046,steel,c,arm,foot)
        for k in [-1,1]:
            pts=[top(-.01+k*.141,t)[0] for t in np.linspace(.03,.272,25)]
            tube('Eyestay piping',[v+Vector((0,0,.003)) for v in pts if v],.0037,linen,c,arm,foot)
        # Tongue patch follows the same lean as the underlying shoe.
        def tongue(u,z):
            v=.106-.62*(z-.4)
            return Vector((side*(.37+u*math.cos(.22)+v*math.sin(.22)),-.14-v*math.cos(.22)+u*math.sin(.22),z))
        patch=newmesh('Tongue tab',[tongue(u,z) for u,z in [(-.08,.434),(.06,.434),(.06,.504),(-.08,.504)]],[(0,1,2,3)],ink,c)
        pin(patch,arm,foot)
        tube('Speed embroidery',[tongue(u,z)+Vector((0,-.005,0)) for u,z in [(.012,.497),(-.037,.469),(.008,.469),(-.032,.441)]],.007,lemon,c,arm,foot)
        for z in (1.279,1.645):
            for i in range(11):
                x=side*(.013+.027*i)
                tube('Pocket stitch',[front(x,z),front(x+side*.018,z)],.0026,linen,c,arm,'spine')
        cord=pieces['Cord'+str(side)]
        toppt=max(cord.data.vertices,key=lambda v:v.co.z).co.copy()
        toppt.x=.125*side
        ring('Drawcord grommet',toppt,Vector((0,-1,.22)),.028,.007,steel,c,arm,'spine')
    tab=newmesh('Pocket label',[front(x,z) for x,z in [(-.093,1.33),(.093,1.33),(.093,1.47),(-.093,1.47)]],[(0,1,2,3)],ink,c)
    for v in tab.data.vertices:v.co.y-=.009
    pin(tab,arm,'spine')
    tube('Embroidered bolt',[front(x,z)+Vector((0,-.018,0)) for x,z in [(.033,1.452),(-.036,1.4),(.033,1.4),(-.033,1.348)]],.012,lemon,c,arm,'spine')
# Read the original Zip guides, including the nearest finger for the articulated hand feathers.
def groom(arm,c,iszip):
    rng=np.random.default_rng(133)
    dtype=[('p','<i2',3),('b','u1'),('w','u1'),('v','<i2',3),('ao','u1'),('s','u1'),('n','i1',3),('_','i1'),('c','u1',3),('_2','u1')]
    names=['spine','head','haL','haR']+[f'f{side}{i}{end}' for side in 'LR' for i in range(4) for end in 'ab']
    for layer in ['fur','feathers']:
        r=np.fromfile(site/(layer+'.bin'),dtype=dtype)
        r=r[(r['b']>0)|((r['p'][:,1]>17600)&iszip)]
        broad=layer=='feathers'
        copies=1 if broad else 3
        r=np.repeat(r,copies)
        def xyz(a):return a[:,[0,2,1]]*[1.,-1.,1.]
        p=xyz(r['p'])/8191.75;n=xyz(r['n'])/127;v=xyz(r['v'])/65534
        if iszip:v*=1.23
        if not broad:
            jitter=rng.normal(0,.004,p.shape)
            p+=jitter-n*(jitter*n).sum(1,keepdims=True)
            v+=rng.normal(0,.003,v.shape)
        side=np.cross(v,n)
        side/=np.maximum(np.linalg.norm(side,axis=1,keepdims=True),1e-6)
        side*=np.linalg.norm(v,axis=1,keepdims=True)*.17 if broad else .0026
        mid=p+.55*v+n*(.009 if broad else .006)
        verts=np.stack([p-.5*side,p+.5*side,mid-side,mid+side,p+v],1).reshape(-1,3)
        tri=(5*np.arange(len(r))[:,None,None]+np.array([[0,1,2],[2,1,3],[2,3,4]])).reshape(-1,3)
        o=newmesh(('Zip' if iszip else 'Dash')+' | '+layer,verts.tolist(),tri.tolist(),blue if iszip else M['Mandarin'],c)
        o.data.normals_split_custom_set_from_vertices(n.repeat(5,0))
        o.visible_shadow=False
        # Vary the root and tip shades, keeping the brow and cheek fibres in small clumps.
        silk=o.active_material.copy();o.data.materials[0]=silk
        silk.name=o.name+' | pile'
        tint=o.data.color_attributes.new(name='Pile',type='FLOAT_COLOR',domain='POINT')
        brightness=rng.uniform(.54,1.23,(len(r),1))*np.array([.43,.43,.77,.77,1.28])[None,:]
        colors=np.tile(np.array(silk.diffuse_color),(len(r)*5,1))
        colors[:,:3]*=brightness.reshape(-1,1)
        tint.data.foreach_set('color',colors.astype(np.float32).ravel())
        tree=silk.node_tree
        col=tree.nodes.new('ShaderNodeVertexColor');col.layer_name='Pile'
        tree.links.new(col.outputs[0],tree.nodes['Principled BSDF'].inputs['Base Color'])
        o.hide_select=True
        o.parent=arm
        o.modifiers.new('Follow feather joints','ARMATURE').object=arm
        idx=np.where(r['b']==0,1,r['b'])
        for i in np.unique(idx):
            ids=(np.nonzero(idx==i)[0][:,None]*5+np.arange(5)).flatten().tolist()
            o.vertex_groups.new(name=names[i]).add(ids,1.,'REPLACE')
members=[]
for arm,objects,label in [(dash,orig,'Dash'),(ziprig,zobjs,'Zip')]:
    iszip=arm==ziprig
    c=collection(label+' | character')
    c.color_tag='COLOR_05' if iszip else 'COLOR_02'
    arm.show_in_front=True
    arm.data.display_type='STICK'
    pieces={}
    for o in objects:
        move(o,c)
        if o.type=='MESH':
            key=o.name.split('.')[0]
            pieces[key]=o
            if iszip:
                m={'hoodie':zipcoat,'sleeve':zipcoat,'pocket':zipcoat,'rib':rib,'shorts':M['Graphite']}.get(key)
                if m:o.data.materials[0]=m
                if key=='lens':o.hide_set(True);o.hide_render=True
            if key=='skin' and iszip:o.data.materials[0]=blue
            if key=='pupil':o.data.materials[0]=M['Black cherry']
            if key=='iris':o.data.materials[0]=dark
            if key=='stripe':o.data.materials[0]=M['Catchlight']
            if key=='frame' and iszip:o.data.materials[0]=material('Black acetate','11111c',.22)
            if key=='eye':o.data.materials[0]=M['Porcelain']
            if key in ('white','sole','lace'):texture(o.active_material,170,.25,.003,0)
    if iszip:
        for name in ['Hood','Cord1','Cord-1','Tip1','Tip-1']:
            o=O[name].copy();o.data=o.data.copy();c.objects.link(o);pin(o,arm,'spine')
            if name=='Hood':o.data.materials[0]=zipcoat
            pieces[name]=o
    print(label,'pieces',list(pieces.keys()),flush=True)
    detail(arm,pieces,c)
    groom(arm,c,iszip)
    for name in ('sleeve','Hood','hoodie'):
        hair(pieces[name],3500 if name=='sleeve' else 2200,.0105)
    members.append((arm,c,pieces))
def morph(o,name,fn,negative=True):
    if not o.data.shape_keys:o.shape_key_add(name='Basis')
    target=o.shape_key_add(name=name)
    if negative:target.slider_min=-1
    for v,q in zip(o.data.vertices,target.data):
        q.co=fn(v)
    return target
# Turn the pupils and lids about their actual eyeball centres so they never sink into the whites.
import bmesh
def split_eyes(obj,upper=None):
    parts=[]
    for s in 'LR':
        center=Vector((.245 if s=='L' else -.245,-.47,2.66))
        bm=bmesh.new();bm.from_mesh(obj.data)
        bm.verts.ensure_lookup_table()
        def keep(v):
            if (v.co.x>0)!=(s=='L'):return False
            if upper is None:return True
            return upper==any(obj.vertex_groups[g.group].name.startswith('lid') and g.weight>.5 for g in obj.data.vertices[v.index].groups)
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if not keep(v)],context='VERTS')
        for v in bm.verts:v.co-=center
        name='Zip | '+obj.name+s+(' high' if upper else ' low' if upper is False else '')
        me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
        part=O.new(name,me);members[1][1].objects.link(part)
        me.materials.append(obj.active_material)
        part.location=center;pin(part,ziprig,'head')
        parts.append(part)
    obj.hide_render=True;obj.hide_set(True)
    return parts
eyes=[o for name in ['iris','pupil','stripe'] for o in split_eyes(O[name])]
upper=split_eyes(O['lid'],True)
lower=split_eyes(O['lid'],False)
def move_cloth(v,s):
    p=v.co.copy()
    k=max(0,min(1,(1.95-p.z)/.41))
    p.x+=s*.125*k*k
    p.z+=.019*k
    p.y-=.024*k
    return p
cloth=[]
for arm,c,parts in members:
    for side in (1,-1):
        for n in ['Cord','Tip']:
            obj=parts[n+str(side)]
            cloth.append((morph(obj,'Pendulum',lambda v:move_cloth(v,1)),side,False))
    cloth.append((morph(parts['Hood'],'Compression',lambda v:v.co+Vector((.015*v.co.x,0,.07*max(0,min(1,(v.co.z-1.95)/.48))))),1,True))
    parts['Icosphere'].hide_set(True);parts['Icosphere'].hide_render=True
# A fast, balanced two-shot. Directional highlights define each silhouette.
def aim(o,pt):o.rotation_euler=(Vector(pt)-o.location).to_track_quat('-Z','Y').to_euler()
cam=sc.camera
cam.location=(0,-14,3.32);cam.data.lens=53
aim(cam,(0,0,2.29))
sc.render.resolution_x=1920;sc.render.resolution_y=1280
sc.render.filepath='//Duo.png';sc.render.fps=30
sc.cycles.samples=20
sc.cycles.use_denoising=True
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=.09
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.91,.94,1,1)
for o in studio.objects:
    if o.type=='LIGHT':
        o.location.x*=1.38
        o.data.energy*=1.75 if o.name=='Softbox' else .9 if o.name=='Peach fill' else .62
        o.data.color=(1,.97,.93) if 'edge' not in o.name else (.85,.92,1)
        aim(o,(0,0,2.33))
O['Cyclorama'].data.materials[0]=material('Porcelain sweep','eff3f7',.91)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.overlay.show_overlays=False
        space.shading.type='SOLID'
        space.shading.color_type='MATERIAL'
        space.shading.show_cavity=True;space.shading.cavity_type='WORLD'
        space.shading.show_shadows=True
        space.region_3d.view_perspective='CAMERA'
        space.region_3d.view_camera_zoom=8
        space.region_3d.view_camera_offset=(0,0)
# Each armature owns a separate, editable take. Offset timing on Zip by four frames.
shapes=[o.data.shape_keys.key_blocks for o in orig if o.type=='MESH' and o.data.shape_keys
        and any(ch in o.data.shape_keys.key_blocks for ch in ('Open','Curve'))]
def key(k,x):
    k.value=x;k.keyframe_insert(data_path='value')
def xyz(p):return (p[0],-p[2],p[1])
def animate(f):
    sc.frame_current=f
    for index,(arm,c,parts) in enumerate(members):
        v=clip['frames'][max(0,f-1-4*index)]
        pose=v['pose'];flex=v['flex'];swing=v['swing']
        key_body(arm,v['bones'])
        for p in arm.pose.bones:
            if len(p.name)!=3 or p.name[0] not in 'ct' or not p.name[1].isdigit():continue
            fac=.57 if p.name[0]=='c' else .32
            p.rotation_quaternion=Euler((fac*flex,.08*swing,fac*swing*.45)).to_quaternion()
            p.keyframe_insert(data_path='rotation_quaternion')
        for k,side,hood in cloth[index*5:index*5+5]:
            key(k,flex*3 if hood else swing*2.2+side*abs(flex)*1.35)
        if index==0:
            for name,vals in pose.items():
                if name=='face':
                    for keys in shapes:
                        for ch,val in zip(['Open','Curve','Round'],vals):
                            if ch in keys:key(keys[ch],val)
                else:
                    o=O[name]
                    o.rotation_euler=xyz(vals[0]);o.keyframe_insert(data_path='rotation_euler')
                    if len(vals)>1:o.location=xyz(vals[1]);o.keyframe_insert(data_path='location')
        else:
            for j,k in enumerate('LR'):
                u=-pose['Upper'+k][0][0]
                l=pose['Lower'+k][0][0]
                upper[j].rotation_euler.x=-.64*u
                lower[j].rotation_euler.x=.69*l
                for lid in (upper[j],lower[j]):lid.keyframe_insert(data_path='rotation_euler')
            for eye in eyes:
                eye.rotation_euler=(pose['LookL'][0][0]*.95,0,(pose['LookL'][0][1]+.044)*.84)
                eye.keyframe_insert(data_path='rotation_euler')
quick='quick' in sys.argv
print('Keying animation',flush=True)
for f in ([1] if quick else range(1,sc.frame_end+1)):
    animate(f)
    if f%180==0:print('Frame',f,flush=True)
for i,(arm,c,parts) in enumerate(members):
    arm.location.x=(1 if i else -1)*2.04
    arm.animation_data.action.name=('Zip' if i else 'Dash')+' | performance'
    arm['Guide']='Select the rig, enable overlays and enter Pose Mode to adjust any keyed bone.'
    for obj in c.objects:
        if obj.type=='EMPTY':obj.empty_display_size=.045
        if obj.type=='MESH' and obj.name.startswith('Down '):obj.hide_select=True
    for b in arm.data.bones:
        b.color.palette='THEME04' if i else 'THEME02'
sc.frame_set(1)
for a in bpy.data.actions:
    # Prevent the back-facing cut interpolating through a full turn over the preceding frame.
    if a.name.endswith('performance'):
        for layer in a.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for pt in fc.keyframe_points:pt.interpolation='LINEAR'
bpy.ops.object.select_all(action='DESELECT')
dash.select_set(True);bpy.context.view_layer.objects.active=dash
sc.render.resolution_percentage=100
if not quick:
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(here/'Dash and Zip.blend'),compress=True)
if quick:
    sc.render.resolution_percentage=42
    sc.cycles.samples=4
    sc.render.filepath=str(here/'Check.png')
    bpy.ops.render.render(write_still=True)
