"""Run in the Studio source, saving a separate layered, fully dressed character file."""
import builtins,bpy,bmesh,openvdb as vdb,numpy as np,sys,math,json,struct
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base.parent/'blender-bird'))
sys.path.insert(0,str(base))
import sculpt as S,face,performance
from sculpt import smin,ell,cap,step
sc=bpy.context.scene
sc.frame_set(1)
def col(name,par):
    c=bpy.data.collections.new(name);par.children.link(c);return c
def activate(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True);bpy.context.view_layer.objects.active=o
def add_legs(arm):
    # The animated ankles remain the controls. A midpoint and forward offset solve each knee.
    activate(arm)
    bpy.ops.object.mode_set(mode='EDIT')
    eb=arm.data.edit_bones
    def bone(name,head,tail,parent,deform=True):
        b=eb.new(name)
        b.head=head;b.tail=tail;b.parent=eb[parent];b.use_deform=deform
    for side,x in [('L',.36),('R',-.36)]:
        bone('hip'+side,(x,0,1.02),(x,0,1.14),'spine',False)
        bone('mid'+side,(x,0,1.02),(x,0,1.14),'spine',False)
        bone('knee'+side,(x,0,.72),(x,0,.84),'mid'+side,False)
        bone('thigh'+side,(x,0,1.02),(x,0,.72),'spine')
        bone('shin'+side,(x,0,.72),(x,0,.42),'knee'+side)
        bone('toes'+side,(x,-.23,.15),(x,-.56,.15),'foot'+side)
    bpy.ops.object.mode_set(mode='OBJECT')
    for side in 'LR':
        bones=arm.pose.bones
        c=bones['mid'+side].constraints.new('COPY_LOCATION');c.target=arm;c.subtarget='foot'+side;c.influence=.5
        # Knee starts at the hip, then the midpoint constraint moves it halfway to the foot.
        bones['knee'+side].location.y=.30
        for part,to in [('thigh','knee'),('shin','foot')]:
            c=bones[part+side].constraints.new('STRETCH_TO');c.target=arm;c.subtarget=to+side
            c.rest_length=.30;c.volume='NO_VOLUME';c.keep_axis='SWING_Y'
        for k in ('hip','mid','knee'):arm.data.bones[k+side].hide=True
HALVES=[('clav','spine','sh'),('elbow','sh','el'),('wrist','el','ha'),('hipBend','spine','thigh'),('kneeBend','thigh','shin'),('ankleBend','shin','foot')]
def add_halves(arm):
    """A joint that turns halfway between its neighbours. It keeps shoulders, hips and necks round where two bones alone would pinch."""
    todo=[(h+k,a if a=='spine' else a+k,b+k) for k in 'LR' for h,a,b in HALVES]+[('neck','spine','head')]
    activate(arm);bpy.ops.object.mode_set(mode='EDIT');eb=arm.data.edit_bones
    for name,a,b in todo:
        q=eb.new(name);q.head=eb[b].head;q.tail=eb[b].tail;q.roll=eb[b].roll;q.length*=.6;q.parent=eb[a];q.use_deform=True
    bpy.ops.object.mode_set(mode='OBJECT')
    for name,a,b in todo:
        pb=arm.pose.bones[name]
        for kind in ('COPY_LOCATION','COPY_ROTATION'):
            c=pb.constraints.new(kind);c.target=arm;c.subtarget=b;c.influence=.5;c.name='Halfway to '+b
        arm.data.bones[name].hide=True
def soften(o,w,z):
    """Spread the weights over a wider band at shoulders and hips, then hand the middle of each band to its halfway joint."""
    me=o.data;e=np.empty(len(me.edges)*2,np.int32);me.edges.foreach_get('vertices',e);e=e.reshape(-1,2)
    names=list(w);J=np.stack([w[k] for k in names],1);p=points(me);ax=np.abs(p[:,0]);V=len(p)
    mask=np.maximum(step(1.40,1.62,z)*step(2.24,2.06,z)*step(.36,.50,ax)*step(.98,.86,ax),step(.62,.78,z)*step(1.32,1.12,z)*step(.70,.60,ax))[:,None]
    deg=np.bincount(e.ravel(),minlength=V)[:,None]
    for _ in range(26):
        m=np.zeros_like(J)
        for i in range(J.shape[1]):m[:,i]=np.bincount(e[:,0],J[e[:,1],i],V)+np.bincount(e[:,1],J[e[:,0],i],V)
        J+=.6*mask*(m/deg-J)
    w={k:J[:,i].copy() for i,k in enumerate(names)}
    for h,a,b in [(h+k,a if a=='spine' else a+k,b+k) for k in 'LR' for h,a,b in HALVES]+[('neck','spine','head')]:
        mid=2*np.minimum(w[a],w[b])*(.85);w[a]=w[a]-mid/2;w[b]=w[b]-mid/2;w[h]=mid
    return w
def driver(obj,prop,arm,targets,expr,index=None):
    fc=obj.driver_add(prop) if index is None else obj.driver_add(prop,index)
    d=fc.driver;d.type='SCRIPTED'
    for key,pair in targets.items():
        v=d.variables.new();v.name=key
        if isinstance(pair,str):
            v.type='SINGLE_PROP';t=v.targets[0];t.id=arm;t.data_path='["'+pair+'"]'
        else:
            v.type='LOC_DIFF'
            for t,part in zip(v.targets,pair):t.id=arm;t.bone_target=part
    d.expression=expr
def leg_controls(arm):
    for side in 'LR':
        pb=arm.pose.bones
        # knee's local Z axis faces the front of the bird.
        driver(pb['knee'+side],'location',arm,{'span':('hip'+side,'foot'+side)},'min(.21,max(.018,.046+(.79-span)*.62))',2)
        pb['toes'+side].rotation_mode='XYZ'
        driver(pb['toes'+side],'rotation_euler',arm,{'span':('hip'+side,'foot'+side)},'min(.14,max(0,(.78-span)*.49))',0)
        d=pb['toes'+side].id_data.animation_data.drivers[-1].driver
        v=d.variables.new();v.name='q';v.type='SINGLE_PROP';v.targets[0].id=arm;v.targets[0].data_path=f'pose.bones["foot{side}"].rotation_quaternion[1]'
        d.expression='min(.5,max(-.2,1.5*q+min(.14,max(0,(.78-span)*.49))))'
def bind_space(x,z):
    # Separate the upper arms from the ribcage for meshing. Restore the arm centers after weighting.
    return x-np.sign(x)*.195*step(1.974,1.69,z)*step(.94,1.34,z)
def arms(x,y,z):
    a,o,f=S.arm(bind_space(x,z),y,z)
    upper=cap(a,o,f,(.016,0,0),(.51,0,0),.184,.153)
    lower=cap(a,o,f,(.51,0,0),(1.054,0,0),.153,.092)
    return smin(smin(upper,lower,.05),S.hand(bind_space(x,z),y,z),.046)
def torso(x,y,z,zip):
    # Round crop and tapered pelvis stay inside the waist. Neck overlaps Dash's articulated face.
    d=ell(x,y,z,(0,.008,1.54),(.717,.664,.73))
    if not zip:
        # The chest rolls in below the chin. A slim neck stays hidden inside the head,
        # so the chin down always hangs in front of it.
        d=smin(d,ell(x,y,z,(0,.02,1.76),(.690,.565,.36)),.12)
        d=smin(d,ell(x,y,z,(0,.026,1.126),(.557,.477,.375)),.22)
        return smin(d,ell(x,y,z,(0,.02,2.12),(.30,.27,.33)),.07)
    d=smin(d,ell(x,y,z,(0,.015,1.89),(.660,.625,.57)),.20)
    d=smin(d,ell(x,y,z,(0,.026,1.126),(.557,.477,.375)),.22)
    return smin(d,S.smax(S.body(x,y,z),2.09-z,.09),.203)
def form(x,y,z,zip):
    ax=np.abs(x)
    d=smin(torso(x,y,z,zip),arms(x,y,z),.046)
    leg=cap(ax,y,z,(.33,0,1.013),(.36,0,.36),.249,.098)
    d=smin(d,leg,.215)   # thighs flow out of the belly
    u,v,w=S.foot(x,y,z)
    heel=ell(u,v,w,(0,-.12,.135),(.118,.185,.135))   # slim ankle over a rounded heel
    pad=ell(u,v,w,(0,.03,.125),(.160,.235,.118))
    foot=smin(heel,pad,.05)
    for i in [-1,0,1]:
        digit=cap(u,v,w,(i*.080,.13,.105),(i*.172,.405-.070*abs(i),.093),.068,.090)   # separate, rounded bird toes
        foot=smin(foot,digit,.024)
    return smin(d,foot,.093)
def body_mesh(label,c,zip):
    # Evaluate in slices. Keep the toes, palm and four feather digits in one closed field.
    lows=np.array([-1.36,-.84,-.09])
    pitch=.017
    ranges=[np.arange(v,high,pitch) for v,high in builtins.zip(lows,[1.36,.84,3.55 if zip else 2.75])]
    x,y,z=ranges
    data=np.empty((len(x),len(y),len(z)),np.float32)
    for start in range(0,len(z),8):
        data[:,:,start:start+8]=form(x[:,None,None],y[None,:,None],z[None,None,start:start+8],zip)
    g=vdb.FloatGrid(.09);g.gridClass=vdb.GridClass.LEVEL_SET
    g.copyFromArray(data.clip(-.09,.09))
    p,t,q=g.convertToPolygons(isovalue=0,adaptivity=.014)
    p=p*pitch+lows
    faces=t[:,::-1].tolist()+q[:,::-1].tolist()
    me=bpy.data.meshes.new(label+' | seamless skin')
    me.from_pydata(p.tolist(),[],faces);me.update()
    o=bpy.data.objects.new(label+' | Body',me);c.objects.link(o)
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    assert not any(not e.is_manifold for e in bm.edges)
    assert bm.calc_volume()>0
    bm.to_mesh(me);bm.free()
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),dtype=bool))
    print(label,'manifold',len(me.vertices),len(me.polygons),flush=True)
    return o
def points(me):
    p=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',p)
    return p.reshape(-1,3).astype(float)
def group(o,name,values):
    gr=o.vertex_groups.get(name) or o.vertex_groups.new(name=name)
    q=np.rint(np.clip(values,0,1)*255)
    for val in np.unique(q[q>0]):gr.add(np.flatnonzero(q==val).tolist(),float(val)/255,'REPLACE')
    return gr
def weights(p,zip):
    x,y,z=p.T
    a,o,f=S.arm(bind_space(x,z),y,z)
    A=step(.061,-.061,arms(x,y,z)-torso(x,y,z,zip))*step(-.15,.18,a)*step(.625,.76,np.abs(x))
    A=A*(1-step(.50,.42,z)*step(.02,.06,arms(x,y,z)))   # toes reach out as far as the arms do
    L=step(1.21,.721,z)*(1-A)*(.5+.5*step(.015,.26,np.abs(x)))
    H=step(1.946,2.46,z)*(1-A)
    weights={'head':H,'spine':1-H-A-L}
    best=np.stack([S.finger(a,o,f,i) for i in range(4)])
    ids=best.argmin(0)
    for sd,m in [('L',x>0),('R',x<=0)]:
        def assign(name,wt):weights[name]=wt*m
        used=np.zeros_like(a)
        for i,(b,h,da,df,l,r) in enumerate(S.FINGERS):
            t=((a-b)*da+(f-h)*df)/l
            amt=A*step(-.22,.12,t)*(ids==i)*step(.05,0,best[i])
            end=step(.34,.62,t)
            assign(f'f{sd}{i}a',amt*(1-end));assign(f'f{sd}{i}b',amt*end);used+=amt
        wrist=step(.98,1.14,a);elbow=step(.36,.68,a)
        assign('ha'+sd,(A-used)*wrist)
        assign('el'+sd,(A-used)*(1-wrist)*elbow)
        assign('sh'+sd,(A-used)*(1-wrist)*(1-elbow))
        knee=step(.84,.6,z);ankle=step(.54,.31,z)
        toes=step(.08,.30,S.foot(x,y,z)[1]) * step(.36,.21,z)
        assign('thigh'+sd,L*(1-knee))
        assign('shin'+sd,L*knee*(1-ankle))
        assign('foot'+sd,L*ankle*(1-toes))
        assign('toes'+sd,L*ankle*toes)
    assert np.allclose(sum(weights.values()),1,atol=.001)
    return weights

def export_body(label,o,w,colors):
    # Compact skin data for the interactive studio. Same bind positions and weights as Blender.
    p=points(o.data);me=o.data
    tri=np.empty(len(me.polygons)*3,np.int32);me.loops.foreach_get('vertex_index',tri)
    a=np.stack(list(w.values()),1)
    j=np.argsort(-a,axis=1)[:,:4]
    v=np.take_along_axis(a,j,1);v=v/v.sum(1,keepdims=True)
    header=json.dumps(dict(vertices=len(p),bones=list(w),indices=len(tri))).encode()
    header+=b' '*(-len(header)%4)
    with open(base/(label+'.body'),'wb') as f:
        f.write(struct.pack('<I',len(header)));f.write(header)
        f.write((p[:,[0,2,1]]*[1,1,-1]).astype('<f4').tobytes())
        f.write(j.astype('u1').tobytes());f.write(np.round(v*255).astype('u1').tobytes())
        f.write(colors.astype('u1').tobytes());f.write(tri.astype('<u4').tobytes())
def skin(label,o,arm):
    zip=label=='Zip'
    p=points(o.data);x,y,z=p.T
    w=weights(p,zip)
    A=sum(v for k,v in w.items() if k.startswith(('shL','shR','el','ha','fL','fR')))
    x[:]=x+(bind_space(x,z)-x)*A
    o.data.vertices.foreach_set('co',p.astype('f').ravel())
    o.data.update()
    o.parent=arm
    mod=o.modifiers.new('Feathered body | joint weights','ARMATURE');mod.object=arm
    smooth=o.modifiers.new('Soften bent joints','CORRECTIVE_SMOOTH')
    smooth.iterations=7;smooth.factor=.62;smooth.smooth_type='LENGTH_WEIGHTED'
    smooth.vertex_group=group(o,'Joint folds',step(.35,.57,z)*step(2.19,1.86,z)).name
    # Small cream bib and warm ochre feet.
    bib=step(1.06,.80,np.hypot(x/.50,(z-(1.543 if zip else 1.46))/(.596 if zip else .53)))*step(-.1,-.32,y)
    toes=step(.43,.36,z)
    tint=np.stack([bib,toes,face.mouth(p,1.0)*1. if zip else 0*x,0*x+1],1)
    w=soften(o,w,z)
    if zip:
        chin=face.jaw_share(p);w['jaw']=w['head']*chin;w['head']=w['head']*(1-chin)
    export_body(label,o,w,tint*255)
    for k,val in w.items():
        assert k in arm.data.bones,k
        group(o,k,val)
    mat=bpy.data.materials.new(label+' | Breast and feet')
    mat.use_nodes=True
    hi=np.array([.92,.205,.014] if not zip else [.016,.313,.734])
    mid=np.array([1,.634,.228] if not zip else [.32,.775,1.])
    color=(hi+(mid-hi)*bib[:,None])*(.55 if zip else 1)   # deep between Zip's feathers, bright under fur like Dash's head
    color+=(np.array([1.,.304,.029])-color)*toes[:,None]
    if zip:color[face.mouth(p,1.0)]=(.060,.005,.009)   # inside the beak
    ca=o.data.color_attributes.new('Down','FLOAT_COLOR','POINT')
    ca.data.foreach_set('color',np.c_[color,x*0+1].astype('f').ravel())
    nt=mat.node_tree;vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Down';vc.location=(-320,80)
    sh=nt.nodes.get('Principled BSDF')
    nt.links.new(vc.outputs[0],sh.inputs['Base Color'])
    sh.inputs['Roughness'].default_value=.85
    sh.inputs['Specular IOR Level'].default_value=.15
    # Feet have fine pebbled skin, not smooth rubber.
    co_=nt.nodes.new('ShaderNodeTexCoord');vo=nt.nodes.new('ShaderNodeTexVoronoi');vo.inputs['Scale'].default_value=46
    bu=nt.nodes.new('ShaderNodeBump');bu.inputs['Distance'].default_value=.006;bu.inputs['Strength'].default_value=.55 if zip else .2
    nt.links.new(co_.outputs['Object'],vo.inputs['Vector']);nt.links.new(vo.outputs['Distance'],bu.inputs['Height']);nt.links.new(bu.outputs[0],sh.inputs['Normal'])
    sh.inputs['Subsurface Weight'].default_value=.10;sh.inputs['Subsurface Scale'].default_value=.05
    mat.diffuse_color=(*hi,1)
    o.data.materials.append(mat)
    o.shape_key_add(name='Basis')
    k=o.shape_key_add(name='Insole compression')
    high=p.copy()
    high[:,2]+=.145*step(.403,.05,z)*(.76+.24*step(-.34,.03,y))
    high[:,1]+=.17*step(-.19,-.55,y)*toes
    high[:,0]=np.sign(x)*(.37+(np.abs(x)-.37)*(1-.50*toes))
    # Toes lie flat and close together inside the shoe.
    front=toes*step(.02,-.16,y)
    high[:,2]+=(.215+(z-.10)*.22-high[:,2])*front
    k.data.foreach_set('co',high.astype('f').ravel())
    driver(k,'value',arm,{'on':'Sneakers'},'on')
    seat=p.copy()
    seat[:,2]+=.159*step(.245,.06,np.abs(x))*step(1.14,.75,z)
    seat[:,1]*=1-.10*step(1.18,.86,z)*step(.62,.83,z)
    k=shape(o,'Waistband and gusset clearance',seat)
    driver(k,'value',arm,{'on':'Shorts'},'on')
    # Soft padding seen without clothes. Each garment presses its own part flat (matches skin.js).
    nor=np.empty(len(p)*3,'f');o.data.vertices.foreach_get('normal',nor);nor=nor.reshape(-1,3)
    H=sum(v for k,v in w.items() if k.startswith(('ha','fL','fR')))
    bell=lambda c,s:np.exp(-((z-c)/s)**2)
    trunk=(.190*bell(1.08,.38)+.045*bell(1.72,.24)+.050*step(.78,.60,z))*step(.27,.41,z)
    trunk*=(1-.62*step(.27,.10,np.abs(x))*step(.98,.76,z))*(1-A)
    above=step(1.15,1.32,z)
    for key,amount,garment in [('Plush chest and arms',trunk*above+.056*np.clip(A-H,0,1)*step(.60,.90,np.abs(x)),'Hoodie'),('Plush belly and legs',trunk*(1-above),'Shorts')]:
        k=shape(o,key,p+nor*amount[:,None])
        driver(k,'value',arm,{'on':garment},'1-on')
    # Expand chest under the ribcage. Use the same signal on fitted layers.
    breath(o,arm)
def roots(o,arm,per_area,rng):
    """Random points on the resting skin, with the joints that carry each one."""
    bpy.context.view_layer.update()
    ev=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=ev.to_mesh();m.calc_loop_triangles()
    V=len(m.vertices);p=points(m)
    nor=np.empty(V*3,'f');m.vertices.foreach_get('normal',nor);nor=nor.reshape(-1,3)
    tri=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('vertices',tri);tri=tri.reshape(-1,3)
    ev.to_mesh_clear()
    a,b,d=p[tri[:,0]],p[tri[:,1]],p[tri[:,2]]
    area=np.linalg.norm(np.cross(b-a,d-a),axis=1)/2
    t=rng.choice(len(tri),int(area.sum()*per_area),p=area/area.sum())
    u,v=rng.random((2,len(t)));f=u+v>1;u[f]=1-u[f];v[f]=1-v[f]
    W=np.c_[1-u-v,u,v];ids=tri[t]
    names=[g.name for g in o.vertex_groups if g.name in arm.data.bones];slot={o.vertex_groups[k].index:i for i,k in enumerate(names)}
    joints=np.zeros((V,len(names)))
    for v_ in o.data.vertices:
        for g in v_.groups:
            if g.group in slot:joints[v_.index,slot[g.group]]=g.weight
    mix=lambda k:(k[ids]*W[:,:,None]).sum(1)
    N=mix(nor);N/=np.linalg.norm(N,axis=1)[:,None]
    return mix(p),N,mix(joints),names
def comb(P,N,arms,stray,out,rng):
    """Lay each strand or feather down along the skin, lifted a little."""
    j=rng.random((len(P),3))-.5
    D=np.c_[np.tanh(P[:,0]/.20)*.16*(1-arms)+stray*j[:,0],stray*j[:,1],-1+.6*stray*j[:,2]]
    # Where the skin faces up, on shoulders and under the chin, the coat falls away from the neck.
    away=np.c_[P[:,0],P[:,1]*(1-.6*arms),0*P[:,0]];away/=np.maximum(np.linalg.norm(away,axis=1),.05)[:,None]
    D+=away*(1.5*np.clip(N[:,2],0,1)*step(1.2,1.6,P[:,2]))[:,None]
    # Neighbours lean together in small locks.
    q=P*[1,1,.7];D+=.34*stray*np.c_[np.sin(31*q[:,0]+17*q[:,2])+np.sin(23*q[:,1]-29*q[:,2]),np.sin(27*q[:,1]+19*q[:,0]),.4*np.sin(37*q[:,0]-21*q[:,1])]
    D-=N*(D*N).sum(1)[:,None];D/=np.linalg.norm(D,axis=1)[:,None]
    D+=N*(out+.55*stray*j[:,2:3]);D/=np.linalg.norm(D,axis=1)[:,None]
    side=np.cross(D,N);side/=np.linalg.norm(side,axis=1)[:,None]
    return D,side,np.cross(side,D)
def rooted(name,o,arm,c,co,colr,faces,mat,joints,names,N,garment,tuck=False,breathe=True):
    """One coat piece. co is (roots, vertices each, 3), and all of a piece follows the joints at its own root."""
    n,k=co.shape[:2]
    me=bpy.data.meshes.new(name)
    me.from_pydata(co.reshape(-1,3).tolist(),[],[f for h in faces for f in (np.array(h)+k*np.arange(n)[:,None]).tolist()])
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    ca=me.color_attributes.new('Vane','FLOAT_COLOR','POINT')
    q=colr.reshape(-1,3);ca.data.foreach_set('color',np.c_[q,np.ones(len(q))].astype('f').ravel())
    me.materials.append(mat)
    ob=bpy.data.objects.new(name,me);c.objects.link(ob);ob.matrix_world=o.matrix_world
    for h,key in enumerate(names):
        q=np.rint(joints[:,h]*255)
        if q.max()<1:continue
        g=ob.vertex_groups.new(name=key)
        for val in np.unique(q[q>0]):g.add((np.flatnonzero(q==val)[:,None]*k+np.arange(k)).ravel().tolist(),float(val)/255,'REPLACE')
    ob.modifiers.new('Joints at the root','ARMATURE').object=arm
    if breathe:breath(ob,arm)
    if tuck:driver(shape(ob,'Tucked into the hoodie',(co-N[:,None]*.035).reshape(-1,3)),'value',arm,{'on':'Hoodie'},'on')
    if garment:
        for prop in ('hide_render','hide_viewport'):driver(ob,prop,arm,{'on':garment},'on')
    return ob
def coat_material(name,colour,rough):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    nt=mat.node_tree;sh=nt.nodes.get('Principled BSDF');vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='Vane'
    nt.links.new(vc.outputs[0],sh.inputs['Base Color']);sh.inputs['Roughness'].default_value=rough
    sh.inputs['Specular IOR Level'].default_value=.1;sh.inputs['Sheen Weight'].default_value=.1
    mat.diffuse_color=(*colour,1)
    return mat
def fur_coat(label,o,arm,c):
    """The strands on Dash's head, carried over the body: same width, colours and material."""
    rng=np.random.default_rng(20261231)
    P,N,J,names=roots(o,arm,27000,rng)
    x,y,z=P.T;A=step(.04,.12,S.arm(x,y,z)[0])*(np.abs(x)>.5)
    A=np.where((z<.52)&(np.abs(x)<.82),0,A)   # outer toes reach out as far as the arms do
    H=J[:,[i for i,k in enumerate(names) if k.startswith(('ha','fL','fR'))]].sum(1)
    foot=(z<.40)&(A<.5)
    keep=(z>.03)&(z<2.30)
    P,N,J,A,H,foot=(k[keep] for k in (P,N,J,A,H,foot));x,y,z=P.T;n=len(P)
    D,side,up=comb(P,N,A,.45,.42,rng)
    rn=lambda:rng.random(n)
    pale=step(1.10,.76,np.hypot(x/.50,(z-1.46)/.53)+(rn()-.5)*.20)*step(-.05,-.25,y)*(1-A)
    tips=step(.55,1,H)
    L=(.112*(1-A)+.084*A+.022*pale+.050*(1-A)*step(.62,.44,z)+.045*A*step(1.42,1.02,z)*(1-tips))*(1-.45*tips)*(.74+.5*rn())
    L*=1-(1-A)*step(.56,.43,z)*(.15+.60*rn())   # the leg thins out into the foot instead of ending in a hem
    L=np.where(foot,(.016+.014*rn())*(1+1.4*step(.30,.39,z)*rn()),L)
    wide=np.where(foot,.0028,.0040)/2
    # Two quads and a tip, curved like the strands on the head.
    T=np.array([0,0,.55,.55,1]);X=np.array([-1,1,-.75,.75,0])
    co=P[:,None]+D[:,None]*(L[:,None]*T)[:,:,None]+side[:,None]*(wide[:,None]*X)[:,:,None]+N[:,None]*(L[:,None]*.6*T*(1-T)-.003)[:,:,None]
    orange=np.array([1.08,.178,.040]);cream=np.array([1.,.66,.34])
    base=orange+(cream-orange)*pale[:,None]
    base[foot]=(1.05,.42,.075)
    base*=(.86+.28*rn())[:,None]
    shade=np.where(foot[:,None],[.80,.80,.92,.92,1.],np.where(pale[:,None]>.5,[.74,.74,.92,.92,1.],[.62,.62,.90,.90,1.06]))
    colr=base[:,None]*shade[:,:,None]
    mat=bpy.data.materials['Strands Plumage'].copy();mat.name=label+' | Body fur'   # the head's own fur material
    for k in mat.node_tree.nodes:
        if k.type=='VERTEX_COLOR':k.layer_name='Vane'
    hand=H>.45;arm_=A>.5
    collar=(z>1.83)&(np.abs(x)<.50)&~arm_
    zone=np.select([hand,collar,arm_|(z>1.16),z>.60],[0,1,2,3],4)
    for i,(name,garment) in enumerate([('Hand',None),('Collar',None),('Chest and arm','Hoodie'),('Hip and leg','Shorts'),('Ankle and foot','Sneakers')]):
        q=zone==i
        rooted(label+' | '+name+' fur',o,arm,c,co[q],colr[q],[(0,1,2),(2,1,3),(2,3,4)],mat,J[q],names,N[q],garment,name=='Collar')
    print(label,n,'body strands',flush=True)
def feather_coat(label,o,arm,c):
    """Small feathers laid like roof tiles, coloured and shaped like the coat on the head."""
    rng=np.random.default_rng(20261231)
    P,N,J,names=roots(o,arm,12000,rng)
    A=S.arm(*P.T)[0];arms=step(.04,.12,A)*(np.abs(P[:,0])>.5)
    keep=(P[:,2]>.40)&(J[:,[i for i,k in enumerate(names) if k.startswith(('ha','fL','fR'))]].sum(1)<.62)&((P[:,2]<2.32+.08*np.sin(9*P[:,0])+.10*(rng.random(len(P))-.5))|((P[:,1]>-.12)&(P[:,2]<2.50)))
    P,N,arms,J=P[keep],N[keep],arms[keep],J[keep]
    # Even spacing is what makes feathers look laid.
    gap=.040;cells={};pick=[]
    for i,q in enumerate(P):
        k=tuple(np.floor(q/gap).astype(int));near=False
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                for dz in (-1,0,1):
                    for h in cells.get((k[0]+dx,k[1]+dy,k[2]+dz),()):
                        if ((P[h]-q)**2).sum()<gap*gap:near=True
        if not near:cells.setdefault(k,[]).append(i);pick.append(i)
    P,N,arms,J=P[pick],N[pick],arms[pick],J[pick];n=len(P)
    D,side,up=comb(P,N,arms,.12,.17,rng)
    throat=step(2.02,2.24,P[:,2])*(P[:,1]<-.12)   # smaller and slimmer, until they are the feathers of the head
    L=(.112+.050*rng.random(n))*(1-.12*arms)*(1-.18*throat)*(1-.36*(1-arms)*step(.66,.44,P[:,2]))
    # A pointed blade with a raised quill: five rows of three.
    rows=np.array([0,.25,.52,.80,1.]);wide=np.array([.10,.32,.37,.24,.0])
    T=np.repeat(rows,3);X=np.tile([-1,0,1],5);B=np.repeat(wide,3)
    co=P[:,None]+D[:,None]*(L[:,None]*T)[:,:,None]+side[:,None]*((L*(1-.45*throat))[:,None]*B*X)[:,:,None]
    co+=up[:,None]*(L[:,None]*(.10*B*(1-np.abs(X))+.10*T*(1-T)))[:,:,None]+N[:,None]*.004
    r=np.hypot(P[:,0]/.50,(P[:,2]-1.543)/.596)+(rng.random(n)-.5)*.13
    pale=step(1.03,.93,r)*step(-.05,-.25,P[:,1])*(1-arms)
    blue=np.array([.010,.40,.96]);white=np.array([.55,.84,1.])
    base=(blue+(white-blue)*pale[:,None])*(.78+.40*rng.random(n))[:,None]
    shade=np.interp(T,[0,.3,.8,1],[.20,.42,.86,1])
    colr=base[:,None]*shade[None,:,None]
    mat=coat_material(label+' | Body feathers',blue,.86)
    z=P[:,2];arm_=arms>.5
    collar=(z>1.83)&~arm_&(((z<2.16)&(np.abs(P[:,0])<.50))|((z>=2.16)&(P[:,1]<-.12)))
    zone=np.where(collar,0,np.where(arm_|(z>1.16),1,np.where(z>.60,2,3)))
    quad=[[3*k+h,3*k+h+1,3*k+h+4,3*k+h+3] for k in range(4) for h in range(2)]
    for i,(name,garment) in enumerate([('Collar',None),('Chest and arm','Hoodie'),('Hip and leg','Shorts'),('Ankle','Sneakers')]):
        q=zone==i
        rooted(label+' | '+name+' feathers',o,arm,c,co[q],colr[q],quad,mat,J[q],names,N[q],garment,name=='Collar')
    print(label,n,'body feathers',flush=True)
def wing_feathers(label,arm,c):
    """The fan on each hand of the live bird (wings in blender-bird/bird.js), fully open: flight feathers under shorter coverts.
    Dash's turn from orange to gold. Zip's are his deep and sky blues."""
    arm['Wings']=True;arm['Wing spread']=1.
    rng=np.random.default_rng(7)
    unit=lambda v:v/np.linalg.norm(v)
    orange=np.array([1.04,.178,.020]);gold=np.array([1.,.479,.0048])
    if label=='Zip':dye={True:([.003,.227,.775],[.011,.418,.965]),False:([.005,.332,.888],[.036,.552,1.])}
    else:dye={True:(orange+(gold-orange)*.16,(orange+(gold-orange)*.88)*(1,1,.5)),False:(orange*.86,(orange+(gold-orange)*.30)*(1,1,.5))}
    mat=coat_material(label+' | Wing feathers',dye[True][1],.62)
    t=np.linspace(0,1,45);X=np.array([-1,-.66,-.30,-.05,.05,.30,.66,1]);nt_,nx=len(t),len(X)
    quad=[[nx*a+b,nx*a+b+1,nx*a+b+nx+1,nx*a+b+nx] for a in range(nt_-1) for b in range(nx-1)]
    fan=[]
    for i in range(8):
        u=i/7;fan.append((u,.74-.34*u**1.6-.06*(i==0),.082,.006 if i%2 else -.002,.16-.26*u,-.045+.13*u,True))
    for face in (1,-1):
        for i in range(7):
            u=i/6;fan.append((u,.36-.11*u,.068,face*(.040+.004*(i%2)),.10-.22*u,-.045+.11*u,False))
    for side_,k in [('L',1),('R',-1)]:
        hand=np.array(arm.data.bones['ha'+side_].head_local)
        d=unit(np.array([.35,-1,0],float)*[k,1,1]);o=unit(np.array([1,.35,0])*[k,1,1])
        q=-o;across=np.cross(d,q)*k
        web=lambda v:np.stack([v[...,0],-v[...,2],v[...,1]],-1)
        verts=[];cols=[];bends=[];folded=[]
        for u,L,wide,off,start,side,flight in fan:
            rough=rng.random((nt_,nx))-.5
            def blade(op,L=L):
                ang=(-.26+1.42*u)*op*(1 if flight else .92)+.05*(1-op);cs,sn=np.cos(ang),np.sin(ang)
                L=L*(.24+.76*min(1,op*1.15));bow=.10*L*t*t*op
                mid=d*(start*(.5+.5*op)+.06+L*t*cs-bow*sn)[:,None]+across*(side*(.4+.6*op)+L*t*sn+bow*cs)[:,None]+q*(off+.07*L*t*t)[:,None]
                tan=np.gradient(mid,axis=0);tan/=np.linalg.norm(tan,axis=1)[:,None]
                sd=np.cross(tan,q);sd/=np.linalg.norm(sd,axis=1)[:,None];up=np.cross(sd,tan)
                f=np.maximum(0,(t-.60)/.40)
                W=wide*(.55+.45*op)*(.10+.90*step(0,.34,t))*np.sqrt(np.maximum(0,1-f*f))
                # Barbs: fine slanted ridges in tone, and an edge that is not quite clean.
                edge=1+.035*rough*(np.abs(X)>.9)
                lean=np.where(X>0,1.14,.80)
                co=mid[:,None]+sd[:,None]*(W[:,None]*X*lean*edge)[:,:,None]-up[:,None]*(X*X*W[:,None]*.30)[:,:,None]
                co+=up[:,None]*(.007*(1-t)[:,None]*(np.abs(X)<.1))[:,:,None]   # raised quill
                return co
            co=blade(1.);folded.append(web(blade(.04)))
            base,tip=(np.array(k_) for k_ in dye[flight])
            col=base+(tip-base)*step(.05,.80,t)[:,None]
            tone=(.50+.52*step(0,.38,t))[:,None]*(1+.17*np.sin(110*t[:,None]-7*np.abs(X)))*(.72+.14*rng.random())
            tone=tone*np.where(np.abs(X)<.1,1.35,1)
            verts.append(web(co));cols.append(col[:,None]*tone[:,:,None])
            bends.append(web(q)[None,None]*(L*.34*t*t)[:,None,None]*np.ones((1,nx,1)))
        n=len(fan);co=np.stack(verts).reshape(n,-1,3)+hand;bend=np.stack(bends).reshape(-1,3)
        ob=rooted(label+' | Wing '+side_,bpy.data.objects[label+' | Body'],arm,c,co,np.stack(cols).reshape(n,-1,3),quad,mat,np.ones((n,1)),['ha'+side_],None,None,breathe=False)
        shape(ob,'Follow through',co.reshape(-1,3)+bend).slider_min=-1
        k_=shape(ob,'Fold',np.stack(folded).reshape(-1,3)+hand);k_.slider_min=-.2;driver(k_,'value',arm,{'open':'Wing spread'},'(1-open)/.96')
        for prop in ('hide_render','hide_viewport'):driver(ob,prop,arm,{'on':'Wings'},'1-on')
        # Fingers fold into a palm under the open wing, as in the live bird.
        for i in range(4):
            con=arm.pose.bones[f'f{side_}{i}a'].constraints.new('LIMIT_SCALE');con.name='Folded under the wing'
            for ax in 'xyz':setattr(con,'use_max_'+ax,True);setattr(con,'max_'+ax,.15 if i==3 else .38)
            con.owner_space='LOCAL';driver(con,'influence',arm,{'on':'Wings','open':'Wing spread'},'on*min(1,max(0,(open-.15)/.65))')
def wing_motion(arm,frames,offset):
    """Wings trail the hands a little: a spring at 120 Hz, stored as editable keys."""
    for sd in 'LR':
        ob=bpy.data.objects.get(arm.name.split(' |')[0]+' | Wing '+sd)
        if not ob:continue
        k=ob.data.shape_keys.key_blocks['Follow through'];pos=vel=0;last=None;speed=0
        for frame in range(1,sc.frame_end+1):
            m=np.array(frames[max(0,frame-1-offset)]['bones']['ha'+sd]).reshape(4,4).T
            h=m[:3,3];v=0 if last is None else float((h-last)@m[:3,:3]@unit_palm(sd))*30
            vel+=np.clip((speed-v)*3,-6,6);last=h;speed=v
            for _ in range(4):vel-=(150*pos+13*vel)/120;pos+=vel/120
            k.value=max(-1,min(1,pos));k.keyframe_insert('value',frame=frame)
def unit_palm(sd):
    v=-np.array([1,.35,0],float)*[1 if sd=='L' else -1,1,1];return v/np.linalg.norm(v)
def shape(o,key,new):
    if not o.data.shape_keys:o.shape_key_add(name='Basis')
    k=o.shape_key_add(name=key)
    k.data.foreach_set('co',new.astype('f').ravel())
    return k
def breath(o,arm):
    p=points(o.data);x,y,z=p.T
    radial=step(1.02,1.45,z)*step(2.22,1.9,z)*step(.85,.57,np.abs(x))
    p[:,:2]*=1+.024*radial[:,None]
    k=shape(o,'Ribcage',p)
    driver(k,'value',arm,{},'.5+.5*sin(frame*.09)')
def setup():
    birds=[]
    for label in ('Dash','Zip'):
        c=bpy.data.collections[label+' | character']
        arm=bpy.data.objects[label+' | skeleton']
        arm.data.pose_position='REST'
        parts=list(c.objects)
        for o in parts:
            if o.name.split('.')[0] in ('skin','leg'):bpy.data.objects.remove(o,do_unlink=True)
        layers={key:col(label+' | '+key,c) for key in ['Hoodie','Shorts','Sneakers']}
        for key in layers:arm[key]=True
        for o in list(c.objects):
            key=o.name.split('.')[0]
            layer=None
            if key in ('hoodie','pocket','sleeve','rib','Hood','Pocket label','Pocket stitch','Embroidered bolt','Drawcord grommet','Cord1','Cord-1','Tip1','Tip-1'):layer='Hoodie'
            elif key in ('shorts','thread','metal'):layer='Shorts'
            elif key in ('white','sole','lace','Eyelet','Eyestay piping','Speed embroidery','Tongue tab'):layer='Sneakers'
            if layer:
                c.objects.unlink(o);layers[layer].objects.link(o)
                for prop in ('hide_render','hide_viewport'):driver(o,prop,arm,{'on':layer},'1-on')
        add_legs(arm);leg_controls(arm);add_halves(arm)
        body=body_mesh(label,c,label=='Zip')
        skin(label,body,arm)
        # Each bird wears the coat of its own head: combed fur for Dash, laid feathers for Zip.
        for key in layers:arm[key]=False
        arm.update_tag();(feather_coat if label=='Zip' else fur_coat)(label,body,arm,c)
        for key in layers:arm[key]=True
        arm.update_tag()
        if label=='Dash':
            for key in ('Dash | fur','Dash | feathers'):bpy.data.objects.remove(bpy.data.objects[key],do_unlink=True)   # fur covers his hands instead
            for k in 'LR':   # fuller brows
                for name in ('Arch'+k,'Down Arch'+k):
                    me=bpy.data.objects[name].data;q=points(me)*np.array([1.08,1.12,1.30]);me.vertices.foreach_set('co',q.astype('f').ravel());me.update()
            face.dash()
        else:face.zip_(arm,c,globals())
        face.claws(label,arm,c,globals())
        wing_feathers(label,arm,c)
        birds.append((arm,layers,body))
    return birds
def fitted_weights(o,layer):
    p=points(o.data);x,y,z=p.T
    if layer=='Shorts':
        # Keep the waist attached to the pelvis. Follow each leg independently below the crotch.
        leg=step(1.01,.56,z)
        w={'spine':1-leg}
        for side,sign in [('L',1),('R',-1)]:
            amt=leg*step(-.09,.09,sign*x)
            w['thigh'+side]=amt*(1-.53*step(.81,.43,z))
            w['shin'+side]=amt*.53*step(.81,.43,z)
    elif layer=='Sneakers':
        v=S.foot(x,y,z)[1]
        tip=step(.08,.30,v)*step(.40,.22,z)
        w={}
        for side,m in [('L',x>0),('R',x<=0)]:
            w['toes'+side]=tip*m
            w['foot'+side]=(1-tip)*m
    else:return
    o.vertex_groups.clear()
    for name,val in w.items():group(o,name,val)
def drape(o,arm,layer):
    p=points(o.data)
    x,y,z=p.T
    a,radial,front=S.arm(x,y,z)
    v=S.foot(x,y,z)[1]
    # Seam allowance. Keep the pocket, labels and hem in their original panel space.
    if layer=='Shorts':
        taper=.108*step(.90,.52,z)
        x-=(x-np.sign(x)*.36)*taper
        y*=1-taper
        p[:,2]+=.047*step(.92,.44,z)
        p[:,2]-=.068*step(.86,.74,z)*step(.205,.03,np.abs(x))
    if layer=='Sneakers':
        # Fit the toe box to the raised foot, keeping the heel counter and outsole firm.
        if o.name.startswith('white'):
            z+=.036*step(.04,.26,v)*step(.12,.215,z)
    if o.name.startswith('sleeve'):
        slack=.122*step(.025,.31,a)*step(1.03,.81,a)
        x-=np.sign(x)*radial*.944*slack
        z-=.33*radial*slack;y+=front*slack
    o.data.vertices.foreach_set('co',p.astype('f').ravel());o.data.update()
    fitted_weights(o,layer)
    # Hinge folds follow the rig when the user changes a pose.
    for side,s in [('L',1),('R',-1)]:
        q=p.copy()
        flip=(x*s>0)
        if layer=='Shorts':
            f=step(.94,.49,z)*flip
            q[:,2]+=.055*f
            q[:,1]-=(.046+.017*np.sin(42*z+3*x))*f
            q[:,0]+=.012*f*s*np.sin(45*z+5*y)
            pair=('hip'+side,'foot'+side)
            expr='min(1,max(0,(.80-span)*3.5))'
        elif layer=='Sneakers':
            f=step(.0,.15,v)*step(.29,.16,v)*flip
            q[:,2]+=.019*f*np.sin(v*83)*step(.11,.28,z)
            pair=('hip'+side,'foot'+side)
            expr='min(1,max(0,(.82-span)*4))'
        elif o.name.startswith('sleeve'):
            f=np.exp(-((a-.53)/.163)**2)*flip*np.sin(53*a+5*front)
            q[:,1]-=.019*f
            q[:,0]+=s*.016*f
            pair=('sh'+side,'ha'+side)
            expr='min(1,max(0,(1.05-span)*2.3))'
        else:continue
        k=shape(o,'Compression '+side,q)
        driver(k,'value',arm,{'span':pair},expr)
def tailoring(arm,layers,body):
    for layer,c in layers.items():
        for o in c.objects:
            if o.type!='MESH' or o.parent_type=='BONE':continue
            drape(o,arm,layer)
            if o.name.split('.')[0] in ('hoodie','pocket'):
                # Let the surface solve the front and back panels. Keep sleeves free at armholes.
                x,y,z=points(o.data).T
                g=group(o,'Body contact',step(.73,.43,np.abs(x))*step(1.05,1.29,z)*step(2.20,1.98,z))
                arm_mod=next(m for m in o.modifiers if m.type=='ARMATURE')
                arm_mod.vertex_group=g.name;arm_mod.invert_vertex_group=True
                m=o.modifiers.new('Fitted to '+body.name,'SURFACE_DEFORM');m.target=body;m.vertex_group=g.name
                o.modifiers.move(len(o.modifiers)-1,0)
                activate(o)
                bpy.context.view_layer.update()
                bpy.ops.object.surfacedeform_bind(modifier=m.name)
                assert m.is_bound
                print(o.name,'bound to',body.name,flush=True)
            if o.name.split('.')[0] in ('shorts','sleeve','white','hoodie'):
                # Keep high-contact areas outside the moving skin surface.
                x,y,z=points(o.data).T
                m=o.modifiers.new('Skin clearance','SHRINKWRAP');m.target=body
                m.wrap_method='NEAREST_SURFACEPOINT';m.wrap_mode='OUTSIDE';m.offset=.012
                if layer=='Hoodie':
                    g=group(o,'Clearance',step(.74,.52,np.abs(x)) if o.name.startswith('hoodie') else step(.22,.53,S.arm(x,y,z)[0]))
                    m.vertex_group=g.name
                if layer=='Sneakers':m.vertex_group=group(o,'Upper only',step(.14,.22,z)).name
                if layer=='Shorts':m.vertex_group=group(o,'Side panels',step(.07,.19,np.abs(x))).name
                o.modifiers.move(len(o.modifiers)-1,next((i for i,v in enumerate(o.modifiers) if v.type=='PARTICLE_SYSTEM'),len(o.modifiers)-1))
def outfit(on):
    for arm,layers,body in birds:
        for key in layers:arm[key]=on
        arm.update_tag()
    bpy.context.view_layer.update()
def render(name,f,size=47,samples=4):
    sc.frame_set(f)
    sc.render.resolution_percentage=size;sc.cycles.samples=samples
    sc.render.filepath=str(base/(name+'.png'))
    bpy.ops.render.render(write_still=True)
def spring_motion(layers,frames,offset):
    # Simulate the inertia of the hem, cuffs and laces at 120 Hz, then store editable shape keys.
    for layer,parts in layers.items():
        for o in parts.objects:
            name=o.name.split('.')[0]
            if name not in ('shorts','sleeve','lace','thread','metal'):continue
            p=points(o.data);x,y,z=p.T
            for sd,sign in [('L',1),('R',-1)]:
                q=p.copy()
                if name=='sleeve':
                    a=S.arm(x,y,z)[0]
                    mask=step(.18,.6,a)*step(1.04,.87,a)
                    joint='ha';rest=[sign*.99,.95,-.04,1];stiff,damp,amplitude=207,15,.034
                else:
                    mask=np.ones_like(z) if name=='lace' else step(.95,.48,z)
                    joint='foot';rest=[sign*.36,.42,0,1];stiff,damp,amplitude=(295,13,.013) if name=='lace' else (148,14,.029)
                mask*=step(-.03,.03,sign*x)
                q[:,2]+=amplitude*mask
                q[:,1]-=.62*amplitude*mask
                if name=='lace':
                    q[:,2]-=amplitude*mask*.83*step(.045,.123,np.abs(np.abs(x)-.415))
                k=shape(o,'Follow through '+sd,q);k.slider_min=-1
                pos=vel=0;last=None;speed=0
                for frame in range(1,sc.frame_end+1):
                    mat=np.array(frames[max(0,frame-1-offset)]['bones'][joint+sd]).reshape(4,4).T
                    h=(mat@rest)[1]
                    v=0 if last is None else (h-last)*30
                    kick=np.clip((speed-v)*3.5,-8,8)
                    last=h;speed=v;vel+=kick
                    for _ in range(4):
                        vel-=(stiff*pos+damp*vel)/120;pos+=vel/120
                    k.value=max(-1,min(1,pos));k.keyframe_insert('value',frame=frame)
birds=setup()
bpy.context.view_layer.update()
clip=json.loads(Path(sys.argv[sys.argv.index('--')+1]).read_text());frames=clip['frames']
for i,(arm,layers,body) in enumerate(birds):
    tailoring(arm,layers,body)
    spring_motion(layers,frames,4*i);wing_motion(arm,frames,4*i)
    performance.polish(('Dash','Zip')[i],arm,frames,clip['markers'],4*i)
    arm.data.pose_position='POSE'
    arm['Guide']='Toggle Hoodie, Shorts, Sneakers and Wings under Object Properties > Custom Properties. The foot controls drive each knee.'
sc.frame_set(1)
outfit(False)
activate(birds[0][0])
for area in bpy.context.screen.areas:
    if area.type=='PROPERTIES':area.spaces.active.context='OBJECT'
    if area.type=='VIEW_3D':area.spaces.active.region_3d.view_camera_zoom=20
sc.render.filepath='//Wardrobe.png'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1] if 'draft' in sys.argv else str(base/'Dash and Zip Wardrobe.blend'),compress='draft' not in sys.argv)
if 'draft' in sys.argv:sys.exit(0)
render('Base-body',1,78,11)
outfit(True)
render('Full-outfit',1,78,10)
render('Leap',1016,62,7)
cam=sc.camera
cam.location=(.26,-6.9,11.6)
cam.rotation_euler=(Vector((0,0,2.13))-cam.location).to_track_quat('-Z','Y').to_euler()
render('Overhead',1,58,6)
outfit(False)
render('Overhead-base',1,58,6)
