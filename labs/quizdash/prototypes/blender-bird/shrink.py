"""Run after export.py: Blender -b --factory-startup --python-exit-code 1 --python shrink.py -- OUT.qdb
A lighter copy of the bird for the game: fewer triangles, smaller numbers, one gzip file. Read by assets.js."""
import bpy, sys, os, json, struct, gzip, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(HERE, 'site'); OUT = sys.argv[sys.argv.index('--') + 1]
KEEP = dict(hoodie=26000, sleeve=26000, pocket=13000, shorts=26000, skin=12000, white=24000, sole=9000, lace=8000, rib=9000, frame=8000, lens=2000, beak=7000)
SHINY = {'lens', 'frame', 'beak'}   # reflections show every rounding step
DROP = {'eye', 'iris', 'pupil', 'stripe', 'lid', 'feather'}   # drawn live instead
raw = open(os.path.join(SITE, 'bird.glb'), 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + n]); D = raw[28 + n:]
def acc(i):
    a = G['accessors'][i]; v = G['bufferViews'][a['bufferView']]; t = {5120: 'i1', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}[a['type']]
    x = np.frombuffer(D, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k); return x / np.iinfo(t).max if a.get('normalized') else x
def slim(P, C, J, W, T, want):
    _, first, inv = np.unique(np.round(P, 5), axis=0, return_index=True, return_inverse=True); P, C, J, W, T = P[first], C[first], J[first], W[first], inv.reshape(-1)[T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], T.tolist()); o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o)
    me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    for j in np.unique(J[W > 0]): 
        g = o.vertex_groups.new(name=str(j)); w = (W * (J == j)).sum(1); q = np.round(w, 2)
        for val in np.unique(q[q > 0]): g.add(np.nonzero(q == val)[0].tolist(), float(val), 'REPLACE')
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, want / len(T)); m.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh(); q.calc_loop_triangles(); k = len(q.vertices)
    p = np.empty(k * 3); q.vertices.foreach_get('co', p); nn = np.empty(k * 3); q.vertex_normals.foreach_get('vector', nn); c = np.empty(k * 4, np.float32); q.color_attributes['Col'].data.foreach_get('color', c); t = np.empty(len(q.loop_triangles) * 3, int); q.loop_triangles.foreach_get('vertices', t)
    ids = [int(g.name) for g in o.vertex_groups]; j, w = np.zeros((k, 4), int), np.zeros((k, 4))
    for i, v in enumerate(q.vertices):
        for s, g in enumerate(sorted(v.groups, key=lambda g: -g.weight)[:4]): j[i, s], w[i, s] = ids[g.group], g.weight
    return p.reshape(-1, 3), nn.reshape(-1, 3), c.reshape(-1, 4)[:, :3], j, w, t.reshape(-1, 3)
blob = bytearray(); meshes = []; tris = 0
def put(v, wide=False):   # step from the one before, sign folded in, one byte plane at a time
    v = np.asarray(v, np.int64); d = np.diff(v, prepend=0); z = np.where(d >= 0, d * 2, -d * 2 - 1); assert z.max() < (65536 if wide else 256), z.max()
    blob.extend((z & 255).astype(np.uint8).tobytes()); 
    if wide: blob.extend((z >> 8).astype(np.uint8).tobytes())
for M in G['meshes']:
    pr = M['primitives'][0]; mat = G['materials'][pr['material']]; name = mat['name']
    if name in DROP: continue
    A = pr['attributes']; P, N, C, J, W, T = acc(A['POSITION']), acc(A['NORMAL']), acc(A['COLOR_0'])[:, :3], acc(A['JOINTS_0']).astype(int), acc(A['WEIGHTS_0']), acc(pr['indices']).reshape(-1, 3).astype(int)
    if name in KEEP: P, N, C, J, W, T = slim(P, C, J, W, T, KEEP[name])
    # order: triangles by place, points by first use, so neighbours sit together in the file
    c = P[T].mean(1); lo, sp = P.min(0), np.maximum(np.ptp(P, 0), 1e-6); g = ((c - lo) / sp * 31).astype(int); key = np.zeros(len(T), int)
    for b in range(5):
        for k in range(3): key |= ((g[:, k] >> b) & 1) << (3 * b + k)
    T = T[np.argsort(key, kind='stable')]; r = T.argmin(1); T = np.stack([T[np.arange(len(T)), (r + k) % 3] for k in range(3)], 1)
    u, first = np.unique(T, return_index=True); order = u[np.argsort(first)]; to = np.full(len(P), -1); to[order] = np.arange(len(order)); T = to[T]; P, N, C, J, W = (x[order] for x in (P, N, C, J, W))
    N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); W = W / W.sum(1, keepdims=True); w = np.round(W * 100).astype(int); J = J * (w > 0); slots = int((w > 0).any(0).nonzero()[0].max()) + 1
    tones = 1 if np.abs(C - C[:, :1]).max() < .02 else 3; at = len(blob)
    for k in range(3): put(np.round((P[:, k] - lo[k]) / sp[k] * 16383), True)
    for k in range(3): put(np.round(N[:, k] * (16383 if name in SHINY else 63)), name in SHINY)
    for k in range(tones): put(np.round(np.sqrt(np.clip(C[:, k], 0, 1)) * 127))
    for k in range(slots): put(J[:, k]); put(w[:, k])
    put(T.ravel(), True) if len(P) < 32768 else sys.exit('too many points')
    pb = mat.get('pbrMetallicRoughness', {}); tris += len(T); print('PART', name, len(T), len(P), 'tones', tones, 'slots', slots)
    meshes.append(dict(name=name, n=len(P), t=len(T), at=at, min=lo.tolist(), span=sp.tolist(), tones=tones, shiny=name in SHINY, slots=slots, color=pb.get('baseColorFactor', [1, 1, 1, 1])[:3], rough=pb.get('roughnessFactor', 1)))
skin = G['skins'][0]; bones = [i for i, d in enumerate(G['nodes']) if 'mesh' not in d]; here = {i: k for k, i in enumerate(bones)}; up = {c: i for i, d in enumerate(G['nodes']) for c in d.get('children', [])}
nodes = [dict(name=G['nodes'][i].get('name', ''), t=G['nodes'][i].get('translation', [0, 0, 0]), r=G['nodes'][i].get('rotation', [0, 0, 0, 1]), up=here[up[i]] if i in up else -1, joint=i in skin['joints']) for i in bones]
assert not any('scale' in G['nodes'][i] or 'matrix' in G['nodes'][i] for i in bones)
parts = {}
for k, f, most in (('fur', 'fur.bin', 18000), ('feathers', 'feathers.bin', 10 ** 6)):
    while len(blob) % 4: blob.append(0)
    b = open(os.path.join(SITE, f), 'rb').read()[:most * 24]; parts[k] = [len(blob), len(b)]; blob.extend(b)
head = json.dumps(dict(nodes=nodes, joints=[here[j] for j in skin['joints']], inverse=acc(skin['inverseBindMatrices']).round(6).tolist(), meshes=meshes, parts=parts, rig=json.load(open(os.path.join(SITE, 'rig.json')))), separators=(',', ':')).encode(); head += b' ' * (-len(head) % 4)
os.makedirs(os.path.dirname(OUT), exist_ok=True); open(OUT, 'wb').write(gzip.compress(struct.pack('<I', len(head)) + head + bytes(blob), 9, mtime=0)); print('TRIS', tris, 'FILE', os.path.getsize(OUT))
