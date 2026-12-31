"""Low-memory proof renders from the saved rig. Leaves the open scene untouched."""
import bpy
from pathlib import Path
s=bpy.context.scene
root=Path(__file__).parent
s.camera.data.lens=53
s.render.resolution_percentage=50
s.cycles.samples=7
s.cycles.max_bounces=2
s.cycles.use_denoising=True
s.render.use_persistent_data=False
s.render.use_simplify=True
s.render.simplify_child_particles_render=.16
for f,label in [(1018,'Leap'),(1,'Duo'),(165,'Walk')]:
    print('Proof',label,flush=True)
    s.frame_set(f)
    s.render.filepath=str(root/(label+'.png'))
    bpy.ops.render.render(write_still=True)
