"""Cycles head study. Run with Blender --background --factory-startup -P portrait.py -- [preview]."""
import bpy, sys, json, struct, subprocess
import numpy as np
from math import sin, cos, pi
from pathlib import Path
from mathutils import Vector, Matrix
base=Path(__file__).resolve().parent
site=base.parent/'blender-bird/site'
dash=base.parent/'dash-orange'
preview='preview' in sys.argv
rng=np.random.default_rng(1024)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=5 if preview else 32
sc.cycles.max_bounces=3
sc.cycles.diffuse_bounces=2
sc.cycles.use_denoising=True
sc.cycles.adaptive_threshold=.025
sc.cycles.sample_clamp_indirect=3
sc.render.resolution_x,sc.render.resolution_y=(960,600) if preview else (2400,1500)
sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.world=bpy.data.worlds.new('Daylight')
sc.world.color=(.335,.37,.45)
def group(name):
    c=bpy.data.collections.new(name)
    sc.collection.children.link(c)
    return c
def link(name,data):
    obj=bpy.data.objects.new(name,data)
    collection.objects.link(obj)
    obj.parent=parent
    return obj
def rgb(s):return tuple(((int(s[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def material(name,color,rough=.48,bump=0,sheen=0,coat=0,metal=0):
    m=bpy.data.materials.new(name)
    if not m.use_nodes:m.use_nodes=True
    m.diffuse_color=rgb(color)
    nt=m.node_tree
    bs=nt.nodes.get('Principled BSDF')
    for k,v in [('Base Color',rgb(color)),('Roughness',rough),('Sheen Weight',sheen),('Coat Weight',coat),('Coat Roughness',.14),('Metallic',metal)]:
        bs.inputs[k].default_value=v
    if bump:
        tex=nt.nodes.new('ShaderNodeTexCoord');tex.location=(-940,0)
        noise=nt.nodes.new('ShaderNodeTexNoise');noise.location=(-700,0)
        noise.inputs['Scale'].default_value=210 if sheen else 128
        noise.inputs['Detail'].default_value=2.7
        bn=nt.nodes.new('ShaderNodeBump');bn.location=(-400,0)
        bn.inputs['Strength'].default_value=bump
        bn.inputs['Distance'].default_value=.003
        nt.links.new(tex.outputs['Object'],noise.inputs[0])
        nt.links.new(noise.outputs['Fac'],bn.inputs['Height'])
        nt.links.new(bn.outputs[0],bs.inputs['Normal'])
    return m
def fur(name,dark,light):
    m=material(name,dark,.61,sheen=.12)
    nt=m.node_tree
    bs=nt.nodes.get('Principled BSDF')
    info=nt.nodes.new('ShaderNodeHairInfo');info.location=(-800,0)
    add=nt.nodes.new('ShaderNodeMath');add.operation='MULTIPLY_ADD';add.location=(-600,0)
    nt.links.new(info.outputs['Intercept'],add.inputs[0])
    add.inputs[1].default_value=.56
    nt.links.new(info.outputs['Random'],add.inputs[2])
    ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-400,0)
    a,b=ramp.color_ramp.elements
    a.color=rgb(dark);b.color=rgb(light)
    nt.links.new(add.outputs[0],ramp.inputs[0])
    nt.links.new(ramp.outputs[0],bs.inputs['Base Color'])
    nt.links.new(ramp.outputs[0],bs.inputs['Emission Color'])
    bs.inputs['Emission Strength'].default_value=.095
    bs.inputs['Specular IOR Level'].default_value=.22
    return m
def emit(name,col,power):
    m=material(name,col)
    nt=m.node_tree
    e=nt.nodes.new("ShaderNodeEmission")
    e.inputs[0].default_value=rgb(col);e.inputs[1].default_value=power
    nt.links.new(e.outputs[0],nt.nodes.get("Material Output").inputs[0])
    return m
def unit(q):return q/np.maximum(np.linalg.norm(q,axis=-1,keepdims=True),1e-9)
def xyz(p):return np.ascontiguousarray(p[..., [0,2,1]]*[1.,-1.,1.],np.float32)
def mesh(name,p,t,mat):
    me=bpy.data.meshes.new(name)
    me.from_pydata(xyz(p).tolist(),[],t.tolist())
    me.polygons.foreach_set('use_smooth',np.ones(len(t),dtype=bool))
    me.update()
    me.materials.append(mat)
    return link(name,me)
class Model:
    def __init__(self,path):
        with path.open('rb') as f:
            f.seek(12)
            size=struct.unpack('<I',f.read(4))[0]
            f.read(4)
            self.g=json.loads(f.read(size))
            f.read(8)
            self.raw=f.read()
    def read(self,i,n):
        a=self.g['accessors'][i];v=self.g['bufferViews'][a['bufferView']]
        return np.frombuffer(self.raw,{5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']],
            a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    def get(self,name,cut=-10,morph=None):
        node=next(n for n in self.g['nodes'] if n['name']==name)
        pr=self.g['meshes'][node['mesh']]['primitives'][0]
        p=self.read(pr['attributes']['POSITION'],3).astype(float)
        if morph:
            for target,w in zip(pr.get('targets',[]),morph):
                p+=w*self.read(target['POSITION'],3)
        t=self.read(pr['indices'],1).reshape(-1,3)
        if cut>-10:
            t=t[p[t,1].max(1)>cut]
            ids,inv=np.unique(t,return_inverse=True)
            p=p[ids];t=inv.reshape(-1,3)
        return p,t
D=Model(dash/'face.glb')
Z=Model(site/'bird.glb')
cloth=json.loads(subprocess.check_output(['bun',str(base/'portrait-cloth.js')],cwd=base))
orange=material('Dash | persimmon undercoat','ed6419',.75,.45,.16)
blue=material('Zip | azure undercoat','258dd3',.75,.46,.15)
gold=material('Dash | lightning','ffbd20',.76,.33,.14)
rust=material('Dash | eyebrows','803015',.66,.22)
tangerine=fur('Dash | tangerine guard hairs','ca4009','ff8e24')
sky=fur('Zip | kingfisher guard hairs','0756a1','48baf5')
sun=fur('Dash | sunburst silk','f68b0a','ffdf48')
brow=fur('Dash | sienna velvet','572011','ac421a')
fleece=material('Brushed lime cotton','a3d640',.82,.85,.29)
pile=fur('Cotton nap','80ad25','c4ec67')
steel=material('Satin nickel','bec3bf',.29,metal=.84)
cord=material('Woven cord','769e2c',.78,.67,.17)
frame=material('Dark tortoiseshell acetate','101523',.23,0,0,.34)
bill=material('Honey keratin','ffab23',.35,.26,0,.17)
lower=material('Mandarin keratin','f47316',.43,.24)
palate=material('Palate','491221',.57)
tongue=material('Tongue','f47978',.36,.17)
white=material('Porcelain sclera','fff7e7',.28,0,0,.08)
pupil=material('Pupil','0c0914',.14,0,0,.28)
glint=emit('Catchlights','fffefb',5)
def comb(name,mat,p,n,d,count,radius,spread):
    # Each guide attracts a small group of roots. Vary lift and tip curl independently.
    p,n,d=[a.repeat(count,axis=0) for a in (p,unit(n),d)]
    size=(len(p),1)
    delta=rng.normal(0,spread,p.shape)
    delta-=n*(n*delta).sum(1,keepdims=True)
    length=np.linalg.norm(d,axis=1,keepdims=True)
    dl=d*rng.uniform(.71,1.17,size)+length*rng.normal(0,.067,p.shape)
    bend=n*length*rng.uniform(.085,.218,size)+rng.normal(0,.027,p.shape)*length
    start=p+delta-n*radius*.9
    tips=start+dl-delta*.41
    pts=np.stack([start,start*.69+tips*.31+bend,start*.34+tips*.66+bend*.8,tips],axis=1)
    h=bpy.data.hair_curves.new(name)
    h.add_curves([4]*len(p))
    h.attributes['position'].data.foreach_set('vector',xyz(pts).ravel())
    rad=h.attributes.new('radius','FLOAT','POINT')
    rad.data.foreach_set('value',(radius*rng.uniform(.68,1.27,size)*[1,.91,.57,.064]).astype('f').ravel())
    h.materials.append(mat)
    link(name,h)
    print(name,len(p),flush=True)
def sample(p,t,count):
    v=p[t]
    cross=np.cross(v[:,1]-v[:,0],v[:,2]-v[:,0])
    a=np.linalg.norm(cross,axis=1)
    idx=rng.choice(len(t),count,p=a/a.sum())
    weights=rng.dirichlet((1,1,1),count)
    return (v[idx]*weights[:,:,None]).sum(1),unit(cross[idx])

def sphere(name,c,r,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,radius=r,location=xyz(np.array(c)))
    o=bpy.context.object;o.name=name;o.parent=parent
    sc.collection.objects.unlink(o);collection.objects.link(o)
    o.data.materials.append(mat)
    o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),dtype=bool))
def eyes(isdash):
    iris=material('Amber iris' if isdash else 'Sapphire iris','452012',.22,0,0,.19)
    nt=iris.node_tree
    vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Stroma';vc.location=(-400,0)
    nt.links.new(vc.outputs[0],nt.nodes.get('Principled BSDF').inputs['Base Color'])
    for s in [-1,1]:
        c=np.array([s*.302,.073,.765] if isdash else [s*.253,.008,.47])
        r=.245 if isdash else .205
        # The upper lid hugs the globe. Taper both ends into the surrounding feathers.
        a,b=np.meshgrid(np.linspace(-1.38,1.38,65),np.linspace(0,2*pi,10))
        thick=.014*np.cos(a)**.6
        angle=(1.04 if isdash else .98)+.49*(a/1.38)**4+thick*np.sin(b)/r
        rad=r+.003+thick*np.cos(b)
        rim=np.stack((np.sin(a)*np.sin(angle),np.cos(a)*np.sin(angle),np.cos(angle)),axis=-1)
        idx=np.arange(a.size).reshape(a.shape)[:-1,:-1].ravel()
        tri=(idx[:,None,None]+np.array([[0,65,66],[0,66,1]])).reshape(-1,3)
        mesh('Soft lash line',c+(rim*rad[...,None]).reshape(-1,3),tri,rust if isdash else frame)
        # Tuck the sclera behind a skin cap, continuous from the colored rim to the socket.
        a,b=np.meshgrid(np.linspace(-1.38,1.38,65),np.linspace(0,1,10))
        angle=(1.04 if isdash else .98)+.49*(a/1.38)**4+b*.84
        rad=r+.005+.009*np.sin(b*pi)
        hood=np.stack((np.sin(a)*np.sin(angle),np.cos(a)*np.sin(angle),np.cos(angle)),axis=-1)
        v=c+(hood*rad[...,None]).reshape(-1,3)
        mesh('Upper eyelid',v,tri,orange if isdash else blue)
        roots,n=sample(v,tri,4100)
        n=unit(roots-c)
        flow=unit(n*.21+np.array([s*.6,.59,-1.]))
        comb('Lid velvet',tangerine if isdash else sky,roots,n,flow*.025,2,.00088,.002)
        sphere('Eye',c,r,white)
        rot=np.array(Vector((0,0,1)).rotation_difference(Vector(((-.06 if isdash else .066)-.085*s,-.015,1)).normalized()).to_matrix())
        def cap(name,angle,depth,mat):
            a,b=np.meshgrid(np.linspace(0,2*pi,385),np.linspace(.00001,angle,32))
            v=np.stack((np.cos(a)*np.sin(b),np.sin(a)*np.sin(b),np.cos(b)),axis=-1)
            index=np.arange(a.size).reshape(a.shape)[:-1,:-1].ravel()
            t=(index[:,None,None]+np.array([[0,385,386],[0,386,1]])).reshape(-1,3)
            ob=mesh(name,c+(v.reshape(-1,3)@rot.T)*(r+depth),t,mat)
            if mat!=iris:return
            u=b/angle
            hue=np.array([.40,.127,.026] if isdash else [.028,.245,.49])
            ray=rng.random(a.shape[1])[None,:]**1.5
            factor=(.5+.52*ray+.18*np.sin(a*49+u*2))*(.68-.47*np.sin(a))*np.clip((1-u)*6,0,1)
            colors=np.ones((*a.shape,4))
            colors[:,:,:3]=[.009,.005,.018]+hue*factor[...,None]
            attr=ob.data.color_attributes.new('Stroma','FLOAT_COLOR','POINT')
            attr.data.foreach_set('color',colors.astype('f').ravel())
        cap('Radial iris',.705,.001,iris)
        cap('Pupil',.528,.002,pupil)
        for x,y,q in [(-.256,.31,.118),(.29,-.13,.041)]:
            sphere('Window glint',c+rot@np.array([x,y,(1-x*x-y*y)**.5])*(r+.003),q*r,glint)
            o=bpy.context.object;o.visible_shadow=False;o.visible_diffuse=False;o.visible_glossy=False
def dash_head():
    offsets={'Plumage':[0,0,0],'Lightning':[-.054,.342,.872],'ArchL':[.34,.446,.758],'ArchR':[-.34,.419,.758]}
    for name,off in offsets.items():
        p,t=D.get(name)
        mesh(name,p+off,t,{'Plumage':orange,'Lightning':gold}.get(name,rust))
    with (dash/'down.bin').open('rb') as f:
        while header:=f.read(20):
            key,num=struct.unpack('<16sI',header);key=key.decode().rstrip(chr(0))
            rec=np.frombuffer(f.read(num*12),dtype=[('p','<i2',3),('n','i1',3),('v','i1',3)])
            if key not in offsets:continue
            p=rec['p']/20000.+offsets[key];n=rec['n']/127.;d=rec['v']/480.
            if key=='Plumage':
                mask=p[:,2]>-.33
                comb('Dash | cheek down',tangerine,p[mask],n[mask],d[mask]*.90,13,.00126,.012)
            elif key=='Lightning':
                comb('Dash | forelock',sun,p,n,d*.85,5,.00104,.004)
            else:comb(key+' | velvet',brow,p,n,d,5,.00087,.0026)
    for name in [q['name'] for q in D.g['nodes'] if 'mesh' in q and q['name'].startswith(('Bill','Edge','Rim','Inner','Gape','Nostril'))]:
        p,t=D.get(name,morph=[.44,.57,0] if name=='Gape' else [.57,0])
        low='Lower' in name or name=='BillTongue'
        if name!='Gape':p=p@np.array(Matrix.Rotation(.21 if low else -.052,3,'X')).T
        m=lower if low else bill
        if name.startswith(('Inner','Gape','Nostril')):m=palate
        if name=='BillTongue':m=tongue
        mesh(name,p+[0,-.245,.81],t,m)
    eyes(True)
def zip_head():
    offset=np.array([0,2.66,0])
    for key,cut,mat in [('skin',1.8,blue),('frame',0,frame),('beak',0,material('Tangerine keratin','ff8617',.39,.34,0,.11)),('tongue',0,tongue),('mouth',0,palate),('feather',3.25,blue)]:
        p,t=Z.get(key,cut)
        p-=offset
        if key=='frame':
            # Lift the inner corners to follow the slope of the upper mandible.
            x,y,z=p.T
            p[:,1]+=.012+.084*np.exp(-(x/.19)**4)*np.clip((.08-y)/.20,0,1)
            p[:,2]+=.031*np.exp(-(x/.215)**4)
        if key in ['beak','mouth','tongue']:
            p[:,1]-=.039
            p[:,0]*=.91
        mesh(key,p,t,mat)
        if key=='feather':
            roots,n=sample(p,t,18500)
            flow=unit(np.stack([roots[:,0]*1.6,np.ones(len(n)),-np.ones(len(n))*.33],1))
            comb('Zip | swept crest',sky,roots,n,unit(flow+.38*n)*.062,2,.00108,.0026)
    rec=np.fromfile(site/'fur.bin',dtype=[('p','<i2',3),('b','u1'),('w','u1'),('v','<i2',3),('ao','u1'),('s','u1'),('n','i1',3),('_','i1'),('c','u1',3),('_2','u1')])
    p=rec['p']/8191.75-offset
    mask=(p[:,1]>-.65)&(p[:,2]>-.28)
    p=p[mask];n=rec['n'][mask]/127.;d=rec['v'][mask]/65534.

    # Keep the glasses clear by shortening fibers that enter the eye opening.
    target=p+1.34*d
    gap=np.hypot(np.abs(target[:,0])-.253,target[:,1]-.008)
    fraction=np.where(target[:,2]>.49,np.clip((gap-.141)/.073,.19,1),1)
    comb('Zip | cheek down',sky,p,n,d*1.34*fraction[:,None],14,.00123,.009)
    eyes(False)
def dress(isdash):
    fac=1.206 if isdash else .974
    def fit(p):return (p-[0,2.75,0])*fac
    for key in ['hoodie','sleeve','pocket']:
        p,t=Z.get(key,1.35)
        mesh(key,fit(p),t,fleece)
    for part in cloth:
        p=fit(np.array(part['points']).reshape(-1,3))
        t=np.array(part['index']).reshape(-1,3)
        hood=part['name']=='Hood'
        if not hood:
            pt=p[:8].mean(0)
            p[:,2]+=fac*.048
            pt[2]+=fac*.043
            bpy.ops.mesh.primitive_torus_add(major_radius=.028*fac,minor_radius=.006*fac,major_segments=48,minor_segments=14,location=xyz(pt),rotation=(pi*.46,0,0))
            o=bpy.context.object
            o.name='Eyelet';o.parent=parent
            sc.collection.objects.unlink(o);collection.objects.link(o)
            o.data.materials.append(steel)
            o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),dtype=bool))
        mesh(part['name'],p,t,fleece if hood else cord)
        if hood:
            roots,n=sample(p,t,95000)
            mask=roots[:,2]>-.3
            roots=roots[mask];n=n[mask]
            flow=unit(n+rng.normal(0,.45,n.shape))
            comb('Brushed fleece',pile,roots,n,flow*.009,1,.00086,.001)
for isdash in (True,False):
    collection=group('Dash' if isdash else 'Zip')
    parent=None
    parent=link(collection.name+' | Portrait',None)
    parent.location=(-.99,0,.071) if isdash else (1.01,0,-.012)
    parent.rotation_euler=(.025,-.053,.111) if isdash else (.018,.055,-.108)
    parent.scale=(.85,)*3 if isdash else (1.,)*3
    if isdash:dash_head()
    else:zip_head()
    dress(isdash)
parent=None
collection=group('Softboxes')
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def area(name,loc,power,size,col):
    light=bpy.data.lights.new(name,'AREA')
    light.energy=power;light.shape='DISK';light.size=size;light.color=col
    obj=link(name,light);obj.location=loc;aim(obj,(0,0,0))
area('Silk key',(-3.5,-4,4.8),620,3.35,(1,.88,.75))
area('Cool fill',(4,-3,2.1),215,3.4,(.76,.9,1))
area('Crown rim',(.2,2.4,3.6),880,2.9,(1,.93,.82))
area('Edge',(-4,.98,1.3),225,1.9,(1,.9,.84))
area('Bounce',(-1,-3,-2),48,3,(1,.83,.71))
bg=mesh('Seamless',np.array([[-6,-6,-3],[6,-6,-3],[6,6,-3],[-6,6,-3]]),np.array([[0,1,2],[0,2,3]]),emit('Studio white','fffefa',3.1))
bg.visible_glossy=False
bg.visible_shadow=False
bg.visible_diffuse=False
sc.camera=link('Two shot',bpy.data.cameras.new('Portrait'))
sc.camera.location=(0,-9,.169)
aim(sc.camera,(0,0,.169))
sc.camera.data.type='ORTHO'
sc.camera.data.ortho_scale=4.13
sc.render.filepath=str(base/('study.png' if preview else 'Dash-Zip.png'))
if not preview:
    bpy.context.preferences.filepaths.save_version=0
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
            area.spaces.active.shading.color_type='MATERIAL'
    bpy.ops.wm.save_as_mainfile(filepath=str(base/'Dash and Zip Portrait.blend'),compress=True)
bpy.ops.render.render(write_still=True)
