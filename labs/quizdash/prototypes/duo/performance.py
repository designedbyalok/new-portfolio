"""Second pass over the recorded take. Every change stays in ordinary, editable keyframes."""
import bpy,numpy as np
OPEN={'proud':.18,'oops':.19,'wry':.68,'laugh':.12,'wow':.35,'think':.04,'sad':.30,'angry':.10}   # how far wings open in a mood, from BODY in bird.js
MOVES={'Walk','Spin','Fist pump','Leap','Bow','Opening','Win','Streak'}
def curves(idb):
    ad=idb.animation_data
    if not ad or not ad.action:return {}
    return {(f.data_path,f.array_index):f for l in ad.action.layers for s in l.strips for b in s.channelbags if b.slot_handle==ad.action_slot_handle for f in b.fcurves}
def read(f):
    v=np.empty(len(f.keyframe_points)*2,'f');f.keyframe_points.foreach_get('co',v);return v[1::2].astype(float)
def write(f,y):
    v=np.empty(len(f.keyframe_points)*2,'f');f.keyframe_points.foreach_get('co',v);v[1::2]=y;f.keyframe_points.foreach_set('co',v);f.update()
def key(owner,path,y):
    """Fill a whole channel at once."""
    n=len(y);first=path
    owner.keyframe_insert(first,frame=1)
    idb=owner.id_data;full=owner.path_from_id(path) if owner!=idb and not path.startswith('[') else path
    f=curves(idb)[(full,0)];f.keyframe_points.clear();f.keyframe_points.add(n)
    f.keyframe_points.foreach_set('co',np.c_[np.arange(1,n+1),y].astype('f').ravel())
    for k in f.keyframe_points:k.interpolation='LINEAR'
    f.update()
def key_index(bone,path,i,y):
    bone.keyframe_insert(path,index=i,frame=1);f=curves(bone.id_data)[(bone.path_from_id(path),i)]
    f.keyframe_points.clear();f.keyframe_points.add(len(y));f.keyframe_points.foreach_set('co',np.c_[np.arange(1,len(y)+1),y].astype('f').ravel())
    for k in f.keyframe_points:k.interpolation='LINEAR'
    f.update()
def spring(t,k,c):
    """A damped spring at 120 Hz chasing each frame's target."""
    out=np.empty_like(t);x=np.array(t[0],float);v=np.zeros_like(x);last=t[0]
    for i,g in enumerate(t):
        for s in range(4):
            q=last+(g-last)*(s+1)/4;v=v+((q-x)*k-c*v)/120;x=x+v/120
        out[i]=x;last=g
    return out
def rotvec(q):
    q=q*np.where(q[:,:1]<0,-1,1);n=np.linalg.norm(q[:,1:],axis=1,keepdims=True)
    return q[:,1:]*np.where(n>1e-7,2*np.arctan2(n,q[:,:1])/np.maximum(n,1e-7),2)
def quat(r):
    a=np.linalg.norm(r,axis=1,keepdims=True);return np.c_[np.cos(a/2),r*np.where(a>1e-7,np.sin(a/2)/np.maximum(a,1e-7),.5)]
def polish(label,arm,frames,markers,offset):
    O=bpy.data.objects;n=bpy.context.scene.frame_end;at=np.maximum(0,np.arange(n)-offset)
    rng=np.random.default_rng(40+offset);A=curves(arm)
    # Head: a real head has weight. It starts late, passes its mark a little and settles, and it tips into every turn.
    H=[A[('pose.bones["head"].rotation_quaternion',i)] for i in range(4)]
    want=rotvec(np.stack([read(f) for f in H],1));aim=want*[1.12,1.,1.35];aim[:,2]-=.20*want[:,1]
    turn=np.gradient(want[:,1]);aim[:,0]+=.55*np.abs(spring(turn,200,26))   # chin dips through a turn
    S=[A.get(('pose.bones["spine"].rotation_quaternion',i)) for i in range(4)]
    body=rotvec(np.stack([read(f) for f in S],1));drag=np.gradient(body,axis=0)
    aim-=1.1*spring(drag,160,20)                                             # and trails when the body moves
    head=spring(aim,185,16.5)
    for f,y in zip(H,quat(head).T):write(f,y)
    behind=want[:,1]-head[:,1]
    # Eyes: they arrive first, stay on target while the head catches up, and are never quite still.
    dart=np.zeros((n,2));i=0
    while i<n:
        k=int(rng.integers(16,52));dart[i:i+k]=rng.normal(0,[.028,.016]);i+=k
    looks=[O['Look'+k] for k in 'LR'] if label=='Dash' else [O[f'Zip | {p}{k}'] for p in ('iris','pupil','stripe') for k in 'LR']
    pitch=None
    for o in looks:
        c=curves(o);x,z=c[('rotation_euler',0)],c[('rotation_euler',2)]
        vx=np.clip(read(x)+dart[:,1]-.45*(want[:,0]-head[:,0]),-.36,.36);vz=np.clip(read(z)+dart[:,0]+.60*behind,-.48,.40)
        write(x,vx);write(z,vz);pitch=vx if pitch is None else pitch
    # Lids: ride with the gaze, and blink through quick turns as people do.
    speed=np.abs(np.gradient(want[:,1]));blink=np.zeros(n);last=-99
    for i in range(2,n-6):
        if speed[i]>.024 and speed[i]>=speed[i-2:i+3].max() and i-last>45:
            blink[i-1:i+5]=np.maximum(blink[i-1:i+5],[.55,1,1,.75,.4,.12]);last=i
    for k in 'LR':
        lids=[]
        for name,gain,shut,s in (('Upper',.42,-.112,1 if label=='Dash' else .64),('Lower',.30,-.15,1 if label=='Dash' else .69)):
            o=O[name+k] if label=='Dash' else O[f'Zip | lid{k} '+('high' if name=='Upper' else 'low')]
            f=curves(o)[('rotation_euler',0)];y=read(f)/s
            lids.append((f,s,y.copy()));wide=np.clip(np.abs(y)/.8,0,1);y=y+gain*pitch*wide
            lids[-1]+=(y*(1-blink)+shut*blink,)
        (fu,su,u0,u),(fl,sl,l0,l)=lids
        u=np.where((u0>=l0-.01)|(blink>.95),np.maximum(u,l+.03),u)   # a shut eye stays shut, whatever the gaze adds
        write(fu,u*su);write(fl,l*sl)
    # Brows: quick, with a small overshoot, one side a frame behind the other.
    lift=np.stack([[frames[i]['pose']['Brow'+k][1][1]-.43 for i in at] for k in 'LR'],1)
    slope=np.stack([[frames[i]['pose']['Brow'+k][0][2]*(1 if k=='L' else -1) for i in at] for k in 'LR'],1)
    for j,k in enumerate('LR'):
        late=lambda y:np.r_[y[:1],y[:-1]] if j else y
        up=spring(late(lift[:,j])*1.25-.05*pitch,330,20);tilt=spring(late(slope[:,j]),330,21)
        if label=='Dash':
            c=curves(O['Brow'+k]);z0=read(c[('location',2)]);y0=read(c[('location',1)]);dz=up-lift[:,j]
            write(c[('location',2)],z0+dz);write(c[('location',1)],y0+.58*dz)
            write(c[('rotation_euler',1)],-(1 if k=='L' else -1)*tilt)
            for part in ('Arch','Down Arch'):key(O[part+k].data.shape_keys.key_blocks['Bend'],'value',np.clip(up*13+.10,-1,1))
        else:
            b=O['Zip | Brow '+k].data.shape_keys.key_blocks;key(b['Raise'],'value',np.clip(up*20,-1.5,2));key(b['Slant'],'value',np.clip(tilt*1.7,-1.5,2))
    # Zip's lower bill widens as it drops.
    if label=='Zip':
        q=np.maximum(0,read(A[('pose.bones["jaw"].rotation_quaternion',1)]));jaw=arm.pose.bones['jaw']
        for i,g in enumerate((1.5,.44,.44)):key_index(jaw,'scale',i,1+g*q)
    # Wings: open for gestures, folded along the hand when it rests on the body or face.
    names=np.empty(n,object);marks=sorted((f-1,m) for f,m in markers)
    for f,m in marks:names[f:]=m
    opened=np.array([.60 if names[i]=='Correct' else 1. if names[i] in MOVES else OPEN.get(frames[i]['mood'],1.) for i in at])
    key(arm,'["Wing spread"]',np.clip(spring(opened,120,14),0,1.1))
    # Feet: when the heel lifts the toes stay down, so the ball of the foot carries the weight.
    for k in 'LR':
        F=[A[(f'pose.bones["foot{k}"].rotation_quaternion',i)] for i in range(4)]
        r=rotvec(np.stack([read(f) for f in F],1));more=.75*r[:,0]*np.clip((.42-np.abs(r[:,0]))/.16,0,1);r[:,0]+=more   # a fuller roll, heel to toe
        for f,v in zip(F,quat(r).T):write(f,v)
        q=quat(r)[:,1];bend=np.clip(1.5*q,0,.5)
        z=A[(f'pose.bones["foot{k}"].location',1)];y=read(z)+.34*np.maximum(0,more)+.20*np.maximum(0,-more);near=np.clip(1-(y-.0)/.35,0,1)
        write(z,y-.20*np.sin(bend)*near)
    print(label,'performance: head peak',np.abs(head).max(0).round(2),'turn blinks',int((blink==1).sum()/2),flush=True)
