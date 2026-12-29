import bpy, math, os
from mathutils import Vector
def look(o, at): o.rotation_euler = (Vector(at) - o.location).to_track_quat('-Z', 'Y').to_euler()
def preview(out, shots, size=(480, 780), samples=14):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
    try:
        p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(d, 'use', True) for d in p.devices]; sc.cycles.device = 'GPU'
    except Exception as e: print('cpu', e)
    sc.render.resolution_x, sc.render.resolution_y = size; sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .5, .16, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
    for loc, e, s in (((-3, -5, 6), 420, 3), ((4, -4, 3), 130, 4), ((2, 5, 5), 420, 2)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = s; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = loc; look(o, (0, 0, 1.7))
    bpy.ops.mesh.primitive_plane_add(size=40); g = bpy.data.materials.new('floor'); g.use_nodes = True; g.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.62, .36, .05, 1); bpy.context.object.data.materials.append(g)
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera = c
    for name, loc, at, lens in shots:
        c.location = loc; look(c, at); c.data.lens = lens; sc.render.filepath = os.path.join(out, name + '.png'); bpy.ops.render.render(write_still=True)
preview(OUT, [('front', (2.2, -9.2, 2.6), (0, 0, 1.85), 62), ('face', (1.0, -5, 2.9), (0, -.2, 2.6), 90), ('back', (-5, 6.5, 3.0), (0, 0, 1.9), 55)] if True else [])
