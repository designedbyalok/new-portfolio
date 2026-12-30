# Draws kit pictures with Blender's Grease Pencil. Run by render.ts: blender -b -P draw.py -- jobs.json
import bpy, json, math, os, sys
import numpy as np
from mathutils.geometry import delaunay_2d_cdt

jobs = json.load(open(sys.argv[sys.argv.index('--') + 1]))
S = .01  # kit units to Blender units

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def linear(h):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in v], 1)

def stamp(name, cover, hard=4):
    """The tip of the crayon: a soft disc with paper grain bitten out of it."""
    n = 128; rng = np.random.default_rng(4)
    y, x = np.mgrid[0:n, 0:n] / (n - 1) * 2 - 1; g = rng.random((n, n))
    for _ in range(2): g = (g + np.roll(g, 1, 0) + np.roll(g, 1, 1) + np.roll(g, -1, 0) + np.roll(g, -1, 1)) / 5
    g = (g - g.min()) / (g.max() - g.min())
    a = np.clip((1 - np.hypot(x, y)) * hard, 0, 1) * np.clip((g - (1 - cover)) * 9, 0, 1)
    im = bpy.data.images.new(name, n, n, alpha=True); im.pixels = np.dstack([np.ones((n, n, 3)), a]).astype('f').ravel(); im.pack()
    return im

def material(name, cover=None, hard=4):
    m = bpy.data.materials.new(name); bpy.data.materials.create_gpencil_data(m); g = m.grease_pencil
    g.show_fill = cover is None; g.show_stroke = cover is not None
    if cover:
        g.mode = 'BOX'; g.stroke_style = 'TEXTURE'; g.stroke_image = stamp(name, cover, hard); g.mix_stroke_factor = 1
        g.placement_mode = 'RADIUS'; g.placement_radius_spacing = 24  # wider than about 40 and lines turn into beads
        g.use_randomization = True; g.random_rotation_factor = 1; g.random_size_factor = .18; g.random_strength_factor = .25
    return m

MATS = [material('fill'), material('wax', .5), material('ink', .5, 12), material('paint', .85), material('chunky', .82, 12), material('edge', .5, 14)]
FILL, WAX, PENCIL, PAINT, CHUNKY, EDGE = range(6)

def resample(p, step):
    a = np.array(p, float); L = np.hypot(*np.diff(a, axis=0).T); t = np.r_[0, np.cumsum(L)]
    n = max(2, int(t[-1] / step) + 1); u = np.linspace(0, t[-1], n)
    return np.c_[np.interp(u, t, a[:, 0]), np.interp(u, t, a[:, 1])], t[-1]

def shared(outlines):
    """Where several outlines overlap, as new outlines. Blender adds masks together, so a clip inside a clip has to be cut out here."""
    v = []; faces = []
    for p in outlines:
        q = [a for a, b in zip(p, p[1:] + p[:1]) if math.dist(a, b) > .01]
        if len(q) < 3: return []
        faces.append(list(range(len(v), len(v) + len(q)))); v += [tuple(a) for a in q]
    V, _, F, _, _, home = delaunay_2d_cdt(v, [], faces, 0, 1e-4); edges = {}
    for f, h in zip(F, home):
        if len(set(h)) == len(outlines):
            for a, b in zip(f, [*f[1:], f[0]]):
                if (b, a) in edges: del edges[(b, a)]
                else: edges[(a, b)] = 1
    then = {}; loops = []
    for a, b in edges: then.setdefault(a, []).append(b)
    while then:
        a = first = next(iter(then)); loop = []
        while a in then:
            loop.append(list(V[a])); n = then[a].pop()
            if not then[a]: del then[a]
            a = n
            if a == first: break
        if len(loop) > 2: loops.append(loop)
    return loops

class Picture:
    def __init__(self, frame, seed, simple):
        self.rng = np.random.default_rng(seed)
        self.simple = simple; self.sheets = []; self.sheet(); self.draw(frame)

    def sheet(self):
        # Blender ignores masks past the 256th layer of one object, so a rich picture is several, each a little nearer the camera.
        self.gp = bpy.data.grease_pencils.new('art'); self.ob = bpy.data.objects.new('art', self.gp); self.ob.location.y = -.02 * len(self.sheets)
        for m in MATS: self.gp.materials.append(m)
        scene.collection.objects.link(self.ob); bpy.context.view_layer.objects.active = self.ob; self.sheets.append(self.ob)

    def layer(self, masks):
        l = self.gp.layers.new(f'L{len(self.gp.layers)}', set_active=True); l.frames.new(1); l.use_lights = False
        if masks:
            l.use_masks = True
            for m in masks:
                # Python cannot add a mask directly in Blender 5.2; the operator can.
                self.gp.layers.active = l; bpy.ops.grease_pencil.layer_mask_add(name=m.name)
        return l

    def add(self, l, p, mat, color, opacity, radius=None, strength=None):
        d = l.frames[0].drawing; d.add_strokes([len(p)]); s = d.strokes[-1]; c = linear(color)
        s.material_index = mat; s.cyclic = mat == FILL; s.fill_color = c; s.fill_opacity = opacity
        if mat == FILL: s.fill_id = len(d.strokes); s.hide_stroke = True
        for i, q in enumerate(s.points):
            q.position = (p[i][0] * S - 2, 0, 2 - p[i][1] * S); q.vertex_color = c
            q.radius = (radius[i] if radius is not None else .1) * S; q.opacity = float(strength[i]) if strength is not None else 1

    def stroke(self, l, o):
        w = o['w']; pencil = o.get('pencil') and not self.simple; soft = o['o'] < .7
        p, L = resample(o['p'], max(.35, w * .2)); n = len(p); s = np.linspace(0, L, n); u = np.linspace(0, 1, n); ph = self.rng.random() * 9
        ends = np.clip(np.minimum(u, 1 - u) * L / max(5, w * 2.2), 0, 1) ** .6
        if pencil:  # a crayon held lightly: it thins at the ends, swells, and now and then almost lifts off the paper
            sway = .5 + .3 * np.sin(s * .11 + ph) + .2 * np.sin(s * .37 + ph * 2.3)
            press = (.45 + .55 * ends) * (.62 + .5 * sway)
            r, a, mat = w * .56 * press + .12, o['o'] * (.62 + .75 * sway) * (.55 + .45 * ends), PENCIL
        else:
            press = .85 + .15 * ends + .05 * np.sin(s * .12 + ph)
            r, a, mat = w * .56 * press, o['o'] * (.75 if soft else 1) * np.ones(n), WAX if soft else EDGE if o.get('edge') else CHUNKY if self.simple else PAINT
        self.add(l, p + self.rng.normal(0, w * .03, (n, 2)), mat, o['c'], 1, r, np.clip(a, 0, 1))

    def draw(self, frame):
        rng = self.rng; need = {k for o in frame['ops'] if o['m'] for k in o['m'].split('+')}; ids = {}; base = {}
        for k, p in frame['clips'].items(): ids.setdefault(json.dumps(p), []).append(k)
        cur, mask = None, '?'
        for o in frame['ops']:
            mine = [i for i in ids.get(json.dumps(o['p']), []) if i in need and i not in base] if o['k'] == 'f' and o['o'] > .9 else []
            # A part that has marks clipped to it sits alone in its layer, and that layer is their mask.
            if mine or o['m'] != mask or cur is None:
                if not o['m'] and len(self.gp.layers) > 200: self.sheet()
                m = o['m']
                if m and m not in base:
                    if '+' in m:
                        base[m] = self.layer(None)
                        for q in shared([frame['clips'][c] for c in m.split('+')]): self.add(base[m], q, FILL, '#ffffff', 1)
                        base[m].opacity = 0  # not hide: Blender ignores a hidden mask
                    else:  # its own part is see-through or missing, so cut it a hidden stencil
                        base[m] = self.layer(None); self.add(base[m], frame['clips'][m], FILL, '#ffffff', 1); base[m].opacity = 0  # not hide: Blender ignores a hidden mask
                cur = self.layer([base[m]] if m else None); mask = o['m']
            if o['k'] == 's': self.stroke(cur, o); continue
            p = np.array(o['p']); size = max(np.ptp(p, axis=0))
            if size > 12:  # colour never lands exactly on its line
                x, y = p.T; around = np.hypot(*(np.roll(p, -1, 0) - p).T).sum(); thin = abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))) / max(around, 1)
                step = 3 if thin > 6 else 1  # a long thin shape gets no wander: its two sides would cross and Blender would fill the wrong area
                p, _ = resample(o['p'] + [o['p'][0]], step) if thin > 1.5 else (p, 0); s = np.arange(len(p)) * step
                p = p + np.c_[np.sin(s * .05 + rng.random() * 9), np.cos(s * .043 + rng.random() * 9)] * .45 * np.clip((thin - 3) / 5, 0, 1)
            self.add(cur, p, FILL, o['c'], o['o'])
            if o['o'] > .9 and not o['m'] and size > (14 if self.simple else 26): self.stroke(cur, {'p': [*p.tolist(), p[0].tolist()], 'w': 5 if self.simple else 1.8, 'c': o['c'], 'o': 1, 'edge': True})
            if mine:
                for i in mine: base[i] = cur
                mask = '?'

    def remove(self):
        for o in self.sheets:
            g = o.data; bpy.data.objects.remove(o); bpy.data.grease_pencils.remove(g)

def paper(path, px, simple):
    """Lets the paper show through in small flecks, as wax skips over its grain. Stronger in simple pictures."""
    im = bpy.data.images.load(path); a = np.empty(px * px * 4, 'f'); im.pixels.foreach_get(a); a = a.reshape(px, px, 4); rng = np.random.default_rng(2)
    def noise(cell):
        n = int(400 / cell) + 2; g = rng.random((n, n)); t = np.arange(px) / px * (n - 1.001); i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f)
        top = g[i][:, i] * (1 - f) + g[i][:, i + 1] * f; low = g[i + 1][:, i] * (1 - f) + g[i + 1][:, i + 1] * f; return top * (1 - f[:, None]) + low * f[:, None]
    n = noise(1.5) * .6 + noise(2.6) * .4; cut, soft = (.77, .55) if simple else (.86, .35)
    if simple:  # a dry, ragged edge: the soft rim is cut where the grain is high
        edge = noise(1.1) * .5 + noise(2.2) * .5; a[..., 3] = np.clip((a[..., 3] - .15 - edge * .75) * 5, 0, 1)
    a[..., 3] *= 1 - np.clip((n - cut) * 14, 0, 1) * soft
    im.pixels.foreach_set(a.ravel()); im.save(); bpy.data.images.remove(im)

cam = bpy.data.cameras.new('camera'); cam.type = 'ORTHO'; cam.ortho_scale = 4
eye = bpy.data.objects.new('camera', cam); eye.location = (0, -5, 0); eye.rotation_euler = (math.pi / 2, 0, 0)
scene.collection.objects.link(eye); scene.camera = eye
r = scene.render; r.film_transparent = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
scene.view_settings.view_transform = 'Standard'  # the default would dull the colours
for job in jobs:
    r.resolution_x = r.resolution_y = job['px']
    for f, frame in enumerate(job['frames']):
        f += job.get('first', 0); pic = Picture(frame, 4 + (f // 2) % 3, job['detail'] == 1)  # three slightly different drawings, held for two frames each
        r.filepath = job['out'] + (f'-{f:03}.png' if job['moving'] else '.png'); bpy.ops.render.render(write_still=True); paper(r.filepath, job['px'], job['detail'] == 1)
        if job.get('blend') and f == 0: bpy.ops.wm.save_as_mainfile(filepath=job['out'] + '.blend', copy=True)
        pic.remove()
    print('DREW', os.path.basename(job['out']), len(job['frames']))
