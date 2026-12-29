"""Fit the sculpt to the existing skinned Quizdash bird. Keep the artist's skeleton."""
import bpy, bmesh
import numpy as np
from mathutils import Matrix

def fit(root,clip,mesh,paint,orange,gold,cream):
    bpy.ops.import_scene.gltf(filepath=str(root/'../blender-bird/site/bird.glb'),bone_heuristic='BLENDER')
    arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
    arm.name='Dash | skeleton'
    suit=paint('Lime fleece','82c82d',.85,.21)
    rib=paint('Cuff','6aaf26',.91,.15)
    cord=paint('Drawcord','58962a')
    denim=paint('Graphite','252535',.85,.1)
    for obj in list(bpy.context.scene.objects):
        if obj.type!='MESH' or obj.find_armature()!=arm:continue
        kind=obj.data.materials[0].name
        if kind in ['eye','iris','pupil','beak','lid','stripe','mouth','tongue']:
            bpy.data.objects.remove(obj,do_unlink=True)
            continue
        if kind in ('frame','lens'):
            obj.hide_render=True
            obj.hide_set(True)
        if kind in ('skin','feather'):
            bm=bmesh.new()
            bm.from_mesh(obj.data)
            bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>(1.92 if kind=="skin" else 2.14)],context='VERTS')
            bm.to_mesh(obj.data)
            bm.free()
        mat={'hoodie':suit,'sleeve':suit,'pocket':suit,'rib':rib,'skin':orange,'feather':gold,'shorts':denim}.get(kind)
        if mat: obj.data.materials[0]=mat
    def pin(obj,bone):
        obj.parent=arm
        obj.parent_type='BONE'
        obj.parent_bone=bone
        # Parent space starts at the bone's tail.
        b=arm.data.bones[bone]
        obj.matrix_parent_inverse=(arm.matrix_world@b.matrix_local@Matrix.Translation((0,b.length,0))).inverted()
    for part in clip['cloth']:
        name=part['name']
        o=mesh(name,None,suit if name=='Hood' else cream if name.startswith('Tip') else cord,
            np.array(part['points']).reshape(-1,3),np.array(part['index']).reshape(-1,3))
        pin(o,'spine')
    return arm,pin

def key_body(arm,bones):
    # The take stores world deformation, independent of the bone rolls chosen by glTF import.
    C=Matrix.Rotation(np.pi/2,4,'X')
    world={k:C@Matrix(np.array(v).reshape(4,4).T)@C.inverted() for k,v in bones.items()}
    for name,m in world.items():
        b=arm.pose.bones[name]
        rest=arm.matrix_world@b.bone.matrix_local
        delta=world[b.parent.name].inverted()@m if b.parent and b.parent.name in world else m
        last=b.rotation_quaternion.copy()
        b.matrix_basis=rest.inverted()@delta@rest
        b.rotation_quaternion.make_compatible(last)
        b.keyframe_insert(data_path='rotation_quaternion')
        b.keyframe_insert(data_path='location')
