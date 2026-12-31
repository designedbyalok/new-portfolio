"""Face detail for both birds: lids, brows, irises, the skin round the beak, and small claws."""
import bpy,bmesh,numpy as np
from mathutils import Matrix
from mathutils.kdtree import KDTree
from sculpt import step
D=bpy.data.objects
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def co(me):
    p=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',p);return p.reshape(-1,3).astype(float)
def put(me,p):me.vertices.foreach_set('co',p.astype('f').ravel());me.update()
def surface(o,count,rng):
    """Random points and normals on a mesh, in its own space."""
    m=o.data;m.calc_loop_triangles();p=co(m)
    n=np.empty(len(p)*3,'f');m.vertices.foreach_get('normal',n);n=n.reshape(-1,3)
    t=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('vertices',t);t=t.reshape(-1,3)
    a,b,c=(p[t[:,i]] for i in range(3));area=np.linalg.norm(np.cross(b-a,c-a),axis=1)/2
    k=rng.choice(len(t),count,p=area/area.sum());u,v=rng.random((2,count));f=u+v>1;u[f]=1-u[f];v[f]=1-v[f]
    w=np.c_[1-u-v,u,v][:,:,None]
    return (p[t[k]]*w).sum(1),unit((n[t[k]]*w).sum(1))
def down(o,name,P,N,flow,length,width,colour,mat,rng,lift=.35):
    """Short fibres fixed to a moving part, such as a lid."""
    d=flow-N*(flow*N).sum(1)[:,None];d=unit(unit(d)+.35*(rng.random(P.shape)-.5));d=unit(d-N*(d*N).sum(1)[:,None]+N*lift)
    s=unit(np.cross(d,N));L=length[:,None]
    X=np.array([-1,1,-.75,.75,0]);T=np.array([0,0,.55,.55,1])
    v=P[:,None]+d[:,None]*(L*T)[:,:,None]+s[:,None]*(width/2*X)[None,:,None]+N[:,None]*(.5*L*T*(1-T)-.002)[:,:,None]
    n=len(P);me=bpy.data.meshes.new(name)
    me.from_pydata(v.reshape(-1,3).tolist(),[],(5*np.arange(n)[:,None,None]+np.array([[0,1,2],[2,1,3],[2,3,4]])).reshape(-1,3).tolist())
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    c=np.asarray(colour)*(.86+.28*rng.random((n,1)));c=c[:,None]*np.array([.60,.60,.88,.88,1.04])[None,:,None]
    a=me.color_attributes.new('Vane','FLOAT_COLOR','POINT');q=c.reshape(-1,3);a.data.foreach_set('color',np.c_[q,np.ones(len(q))].astype('f').ravel())
    me.materials.append(mat);ob=D.new(name,me);o.users_collection[0].objects.link(ob);ob.parent=o;ob.hide_select=True
    return ob
def plain(name,colour,rough,spec=.3):
    m=bpy.data.materials.new(name);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
    s.inputs['Base Color'].default_value=(*colour,1);s.inputs['Roughness'].default_value=rough;s.inputs['Specular IOR Level'].default_value=spec
    m.diffuse_color=(*colour,1);return m
def iris(name,ring,bright,deep):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    nt=mat.node_tree;sh=nt.nodes.get('Principled BSDF');new=nt.nodes.new
    tc=new('ShaderNodeTexCoord');flat=new('ShaderNodeVectorMath');flat.operation='MULTIPLY_ADD'
    flat.inputs[1].default_value=(2,0,2);flat.inputs[2].default_value=(-1,0,-1)
    ln=new('ShaderNodeVectorMath');ln.operation='LENGTH';un=new('ShaderNodeVectorMath');un.operation='NORMALIZE'
    ns=new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=16;ns.inputs['Detail'].default_value=3
    cr=new('ShaderNodeValToRGB');e=cr.color_ramp.elements
    e[0].position=.58;e[0].color=(*ring,1);e[1].position=1;e[1].color=(*(np.array(ring)*.2),1)
    for at,k in [(.77,bright),(.88,deep),(.95,np.array(ring)*.3)]:e.new(at).color=(*k,1)
    mx=new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.85
    st=new('ShaderNodeValToRGB');q=st.color_ramp.elements;q[0].position=.36;q[0].color=(.35,.33,.33,1);q[1].position=.62;q[1].color=(1.5,1.5,1.5,1)
    L=nt.links.new
    L(tc.outputs['Generated'],flat.inputs[0]);L(flat.outputs[0],ln.inputs[0]);L(flat.outputs[0],un.inputs[0]);L(un.outputs[0],ns.inputs['Vector'])
    L(ln.outputs['Value'],cr.inputs[0]);L(ns.outputs[0],st.inputs[0]);L(cr.outputs[0],mx.inputs[6]);L(st.outputs[0],mx.inputs[7]);L(mx.outputs[2],sh.inputs['Base Color'])
    sh.inputs['Roughness'].default_value=.18;sh.inputs['Coat Weight'].default_value=.6;sh.inputs['Coat Roughness'].default_value=.04
    return mat
def rim(lid,k,mat):
    """A soft dark lash along the edge of the upper lid, thickest in the middle."""
    n,m=41,8;a=np.linspace(.12,np.pi-.12,n);b=np.linspace(0,2*np.pi,m,endpoint=False);R=np.linalg.norm(co(lid.data),axis=1).max()+.010
    r=.0035+.0065*np.sin(a)**.7;ring=R+r[:,None]*np.cos(b)
    v=np.stack([np.cos(a)[:,None]*ring,-np.sin(a)[:,None]*ring,r[:,None]*np.sin(b)+.002],-1).reshape(-1,3)
    f=[(m*i+j,m*i+(j+1)%m,m*i+m+(j+1)%m,m*i+m+j) for i in range(n-1) for j in range(m)]+[tuple(range(m)),tuple(range(m*n-1,m*n-m-1,-1))]
    me=bpy.data.meshes.new('Dash | Lash '+k);me.from_pydata(v.tolist(),[],f);me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));me.materials.append(mat)
    o=D.new(me.name,me);lid.users_collection[0].objects.link(o);o.parent=lid;o.hide_select=True
def wet(m):
    """Eyes are wet: a clear coat gives real reflections."""
    s=m.node_tree.nodes.get('Principled BSDF')
    s.inputs['Coat Weight'].default_value=.8;s.inputs['Coat Roughness'].default_value=.05;s.inputs['Roughness'].default_value=.32
    s.inputs['Subsurface Weight'].default_value=.12;s.inputs['Subsurface Radius'].default_value=(.05,.02,.015);s.inputs['Subsurface Scale'].default_value=.3
def dash():
    rng=np.random.default_rng(5);orange=np.array([1.04,.16,.010])
    fur=bpy.data.materials['Strands Plumage'].copy();fur.name='Dash | Face down'
    for k in fur.node_tree.nodes:
        if k.type=='VERTEX_COLOR':k.layer_name='Vane'
    # Thin places round the beak and between the eyes get a layer of fine down, combed like its neighbours.
    head=D['Plumage'];hp=co(D['Down Plumage'].data).reshape(-1,5,3);root=(hp[:,0]+hp[:,1])/2;dirs=hp[:,4]-root;size=np.linalg.norm(dirs,axis=1)
    pick=np.arange(0,len(root),3);tree=KDTree(len(pick))
    for i,k in enumerate(pick):tree.insert(root[k],i)
    tree.balance()
    P,N=surface(head,190000,rng);front=P[:,1]<-.25;P,N=P[front],N[front]
    near=np.array([[h[1] for h in tree.find_n(q,6)] for q in P]);mean=size[pick][near].mean(1);flow=dirs[pick][near].mean(1)
    thin=step(.125,.085,mean)>rng.random(len(P));P,N,flow,mean=P[thin],N[thin],flow[thin],mean[thin]
    down(head,'Dash | Fine face down',P,N,flow,np.clip(mean*.62,.026,.062)*(.8+.4*rng.random(len(P))),.0030,orange,fur,rng,.42)
    under=plain('Dash | Skin under the face',(.80,.105,.004),.9,.05);head.data.materials.clear();head.data.materials.append(under)
    # Soft fuzz on the lids, so a closed eye belongs to the same coat.
    lash=plain('Dash | Lash line',(.045,.012,.005),.6,.2)
    for k in 'LR':
        for part,s in (('LidUpper',1),('LidLower',-1)):
            o=D[part+k]
            if s>0:rim(o,k,lash)
            P,N=surface(o,15000,rng)
            ok=((P*N).sum(1)>0)&(P[:,2]*s>.003)&(P[:,1]<.10);P,N=P[ok],N[ok]
            down(o,part+k+' fuzz',P,N,np.tile([0,-.15,-1.],(len(P),1)),.034+.026*rng.random(len(P)),.0030,orange*.95,fur,rng,.42)
    # Brows: one deep brown all the way down, and a bend that follows how high they sit.
    skin=plain('Dash | Brow root',(.040,.010,.004),.9,.05)
    for k in 'LR':
        D['Arch'+k].data.materials.clear();D['Arch'+k].data.materials.append(skin)
        o=D['Down Arch'+k].data;ca=o.color_attributes[0];n=len(ca.data);t=np.tile([.55,.55,.9,.9,1.25],n//5+1)[:n]
        c=np.array([.075,.019,.007])*t[:,None]*np.repeat(.75+.5*rng.random(n//5+1),5)[:n,None]
        ca.data.foreach_set('color',np.c_[c,np.ones(n)].astype('f').ravel())
        # A few hairs sit apart from the brow. Tuck them away.
        q=co(o).reshape(-1,5,3);tree=KDTree(len(q))
        for i,v in enumerate(q):tree.insert(v[0],i)
        tree.balance();far=np.array([tree.find_n(v[0],25)[-1][2] for v in q]);lone=far>1.6*np.median(far)
        q[lone]=q[~lone].mean((0,1))+[0,.03,0];put(o,q.reshape(-1,3));print('brow',k,'strays',int(lone.sum()),'of',len(q))
        for name in ('Arch'+k,'Down Arch'+k):
            ob=D[name];p=co(ob.data);mid=(p[:,0].max()+p[:,0].min())/2;half=np.ptp(p[:,0])/2;u=(p[:,0]-mid)/half
            if not ob.data.shape_keys:ob.shape_key_add(name='Basis')
            q=p.copy();q[:,2]+=.060*(.42-u*u);key=ob.shape_key_add(name='Bend');key.slider_min=-1
            key.data.foreach_set('co',q.astype('f').ravel())
    eye=iris('Dash | Amber iris',(.12,.028,.004),(.66,.22,.018),(.42,.11,.008))
    for k in 'LR':
        D['Iris'+k].data.materials.clear();D['Iris'+k].data.materials.append(eye)
        o=D['Pupil'+k].data;p=co(o);mid=(p.max(0)+p.min(0))/2;p[:,[0,2]]=mid[[0,2]]+(p[:,[0,2]]-mid[[0,2]])*.88;p[:,1]-=.002;put(o,p)
    wet(bpy.data.materials['Porcelain'])
def zip_(arm,c,W):
    rng=np.random.default_rng(6);blue=np.array([.012,.33,.80])
    mat=W['coat_material']('Zip | Lid down',blue,.86);lid=plain('Zip | Lid skin',(.006,.19,.55),.7,.2);rim=plain('Zip | Lid rim',(.003,.035,.12),.45,.4)
    for k in 'LR':
        for part,s in ((' high',1),(' low',-1)):
            o=D['Zip | lid'+k+part];o.data.materials.clear();o.data.materials.append(lid);o.data.materials.append(rim)
            p=co(o.data);edge=np.abs(p[:,2]).min()
            for f in o.data.polygons:f.material_index=int(all(abs(p[v][2])<edge+.016 for v in f.vertices))
            P,N=surface(o,7000,rng);N*=np.sign((P*N).sum(1))[:,None]
            ok=(P[:,2]*s>edge+.022)&(np.linalg.norm(P,axis=1)>np.percentile(np.linalg.norm(P,axis=1),30));P,N=P[ok],N[ok]
            down(o,o.name+' down',P,N,np.tile([0,-.15,-1.],(len(P),1)),.026+.016*rng.random(len(P)),.0085,blue,mat,rng,.16)
    eye=iris('Zip | Blue iris',(.004,.022,.10),(.030,.26,.74),(.008,.10,.42))
    for k in 'LR':
        o=D['Zip | iris'+k];o.data.materials.clear();o.data.materials.append(eye)
        D['Zip | pupil'+k].data.polygons.foreach_set('use_smooth',np.zeros(len(D['Zip | pupil'+k].data.polygons),bool))
    # The live bird's six-feather brows. Raise and Slant are the same two controls.
    t=np.linspace(0,1,19);X=np.array([-1,-.5,-.06,.06,.5,1])
    def tuft(raise_,slant,sd):
        out=[]
        for i in range(6):
            u=i/5;rise=raise_*.060+slant*(u-.42)*.115;x0=.085+.245*u;y0=2.985+.030*np.sin(u*2.6)+rise
            slope=.75-1.05*u+slant*.34;n=.165-.035*u
            x=x0+n*t;y=y0+slope*n*t-.02*t*t;z=.62*np.sqrt(np.maximum(.05,1-(x/.65)**2-((y-2.7)/.74)**2))+.070+.012*t+.005*(5-i)
            mid=np.c_[x*sd,-z,y];face=unit(np.array([sd*x0*.9,-1,.45]))
            tan=unit(np.gradient(mid,axis=0));s=unit(np.cross(tan,face));up=np.cross(s,tan)
            f=np.maximum(0,(t-.35)/.65);wide=(.052-.003*i)*(.10+.90*step(0,.34,t))*np.sqrt(np.maximum(0,1-f*f))
            out.append((mid[:,None]+s[:,None]*(wide[:,None]*X)[:,:,None]-up[:,None]*(X*X*wide[:,None]*.3)[:,:,None]).reshape(-1,3))
        return np.stack(out)
    faces=[[6*a+b,6*a+b+1,6*a+b+7,6*a+b+6] for a in range(18) for b in range(5)]
    ink=W['coat_material']('Zip | Brow feathers',(.002,.09,.30),.7)
    root,tip=np.array([.0008,.022,.095]),np.array([.0025,.085,.30])
    col=(root+(tip-root)*t[:,None])[:,None]*(1+.16*np.sin(120*t[:,None,None]-6*np.abs(X)[None,:,None]))
    for side,sd in (('L',1),('R',-1)):
        base=tuft(0,0,sd);colr=np.stack([col.reshape(-1,3)*(.85+.3*rng.random()) for _ in range(6)])
        ob=W['rooted']('Zip | Brow '+side,D['Zip | Body'],arm,c,base,colr,faces,ink,np.ones((6,1)),['head'],None,None,breathe=False)
        for name,a,b in (('Raise',1,0),('Slant',0,1)):W['shape'](ob,name,tuft(a,b,sd).reshape(-1,3)).slider_min=-1.5
        for name in ('Raise','Slant'):ob.data.shape_keys.key_blocks[name].slider_max=2
    # An open beak needs room: the feathers in front of the mouth go, and the chin follows the jaw.
    for name in ('Zip | fur','Zip | feathers'):
        o=D[name];p=co(o.data).reshape(-1,5,3);r=(p[:,0]+p[:,1])/2
        gone=mouth(r,1.0)|((np.abs(r[:,0])<.15)&(r[:,2]>2.42)&(r[:,2]<2.70)&(r[:,1]<-.50))
        chin=jaw_share(r);jaw=o.vertex_groups.new(name='jaw');hd=o.vertex_groups['head']
        for i in np.flatnonzero(chin>.01):
            ids=(5*i+np.arange(5)).tolist();jaw.add(ids,float(chin[i]),'REPLACE');hd.add(ids,float(1-chin[i]),'REPLACE')
        bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm,geom=[bm.verts[int(5*i+k)] for i in np.flatnonzero(gone) for k in range(5)],context='VERTS');bm.to_mesh(o.data);bm.free()
def mouth(p,k=1.):
    return np.linalg.norm((p-[0,-.62,2.425])/(np.array([.128,.20,.105])*k),axis=1)<1
def jaw_share(p):
    return .72*step(1.25,.35,np.linalg.norm((p-[0,-.60,2.26])/[.34,.36,.24],axis=1))*step(2.46,2.38,p[:,2])*step(-.25,-.42,p[:,1])
def claws(label,arm,c,W):
    """Small blunt nails. They sit on the toe bones and hide inside shoes."""
    mat=plain(label+' | Claws',(.10,.040,.018) if label=='Dash' else (.075,.036,.022),.28,.5)
    a=np.linspace(0,np.pi,11);b=np.linspace(0,2*np.pi,17)[:-1]
    v=np.stack([np.outer(np.sin(a),np.cos(b)),np.outer(-np.cos(a),np.ones(16)),np.outer(np.sin(a),np.sin(b))],-1).reshape(-1,3)
    faces=[[16*i+j,16*i+(j+1)%16,16*i+16+(j+1)%16,16*i+16+j] for i in range(10) for j in range(16)]
    s,cs=np.sin(.22),np.cos(.22);from sculpt import FOOT,TURN;s,cs=np.sin(TURN),np.cos(TURN)
    for sd,m in (('L',1),('R',-1)):
        out=[]
        for i in (-1,0,1):
            q=v*[.036,.062,.030];q[:,2]-=.020*np.maximum(0,v[:,1])**2;q[:,:2]=q[:,:2]*(1-.30*np.maximum(0,v[:,1:2]))+[i*.172*1.02,.405-.070*abs(i)+.070];q[:,2]+=.122
            u,f=q[:,0],q[:,1];x=u*cs+f*s;w=-u*s+f*cs   # inverse of sculpt.foot
            out.append(np.c_[m*(x+FOOT[0]),FOOT[1]-w,q[:,2]])
        co_=np.stack(out);W['rooted'](f'{label} | Claws {sd}',D[label+' | Body'],arm,c,co_,np.ones_like(co_),faces,mat,np.ones((3,1)),['toes'+sd],None,'Sneakers',breathe=False)
