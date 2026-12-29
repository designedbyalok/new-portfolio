"""Run after build.py: Blender -b bird.blend --python export.py
Writes site/bird.glb (skinned model) and site/fur.bin (one record per strand)."""
import bpy, sys, os, math, struct, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import sculpt as S
OUT = os.path.join(HERE, 'site'); sc = bpy.context.scene; rng = np.random.default_rng(4)
for o in list(sc.objects):
    if o.type != 'MESH' or o.name.startswith('Plane'): bpy.data.objects.remove(o)
parts = [o for o in sc.objects]
# --- soft contact shading, kept on the points
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.device = 'CPU'
sc.world = bpy.data.worlds.new('ao'); sc.world.light_settings.distance = .55
bpy.data.objects['lens'].hide_render = True
ARMS = ('sleeves', 'cuffs', 'hands')
for o in parts:
    c = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = c
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    if o.name == 'lens': c.data.foreach_set('color', [1.0] * len(c.data) * 4); continue
    if o.name.startswith(('crest', 'tail')) and o.name[-1].isdigit():  # thin blades: shade from the quill's base to its tip
        i = np.arange(len(c.data)); r = i // 18; row = r / 72; across = np.abs(i % 9 / 4 - 1); v = np.clip((.42 + .7 * row) * (.88 + .12 * ((r + (across * 5).astype(int)) % 4 != 0)) * (.86 + .14 * across) + .25 * (across < .1), 0, 1); a = np.ones((len(v), 4)); a[:, :3] = v[:, None]; c.data.foreach_set('color', a.ravel().tolist()); continue
    # arms move, so they must not leave their shade on the hoodie, nor the hoodie on them
    for q in parts: q.hide_render = q.name == 'lens' or (q.name == 'frame' and q is not o) or (q is not o if o.name in ARMS else q.name in ARMS)
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
# painted details, multiplied into the shading
def paint(name, fn):
    o = bpy.data.objects[name]; n = len(o.data.vertices); p = np.empty(n * 3); o.data.vertices.foreach_get('co', p); c = o.data.color_attributes['Col']; a = np.empty(n * 4, np.float32); c.data.foreach_get('color', a); a = a.reshape(-1, 4)
    a[:, :3] = np.clip(a[:, :3] * fn(*p.reshape(-1, 3).T), 0, 1); c.data.foreach_set('color', a.ravel())
rgb = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
def mix(n, *layers):
    out = np.ones((n, 3))
    for w, col in layers: out += (rgb(col) - out) * np.asarray(w, float)[:, None]
    return out
def shoe(x, y, z):
    u, v, z = S.foot(x, y, z); out = np.abs(u) > .10; toe = v - .30 + 1.3 * u * u; heel = -(v + .19) + .35 * (z - .2)
    return mix(len(u), (S.step(-.006, .006, heel), '#2aa9f5'), ((S.step(-.006, .006, toe)) * S.step(.225, .205, z), '#e3e8ee'), (S.step(.006, -.004, S.marks(u, v, z)) * out, '#1f8fe6'))
def tread(x, y, z):
    u, v, z = S.foot(x, y, z); h = z - .05 * S.step(.28, .55, v) ** 2; return mix(len(u), (S.step(.062, .052, h), '#2aa9f5'))
paint('uppers', shoe); paint('soles', tread)
paint('tongues', lambda x, y, z: mix(len(x), (S.step(.462, .478, z), '#2aa9f5')))
# --- skeleton
ad = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', ad); sc.collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
E = S.EYE
ARM = []; at_ = lambda a, f=0, o=0: S.SH + S.DOWN * a + S.OUTW * o - np.array((0, f, 0))
for sd, k in (('L', 1), ('R', -1)):
    put = lambda n, p, up: ARM.append((n + sd if n[0] != 'f' else 'f' + sd + n[1:], (float(p[0] * k), float(p[1]), float(p[2])), up if up == 'spine' else (up + sd if up[0] != 'f' else 'f' + sd + up[1:])))
    put('sh', at_(0), 'spine'); put('el', at_(S.UPPER), 'sh'); put('ha', at_(S.WRIST), 'el')
    for i, (b0, f0, da, df, L, r) in enumerate(S.FINGERS): put(f'f{i}a', at_(b0, f0), 'ha'); put(f'f{i}b', at_(b0 + da * L * .48, f0 + df * L * .48), f'f{i}a')
for kind, list_, up in (('c', S.CREST, 'head'), ('t', S.TAIL, 'spine')):
    for i, f in enumerate(list_):
        for k in range(3): ARM.append((f'{kind}{i}{"abc"[k]}', tuple(map(float, S.quill(f, S.JOINTS[k]))), up if k == 0 else f'{kind}{i}{"abc"[k - 1]}'))
for n, at, up in (('root', (0, 0, 0), None), ('spine', (0, 0, .95), 'root'), ('head', (0, 0, 2.12), 'spine'), ('jaw', (0, -.545, 2.475), 'head'), ('lidL', E, 'head'), ('lidR', (-E[0], E[1], E[2]), 'head'),
  ('footL', (.36, 0, .42), 'root'), ('footR', (-.36, 0, .42), 'root'), *ARM):
    b = ad.edit_bones.new(n); b.head = at; b.tail = (at[0], at[1], at[2] + .2); b.roll = 0
    if up: b.parent = ad.edit_bones[up]
bpy.ops.object.mode_set(mode='OBJECT')
def handweights(a, o, f):
    d = np.stack([S.finger(a, o, f, i) for i in range(4)]); best = d.argmin(0); W = {}; used = np.zeros(len(a))
    for i, (b0, f0, da, df, L, r) in enumerate(S.FINGERS):
        t = ((a - b0) * da + (f - f0) * df) / L; k = S.step(-.22, .12, t) * (best == i) * S.step(.05, .0, d[i]); m = S.step(.34, .62, t)
        W[f'f{i}a'] = k * (1 - m); W[f'f{i}b'] = k * m; used += k
    k = S.step(S.WRIST - .06, S.WRIST + .05, a); W['ha'] = (1 - used) * k; W['el'] = (1 - used) * (1 - k); return W
def weigh(o):
    p = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', p); x, y, z = p.reshape(-1, 3).T; n, one, w = o.name, np.ones(len(x)), {}
    side = 'L' if n.endswith('L') or 'L' in n[4:] else 'R'
    if n == 'body': h = S.step(1.95, 2.45, z); w = {'head': h, 'spine': 1 - h}
    elif n in ('hoodie', 'pocket'): w = {'spine': one}
    elif n in ('sleeves', 'cuffs', 'hands'):
        a, o_, f = S.arm(x, y, z); left = x > 0
        for sd, m in (('L', left), ('R', ~left)):
            if n == 'sleeves': k = S.step(.36, .68, a); w['sh' + sd] = (1 - k) * m; w['el' + sd] = k * m
            elif n == 'cuffs': w['el' + sd] = one * m
            else:
                for b, v in handweights(a, o_, f).items(): w[b[:1] + sd + b[1:] if b[0] == 'f' else b + sd] = v * m
    elif n.startswith('shorts'):  # hips follow the body, each leg follows its foot a little
        a = S.step(.80, 1.06, z); k = .30 * S.step(.84, .56, z); lf = S.step(-.03, .03, x); w = {'spine': a, 'footL': k * lf, 'footR': k * (1 - lf), 'root': 1 - a - k}
    elif n == 'legs': a = S.step(.95, .45, z); w = {'footL': a * (x > 0), 'footR': a * (x < 0), 'root': 1 - a}
    elif n in ('soles', 'uppers', 'tongues') or n.startswith(('lace', 'loop')): w = {'footL': (x > 0) * one, 'footR': (x <= 0) * one}
    elif n.startswith(('crest', 'tail')):
        q = np.arange(len(x)) // 18 / 72; b1, b2 = S.step(.22, .46, q), S.step(.55, .79, q); k = n[0] + n[-1]; w = {k + 'a': 1 - b1, k + 'b': b1 * (1 - b2), k + 'c': b1 * b2}
    elif n.startswith('lid') and not n.startswith('lidlow'): w = {'lid' + n[3]: one}
    elif n in ('beak_low', 'lick'): w = {'jaw': one}
    else: w = {'head': one}
    for k, v in w.items():
        g = o.vertex_groups.new(name=k); v = np.asarray(v, float); q = np.round(v, 3)
        for val in np.unique(q[q > 0]): g.add(np.nonzero(q == val)[0].tolist(), float(val), 'REPLACE')
for o in parts: weigh(o)
# --- fur, placed on the bare feathers only
def soup(o):
    me = o.data; me.calc_loop_triangles(); t = np.empty(len(me.loop_triangles) * 3, int); me.loop_triangles.foreach_get('vertices', t); p = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', p); return p.reshape(-1, 3), t.reshape(-1, 3)
def scatter(o, n):
    p, t = soup(o); a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    i = rng.choice(len(t), n, p=ar / ar.sum()); u, v = rng.random((2, n)); f = u + v > 1; u[f], v[f] = 1 - u[f], 1 - v[f]
    ao = np.empty(len(o.data.vertices) * 4, np.float32); o.data.color_attributes['Col'].data.foreach_get('color', ao); ao = ao.reshape(-1, 4)[:, 0]
    return a[i] + (b[i] - a[i]) * u[:, None] + (c[i] - a[i]) * v[:, None], ao[t[i]].mean(1)
def grad(fn, p, e=.004):
    I = np.eye(3) * e; g = np.stack([fn(*(p + I[k]).T) - fn(*(p - I[k]).T) for k in range(3)], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9)
clothes = lambda x, y, z: np.minimum(np.minimum(S.hoodie(x, y, z, False), S.hood(x, y, z, False)), S.shorts(x, y, z, False))
def solidstuff(x, y, z): return np.minimum(np.minimum(clothes(x, y, z), S.frame(x, y, z)), S.beak(x, y, z) - .004)
lin = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
def spaced(p, r):  # even spacing, like real feather tracts
    from mathutils.kdtree import KDTree
    t = KDTree(len(p)); [t.insert(q, i) for i, q in enumerate(p)]; t.balance(); free = np.ones(len(p), bool); pick = []
    for i in range(len(p)):
        if free[i]:
            pick.append(i)
            for _, j, _ in t.find_range(p[i], r[i]): free[j] = False
    return np.array(pick)
def grow(o, fn, n, long, kind, blade=0, tufts=None):
    p, ao = scatter(o, n); N = grad(fn, p); x, y, z = p.T
    keep = clothes(*(p + N * .012).T) > .004 if kind == 'body' else S.arm(x, y, z)[0] > S.WRIST - .07
    eye = np.minimum(np.linalg.norm(p - np.array(S.EYE), axis=1), np.linalg.norm(p - np.array(S.EYE) * (-1, 1, 1), axis=1)); keep &= eye > S.EYE_R + .012; keep &= S.beak(x, y, z) > .004
    p, N, ao, eye = p[keep], N[keep], ao[keep], eye[keep]; x, y, z = p.T
    if kind == 'body':  # nothing grows in the hidden gap under the hood
        k = (z > S.neckline(np.arctan2(x, -y))[0] + .02) | ((z < 1.12) & (z > 1.0)); p, N, ao, eye = p[k], N[k], ao[k], eye[k]; x, y, z = p.T
    if kind == 'body':  # combed away from the beak, then down the neck
        T = p - np.array((0, -.62, 2.56)); T = unit(T) * 1.0 + np.array((0, .25, 0)) - np.array((0, 0, 1.0))[None] * S.step(2.75, 2.2, z)[:, None]
        L = long * (.55 + .45 * S.step(.2, .42, eye)) * (.45 + .55 * S.step(.0, .22, S.beak(x, y, z))) * (1 + .35 * S.step(2.5, 2.2, z)) * (1 + .25 * S.step(3.1, 3.4, z)) * (1 - .62 * (z < 1.14)); lift = .12 if blade else .34
    else:  # combed toward the tip of each feather
        a, o_, f = S.arm(x, y, z); best = np.stack([S.finger(a, o_, f, i) for i in range(4)]); g = best.argmin(0); on = (best.min(0) < .012)[:, None]; F = np.array(S.FINGERS); s = np.sign(x)[:, None] * np.array((1, 0, 0)) + np.array((0, 1, 1))
        fd = (S.DOWN[None] * F[g, 2:3] - np.array((0, 1, 0))[None] * F[g, 3:4]) * s; T = np.where(on, fd, S.DOWN[None] * s); t = ((a - F[g, 0]) * F[g, 2] + (f - F[g, 1]) * F[g, 3]) / F[g, 4]
        L = long * (1 + .5 * S.step(.75, 1, t) * on[:, 0]); lift = .10 if blade else .22
    if blade:
        s_ = spaced(p, np.maximum(L * blade, .014)); p, N, ao, eye, L, T = p[s_], N[s_], ao[s_], eye[s_], L[s_], T[s_]; x, y, z = p.T
        if kind == 'hand': g, on, t = g[s_], on[s_], t[s_]
    T = unit(T - N * (T * N).sum(1)[:, None]); D = unit(N * lift + T + rng.normal(0, .05 if blade else .12, p.shape))
    L = L * (rng.uniform(.9, 1.12, len(p)) if blade else rng.uniform(.65, 1.15, len(p)))
    # clumps: tips lean toward a shared centre
    tip = p + D * L[:, None]
    if tufts is not None:
        c, cv = tufts; near = np.empty(len(p), int)
        for i in range(0, len(p), 2000): near[i:i + 2000] = ((p[i:i + 2000, None] - c[None]) ** 2).sum(2).argmin(1)
        tip += (c[near] + cv[near] * .95 - tip) * rng.uniform(.10, .45, len(p))[:, None]
    # strands bend out of clothes, glasses and beak instead of passing through
    for _ in range(6):
        for f in (.5, 1):
            q = p + (tip - p) * f; d = solidstuff(*q.T) if kind == 'body' else np.ones(len(q)); hit = d < .008
            if hit.any(): tip[hit] += grad(solidstuff, q[hit]) * np.clip(.010 - d[hit], 0, .05)[:, None] / f
    if blade:  # follow the body where it curves outward, so no feather sinks into the skin
        for f in (.4, .7, 1): q = p + (tip - p) * f; tip += N * (np.clip(.016 * f - fn(*q.T), 0, .06) / f)[:, None]
    d = solidstuff(*tip.T) if kind == 'body' else np.ones(len(tip)); short = np.where(d < 0, .3, 1); V = (tip - p) * short[:, None]
    base, light, shade = lin('#0a9df2'), lin('#2cc4ff'), lin('#0a7bdc')
    k = np.clip(.5 + .28 * N[:, 2] + rng.normal(0, .22, len(p)), 0, 1)[:, None]; col = shade + (light - shade) * k; col = col * .6 + base * .4
    dark = S.step(.34, .22, eye) * .25; col = col * (1 - dark)[:, None]
    bone = np.zeros(len(p), int)
    if kind == 'hand': bone = np.where(x > 0, 2, 3); fb = 4 + 2 * g + (t > .48) + np.where(x > 0, 0, 8); bone = np.where(on[:, 0] & (t > .0), fb, bone)
    hw = S.step(1.95, 2.45, z) if kind == 'body' else np.ones(len(p))
    print('FUR', o.name, len(p), 'shortened', int((short < 1).sum())); return p, N, V, col, ao, bone, hw
def fuzz(name, fn, n, long):  # the soft nap on the fleece
    o = bpy.data.objects[name]; p, ao = scatter(o, n); N = grad(fn, p); keep = S.body(*p.T) > .03; p, N, ao = p[keep], N[keep], ao[keep]
    D = unit(N * .8 + rng.normal(0, .45, p.shape) + np.array((0, 0, -.5))); V = D * (long * rng.uniform(.5, 1.3, len(p)))[:, None]
    col = lin('#86d322') * rng.uniform(.85, 1.2, (len(p), 1)); print('FUZZ', name, len(p)); return p, N, V, col, ao, np.full(len(p), 3), np.zeros(len(p))
O = bpy.data.objects
blades = [grow(O['body'], S.body, 90000, .165, 'body', .235), grow(O['hands'], S.hand, 30000, .115, 'hand', .24)]
sets = [grow(O['body'], S.body, 110000, .085, 'body', 0, (blades[0][0], blades[0][2])), grow(O['hands'], S.hand, 12000, .045, 'hand', 0, (blades[1][0], blades[1][2]))]
yup = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
def pack(sets, most, file):
    P, N, V, C, A, B, W = [np.concatenate(v) for v in zip(*sets)]; order = rng.permutation(len(P))[:most]   # shuffled, so a phone can draw just the first part
    P, N, V, C, A, B, W = [v[order] for v in (P, N, V, C, A, B, W)]
    rec = np.zeros(len(P), dtype=[('p', '<i2', 3), ('b', 'u1'), ('w', 'u1'), ('v', '<i2', 3), ('ao', 'u1'), ('s', 'u1'), ('n', 'i1', 3), ('_', 'i1'), ('c', 'u1', 3), ('_2', 'u1')])
    rec['p'] = np.round(yup(P) / 4 * 32767); rec['v'] = np.round(yup(V) / .5 * 32767); rec['n'] = np.round(yup(N) * 127); rec['c'] = np.clip(C ** (1 / 2.2) * 255, 0, 255); rec['ao'] = np.clip(A * 255, 0, 255); rec['b'] = B; rec['w'] = W * 255; rec['s'] = rng.integers(0, 256, len(P))
    open(os.path.join(OUT, file), 'wb').write(rec.tobytes()); print(file, len(rec), rec.itemsize, 'bytes each')
pack(blades, 10**6, 'feathers.bin'); pack(sets, 26000, 'fur.bin')
# --- where the front of the cloth is, so the strings can lie on it
import json
xs, zs, ys = np.linspace(-.4, .4, 17), np.linspace(1.0, 2.2, 49), np.linspace(-1.15, -.3, 500); X, Z, Y = np.meshgrid(xs, zs, ys, indexing='ij')
f = np.minimum(np.minimum(S.hoodie(X, Y, Z, False), S.pocket(X, Y, Z)), S.hood(X, Y, Z, False)) < 0; depth = np.where(f.any(2), -ys[f.argmax(2)], 0)
quills = {k: [[[float(p[0]), float(p[2]), -float(p[1])] for p in (S.quill(q, t) for t in S.JOINTS)] for q in l] for k, l in (('c', S.CREST), ('t', S.TAIL))}
json.dump({'front': np.round(depth, 4).tolist(), 'quills': quills}, open(os.path.join(OUT, 'rig.json'), 'w'))
# --- join by material and write the model
groups = {}
for o in parts: groups.setdefault(o.data.materials[0].name, []).append(o)
for name, os_ in groups.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in os_]; bpy.context.view_layer.objects.active = os_[0]
    if len(os_) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = o.data.name = name; o.parent = rig; m = o.modifiers.new('rig', 'ARMATURE'); m.object = rig; o.hide_render = False
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'bird.glb'), export_format='GLB', use_selection=True, export_animations=False, export_yup=True, export_vertex_color='ACTIVE', export_all_influences=False, export_skins=True)
print('TRIS', sum(len(p.vertices) - 2 for o in sc.objects if o.type == 'MESH' for p in o.data.polygons)); print('SIZE', {f: os.path.getsize(os.path.join(OUT, f)) for f in ('bird.glb', 'fur.bin', 'feathers.bin')})
