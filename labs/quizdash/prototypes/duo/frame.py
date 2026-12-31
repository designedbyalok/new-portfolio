"""Fit the action camera to both characters, including extended fingertips and fast steps."""
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from pathlib import Path
sc=bpy.context.scene
cam=sc.camera
cam.data.lens=53
# GLB materials can leave a white display swatch in solid shading.
for m in bpy.data.materials:
    if not m.node_tree:continue
    shader=m.node_tree.nodes.get("Principled BSDF")
    if not shader:continue
    col=shader.inputs['Base Color']
    if not col.is_linked:m.diffuse_color=col.default_value
    if m.name.split('.')[0]=='feather':m.diffuse_color=(.011,.38,.91,1)
    if m.name.split('.')[0]=='beak':m.diffuse_color=(1,.26,.012,1)
for a in bpy.context.screen.areas:
    if a.type=='VIEW_3D':
        s=a.spaces.active
        s.shading.show_shadows=False
        s.shading.show_cavity=False
        s.region_3d.view_camera_zoom=14
# Test projected positions against the 3D camera without tracing a new high-memory image.
for f in (1016,1018,1022,159,334,813,854,1):
    sc.frame_set(f)
    coords=[]
    for arm in [x for x in sc.objects if x.type=='ARMATURE']:
        for p in arm.pose.bones:
            if p.name.startswith(('fL','fR','ha','foot')):
                for q in [p.head,p.tail]:coords.append(world_to_camera_view(sc,cam,arm.matrix_world@q))
    print(f,'horizontal bounds',min(p.x for p in coords),max(p.x for p in coords),flush=True)
assert len(sc.timeline_markers)==17
sc.render.resolution_percentage=70
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).parent/'Dash and Zip Studio.blend'),compress=True)
