"""Run: Blender -b --python build.py -- [quick]   Builds bird.blend and preview renders."""
import bpy, sys, os, math, numpy as np
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import sculpt as S
import openvdb as vdb
QUICK = 'quick' in sys.argv; OUT = os.environ.get('BIRD_OUT', HERE)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
def material(name, color, rough=.6, metal=0, sheen=0, coat=0, alpha=1):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*lin(color), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Coat Weight'].default_value = coat; b.inputs['Alpha'].default_value = alpha
    return m
def add(name, verts, faces, mat, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update(); me.validate()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); me.materials.append(mat); return o
def solid(name, fn, lo, hi, vox, mat, tris=None):
    if QUICK: vox *= 1.6
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / vox).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * vox for i in range(3)]
    x, y, z = np.meshgrid(*ax, indexing='ij'); d = fn(x, y, z).astype(np.float32)
    g = vdb.FloatGrid(vox * 6); g.gridClass = vdb.GridClass.LEVEL_SET
    g.copyFromArray(np.clip(d, -vox * 6, vox * 6))
    p, t, q = g.convertToPolygons(isovalue=0, adaptivity=0)
    p = p * vox + lo
    # settle vertices on the true surface, for crisp seams
    e = vox * .5
    for _ in range(2):
        f = fn(*p.T); gr = np.stack([fn(p[:, 0] + e, p[:, 1], p[:, 2]) - fn(p[:, 0] - e, p[:, 1], p[:, 2]), fn(p[:, 0], p[:, 1] + e, p[:, 2]) - fn(p[:, 0], p[:, 1] - e, p[:, 2]), fn(p[:, 0], p[:, 1], p[:, 2] + e) - fn(p[:, 0], p[:, 1], p[:, 2] - e)], 1) / (2 * e)
        p = p - gr * np.clip(f / np.maximum((gr ** 2).sum(1), .2), -e, e)[:, None]
    o = add(name, p, [tuple(a) for a in t[:, ::-1]] + [tuple(a) for a in q[:, ::-1]], mat)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    if tris and not QUICK:
        now = sum(len(f.vertices) - 2 for f in o.data.polygons)
        if now > tris:
            m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / now; bpy.ops.object.modifier_apply(modifier='d')
            o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    me = o.data; p = np.empty(len(me.vertices) * 3, np.float64); me.vertices.foreach_get('co', p); p = p.reshape(-1, 3); e = vox * .8; I = np.eye(3) * e
    N = np.stack([fn(*(p + I[k]).T) - fn(*(p - I[k]).T) for k in range(3)], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    me.normals_split_custom_set_from_vertices(N.tolist())
    o.select_set(False); print('PART', name, len(o.data.vertices), len(o.data.polygons)); return o
def tube(name, pts, r, mat, seg=10):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; cu.resolution_u = seg; cu.use_fill_caps = True
    s = cu.splines.new('NURBS'); s.points.add(len(pts) - 1); s.use_endpoint_u = True; s.order_u = 3
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new(name, cu); scene.collection.objects.link(o); cu.materials.append(mat)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target='MESH'); o.select_set(False); return o
def feather(name, base, tip, width, bend, face, mat, n=72, m=9):
    """A quill with a cupped blade and split barbs along its edge."""
    base, tip, bend = Vector(base), Vector(tip), Vector(bend); V, F = [], []
    rng = np.random.default_rng(abs(hash(name)) % 1000)
    for i in range(n + 1):
        t = i / n; c = base.lerp(tip, t) + bend * (4 * t * (1 - t)); d = ((tip - base) + bend * (4 - 8 * t)).normalized()
        side = d.cross(Vector(face)).normalized(); up = side.cross(d)
        w = width * (math.sin(math.pi * min(1, t ** .62 * .97 + .03)) ** .75 + .04) * (1 - .10 * rng.random() * (i % 9 == 0))
        for sg in (1, -1):
            for j in range(m):
                a = (j / (m - 1) * 2 - 1); V.append(c + side * a * w + up * (-.35 * w * a * a + sg * (.004 + .012 * (1 - abs(a)) ** 3 * (1 - t))) + d * (-.25 * w * abs(a)))
    for i in range(n):
        for k in range(2):
            for j in range(m - 1):
                a = (i * 2 + k) * m + j; b = a + 2 * m; F.append((a, a + 1, b + 1, b) if k else (a, b, b + 1, a + 1))
    return add(name, V, F, mat)

M = dict(mouth=material('mouth', '#4a0d14', .5), tongue=material('tongue', '#e8566a', .35, coat=.4), pocket=material('pocket', '#7ecb1f', .85, sheen=.5), sleeve=material('sleeve', '#7ecb1f', .85, sheen=.5), skin=material('skin', '#1696d8', .8, sheen=.4), hoodie=material('hoodie', '#7ecb1f', .85, sheen=.5), rib=material('rib', '#70b81a', .9, sheen=.4), shorts=material('shorts', '#15151a', .7, sheen=.2),
  beak=material('beak', '#ff7a14', .35, coat=.3), leg=material('leg', '#f2601a', .5), white=material('white', '#f3f3f1', .45), sole=material('sole', '#e9e9e6', .55), lace=material('lace', '#ffffff', .8),
  frame=material('frame', '#0b0b0e', .12, coat=1), lens=material('lens', '#0a2030', .04, alpha=.42), eye=material('eye', '#f4efe6', .12, coat=1), iris=material('iris', '#3a2417', .15, coat=1), pupil=material('pupil', '#050507', .08, coat=1),
  lid=material('lid', '#1a86c4', .75), feather=material('feather', '#189fe6', .6, sheen=.3), stripe=material('stripe', '#f5f5f5', .7), metal=material('metal', '#b9bcc2', .28, metal=1), thread=material('thread', '#77777c', .8))

solid('body', S.body, (-1, -.95, .8), (1, .95, 3.5), .022, M['skin'], 12000)
solid('beak_top', lambda x, y, z: S.smax(S.beak(x, y, z), -S.cap(x * .9, y, z, (0, -.58, 2.450), (0, -.79, 2.425), .088, .036), .012), (-.25, -1.02, 2.3), (.25, -.4, 2.75), .009, M['beak'], 5000)
solid('beak_low', lambda x, y, z: S.smax(S.beak(x, y, z, True), -S.cap(x * .85, y, z, (0, -.58, 2.480), (0, -.775, 2.425), .080, .026), .010), (-.2, -.95, 2.28), (.2, -.45, 2.56), .006, M['beak'], 6000)
solid('throat', lambda x, y, z: S.ell(x, y, z, (0, -.575, 2.445), (.100, .070, .070)), (-.14, -.68, 2.34), (.14, -.48, 2.54), .008, M['mouth'], 1200)
solid('lick', lambda x, y, z: S.ell(x, y, z, (0, -.685, 2.412 + 0 * y), (.050, .095, .020)) + .012 * S.bump(x, .012), (-.09, -.82, 2.36), (.09, -.55, 2.46), .005, M['tongue'], 2000)
solid('hoodie', S.hoodie, (-1.45, -1.12, .95), (1.45, 1.15, 2.72), .0125, M['hoodie'], 56000)
solid('pocket', S.pocket, (-.64, -1.02, 1.20), (.64, -.40, 1.72), .0075, M['pocket'], 30000)
solid('sleeves', S.sleeve, (-1.42, -.40, .82), (1.42, .46, 2.28), .0105, M['sleeve'], 60000)
solid('cuffs', S.cuff, (-1.30, -.22, .78), (1.30, .30, 1.10), .008, M['rib'], 12000)
solid('hands', S.hand, (-1.45, -.42, .28), (1.45, .32, 1.16), .0095, M['skin'], 22000)
solid('shorts', S.shorts, (-.87, -.79, .38), (.86, .78, 1.12), .0066, M['shorts'], 70000)
# --- what is sewn onto the shorts: thread, zips and a button
def onto(p, d, off=0., fn=S.shorts):  # slide a point along d until it rests on the cloth
    s = np.linspace(-.55, .33, 900); q = np.array(p)[None] - np.array(d)[None] * s[:, None]; f = fn(*q.T); k = np.nonzero(f < 0)[0]
    return None if not len(k) else q[k[-1]] - np.array(d) * off
def side(s, u, v):  # a place on the outside of a leg, and the way in
    t = u / .36 + .42; n = np.array((math.cos(t) * s, -math.sin(t), 0)); return np.array((s * S.LEGX, .01, v)) + n * .40, -n
def fore(x, z): return np.array((x, -.62, z)), np.array((0, 1., 0))
def ring(t, z): n = np.array((math.sin(t), -math.cos(t), 0)); return n * .62 + np.array((0, .015, z)), -n
TV, TF = [], []
def stitch(path, gap=.0235, long=.0150, w=.0026, fn=S.shorts):
    P = [q for q in (onto(*a, .0015, fn) for a in path) if q is not None]
    P = np.array(P); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; at = lambda s: np.array([np.interp(s, L, P[:, i]) for i in range(3)])
    for i in range(int(L[-1] / gap)):
        a, b = at(i * gap), at(i * gap + long); d = b - a; n = np.linalg.norm(d)
        if n < long * .5: continue
        d /= n; c = np.array((a[0] * .3, a[1], 0)); c /= np.linalg.norm(c); e = np.cross(d, c); e /= np.linalg.norm(e); c = np.cross(e, d); k = len(TV)
        for q in (a, (a + b) / 2, b):
            h = .0030 if q is not a and q is not b else 0
            for g, u in ((1, 0), (0, 1), (-1, 0)): TV.append(q + e * g * w + c * (u * w * 1.2 + h))
        for r in (0, 3): TF.extend([(k + r, k + r + 3, k + r + 4, k + r + 1), (k + r + 1, k + r + 4, k + r + 5, k + r + 2)])
    return P
span = lambda a, b, n=60: np.linspace(a, b, n)
def outline(s, w, lo, hi, i): w, lo, hi = w - i, lo + i, hi - i; return [side(s, w, v) for v in span(hi, lo)] + [side(s, u, lo) for u in span(w, -w)] + [side(s, -w, v) for v in span(lo, hi)]
for s in (1, -1):
    w, lo, hi = S.PK; stitch(outline(s, w, lo, hi - .045, .009)); w, lo, hi = S.FL
    lip = lambda u: lo - .010 * math.cos(u * 9); stitch([side(s, w - .009, v) for v in span(hi - .009, lo + .004)] + [side(s, u, lip(u) + .010) for u in span(w - .009, .009 - w)] + [side(s, .009 - w, v) for v in span(lo + .004, hi - .009)]); stitch([side(s, u, hi - .012) for u in span(w - .012, .012 - w)])
    for g in (0, .010): stitch([(np.array((s * S.LEGX + math.cos(t) * .42 * s, .01 - math.sin(t) * .42, S.HEM + .034 + g)), np.array((-math.cos(t) * s, math.sin(t), 0))) for t in span(-3.05, 3.05, 200)], fn=lambda x, y, z, s=s: np.maximum(S.shorts(x, y, z), .004 - x * s))
    # zip: tape, teeth, slider and pull
    sn, cs = math.sin(.40), math.cos(.40); zp = lambda a, b: (s * (.515 + a * cs - b * sn), .895 + a * sn + b * cs)
    line = [onto(*fore(*zp(0, b)), .003) for b in span(-.076, .076, 24)]; tube(f'shortszip{s}', line, .0050, M['metal'], 4)
    for i, b in enumerate(span(-.074, .060, 21)): tube(f'shortstooth{s}{i}', [onto(*fore(*zp(a, b)), .0065) for a in (-.0095, 0, .0095)], .0024, M['metal'], 2)
    top = onto(*fore(*zp(0, .070)), .010); tube(f'shortsslide{s}', [onto(*fore(*zp(0, b)), .011) for b in (.082, .070, .056)], .0115, M['metal'], 4)
    tube(f'shortspull{s}', [top + np.array((0, -.010, .004)), top + np.array((s * .006, -.017, -.016)), top + np.array((s * .010, -.015, -.050)), top + np.array((s * .011, -.013, -.062))], .0062, M['metal'], 4)
    for e in (-.092, .094): stitch([fore(*zp(a, e)) for a in span(-.026, .026, 12)], .0135, .0100)
    for a in (-.027, .027): stitch([fore(*zp(a, b)) for b in span(-.088, .090)])
stitch([fore(.092, z) for z in span(.975, .905)] + [fore(.092 - .082 * math.sin(a) ** 2 * 1., .905 - .050 * math.sin(a)) for a in span(0, 1.5, 30)]); stitch([fore(.082, z) for z in span(.975, .905)])
for z in (S.WAIST[0] + .010, S.WAIST[1] - .014): stitch([ring(t, z) for t in span(-1.72, 1.72, 220)])
c = onto(*fore(.045, 1.030), .004); tube('shortsbutton', [c, c + np.array((0, -.010, 0))], .024, M['metal'], 2); tube('shortsbuttonrim', [c + np.array((.017 * math.cos(a), -.0115, .017 * math.sin(a))) for a in span(0, 6.283, 20)], .0035, M['metal'], 2)
add('shortsthread', TV, TF, M['thread'])
solid('legs', S.legs, (-.5, -.1, .25), (.5, .1, 1.08), .010, M['leg'], 3000)
solid('soles', S.sole, (-.85, -.85, -.03), (.85, .5, .3), .0085, M['sole'], 20000)
solid('uppers', S.upper, (-.85, -.85, .06), (.85, .5, .55), .0058, M['white'], 60000)
solid('tongues', S.tongue, (-.65, -.5, .2), (.65, .2, .6), .006, M['white'], 9000)
solid('frame', S.frame, (-.8, -.85, 2.35), (.8, .38, 3.0), .0085, M['frame'], 12000)
solid('lens', S.lens, (-.65, -.8, 2.42), (.65, -.55, 2.9), .008, M['lens'], 5000)

def ball(name, c, r, mat, seg=64):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=c); o = bpy.context.object; o.name = name; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); o.select_set(False); return o
def dome(name, c, r, angle, aim, mat, squash=1):  # part of a sphere facing `aim`
    V, F, n, m = [], [], 40, 10; q = Vector((0, 0, 1)).rotation_difference(Vector(aim).normalized())
    for i in range(m + 1):
        for j in range(n):
            a, b = angle * i / m, j / n * 2 * math.pi; V.append(Vector(c) + q @ Vector((math.sin(a) * math.cos(b), math.sin(a) * math.sin(b), math.cos(a))) * r)
    F = [(i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n) for i in range(m) for j in range(n)]
    return add(name, V, F, mat)
for s, n in ((1, 'L'), (-1, 'R')):
    c = (S.EYE[0] * s, S.EYE[1], S.EYE[2]); aim = (.05 * s, -1, -.06)
    ball('eye' + n, c, S.EYE_R, M['eye']); dome('iris' + n, c, S.EYE_R + .002, .50, aim, M['iris']); dome('pupil' + n, c, S.EYE_R + .004, .29, aim, M['pupil'])
    dome('glint' + n, c, S.EYE_R + .006, .07, (aim[0] - .22, -1, .10), M['stripe'])
    dome('lid' + n, c, S.EYE_R + .016, 1.10, (.16 * s, -.42, .95), M['lid']); dome('lidlow' + n, c, S.EYE_R + .012, .78, (0, -.30, -1), M['lid'])
    # laces
    si, co = math.sin(S.TURN), math.cos(S.TURN)
    def world(u, v, z): return (s * (S.FOOT[0] + u * co + v * si), S.FOOT[1] - (v * co - u * si), z)
    def topz(u, v):
        zs = np.linspace(.15, .6, 200); w = world(u, v, 0); a_ = (np.full(200, w[0]), np.full(200, w[1]), zs); f = np.minimum(S.upper(*a_), S.tongue(*a_)); inside = zs[f < 0]
        return float(inside.max()) if len(inside) else .3
    for i in range(5):
        v = .045 + i * .05; pts = []
        for j in range(7):
            u = -.115 + j * .035; pts.append(world(u, v + (.028 if i % 2 else -.028) * (j / 6 - .5), topz(u, v) + .013 - .034 * abs(j / 3 - 1) ** 6))
        tube(f'lace{n}{i}', pts, .0135, M['lace'])
    for g in (1, -1):
        tube(f'loop{n}{g}', [world(-.01, .03, .405), world(g * .07, .07, .43), world(g * .15, .10, .37), world(g * .16, .13, .30), world(g * .09, .10, .35), world(-.01, .035, .40)], .0125, M['lace'])
for kind, list_ in (('crest', S.CREST), ('tail', S.TAIL)):
    for i, (b, t, w, bend, face) in enumerate(list_): feather(f'{kind}{i}', b, t, w, bend, face, M['feather'])
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'bird.blend'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'bird.blend'))
if 'noshots' not in sys.argv: exec(open(os.path.join(HERE, 'render.py')).read())
