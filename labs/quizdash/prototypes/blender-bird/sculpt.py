"""Shapes for the Quizdash test bird, as distance fields. Z is up and the bird faces -Y.
Fields blend smoothly, so folds, seams and openings can be sculpted, then turned into meshes."""
import numpy as np

def length(*a): return np.sqrt(sum(v * v for v in a))
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def ell(x, y, z, c, r):
    x, y, z = x - c[0], y - c[1], z - c[2]
    k0 = length(x / r[0], y / r[1], z / r[2]); k1 = length(x / r[0]**2, y / r[1]**2, z / r[2]**2)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(x, y, z, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a
    t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d @ d), 0, 1)
    return length(x - a[0] - t * d[0], y - a[1] - t * d[1], z - a[2] - t * d[2]) - (ra + (rb - ra) * t)
def box2(u, v, hu, hv, r):
    qu, qv = np.abs(u) - hu + r, np.abs(v) - hv + r
    return length(np.maximum(qu, 0), np.maximum(qv, 0)) + np.minimum(np.maximum(qu, qv), 0) - r
def bump(x, w): return np.exp(-(x / w) ** 2)

EYE = (.245, -.47, 2.66); EYE_R = .205

def body(x, y, z):
    ax = np.abs(x)
    d = ell(x, y, z, (0, 0, 2.70), (.65, .62, .74))
    d = smin(d, ell(x, y, z, (0, 0, 1.95), (.70, .66, .80)), .40)
    d = smin(d, ell(x, y, z, (0, .02, 1.42), (.76, .70, .52)), .30)
    d = smin(d, ell(ax, y, z, (.27, -.40, 2.40), (.27, .24, .20)), .16)          # cheeks
    d = smax(d, -(length(ax - EYE[0], y - EYE[1], z - EYE[2]) - EYE_R - .012), .05)  # sockets
    d = smin(d, cap(ax, y, z, (.07, -.605, 2.775), (.45, -.46, 2.895), .075, .06), .09)  # heavy brow
    return d

def beak(x, y, z, lower=False):
    if lower:
        d = cap(x * .8, y, z, (0, -.58, 2.445), (0, -.80, 2.385), .10, .028)
        return smax(d, z - (2.455 + (y + .6) * .22), .015)
    d = cap(x * .82, y, z, (0, -.56, 2.53), (0, -.80, 2.51), .15, .085)
    d = smin(d, cap(x, y, z, (0, -.80, 2.50), (0, -.945, 2.385), .075, .016), .07)
    d = smax(d, -(z - (2.45 + (y + .6) * .25)), .02)
    return d

def neckline(t):  # the hood roll's centre height, radius and size by angle; t = 0 faces forward
    front, back = bump(t, .50), step(1.3, 2.8, np.abs(t))
    return 2.20 + .20 * back - .34 * front, .70 + .03 * back + .03 * front, .150 + .075 * back - .055 * front

def hood(x, y, z, detail=True):
    t = np.arctan2(x, -y); zc, R, r = neckline(t); rho = length(x, y * 1.04)
    a, b = rho - R, z - zc
    lean = a * .92 - b * .38, b * .92 + a * .38          # the fold leans outward
    d = length(lean[0], lean[1] * .68) - r
    if detail:
        d = d - .016 * np.sin(t * 8 + z * 9) * step(.7, 1.5, np.abs(t)) - .007 * np.sin(t * 19 - z * 6) * step(.5, 1.2, np.abs(t))
        d = d + .013 * bump(lean[1] - .55 * r, .010) * (lean[0] > -.02)               # stitched channel
    bag = ell(x, y, z, (0, .74, 2.10), (.52, .30, .40))
    d = smin(d, bag - .012 * np.sin(z * 16 + x * 3), .14)
    return smax(d, -(body(x, y, z) - .020), .03)

def hoodie(x, y, z, detail=True):
    ax, t = np.abs(x), np.arctan2(x, -y)
    d = ell(x, y, z, (0, 0, 1.62), (.86, .80, .66))
    d = smin(d, ell(x, y, z, (0, .02, 1.88), (.80, .72, .36)), .2)
    d = smin(d, ell(x, y, z, (0, .34, 2.06), (.66, .44, .26)), .12)   # shoulders reach up under the hood
    # a loose waist that blouses over the ribbed hem
    d = smin(d, length(length(x / 1.07, y) - .63, (z - 1.33) * 1.05) - .19, .16)
    if detail:  # armhole seam, then soft drapes across the chest and above the hem
        seam = np.abs(length(ax - .50, (y - .02) * .9, (z - 1.92) * .8) - .32)
        d = d + .012 * bump(seam, .012) * step(.54, .64, ax)
        front = step(.15, .5, ax)
        gather = np.abs(np.sin(t * 9 + 1.7 * np.sin(z * 7) + .6 * np.sin(t * 4))) ** .8        # fullness caught by the ribbed hem
        d = d - .024 * (gather - .5) * bump(z - 1.285, .085) * (.35 + .65 * front)
        roll = puff(z * 34 + 2.4 * np.sin(t * 2 + .5) + .9 * np.sin(t * 5)) * bump(z - 1.40, .11) * step(.42, .70, ax)   # slack folds at the sides
        d = d - .017 * roll - .010 * np.sin(z * 22 + ax * 9) * step(.35, .8, ax) * bump(z - 1.72, .22)
    # hem: ribbed band
    hem = np.maximum(np.abs(length(x / 1.07, y) - .705) - .05, np.abs(z - 1.16) - .085)
    if detail: hem = hem - .006 * np.sin(t * 96)
    d = smax(d, -(z - 1.21), .05)
    d = smin(d, hem - .012, .03)
    # hollow: leave room for the bird
    return smax(d, -(body(x, y, z) - .012), .03)

# The front pocket is its own piece of cloth: sewn along the top and bottom, open along both slanted sides.
PZ, PH = 1.465, .215
def pocket(x, y, z):
    ax = np.abs(x)
    d = ell(x, y, z, (0, 0, 1.62), (.86, .80, .66)); d = smin(d, ell(x, y, z, (0, .02, 1.88), (.80, .72, .36)), .2)
    d = smin(d, length(length(x / 1.07, y) - .63, (z - 1.33) * 1.05) - .19, .16)
    drop = np.clip((PZ + PH - z) / (2 * PH), 0, 1); side = ax - (.335 + .035 * drop + .215 * step(.42, .92, drop) ** 1.3); sewn = PH - np.abs(z - PZ)
    gap = .014 + .030 * step(.01, .09, sewn)
    thick = .012 + .009 * bump(side + .028, .022) + .004 * bump(sewn - .02, .014) - .005 * bump(side + .058, .006) - .005 * bump(sewn - .045, .006)   # turned hems with a line of stitching
    return np.maximum(smax(np.abs(d - gap) - thick, smax(side, -sewn, .03), .012), y)

# Arms are sculpted hanging straight, then bent by the skeleton. `along` runs from shoulder to fingertips.
SH = np.array((.64, .04, 1.95)); DOWN = np.array((.35, 0, -1)) / np.hypot(.35, 1); OUTW = np.array((1, 0, .35)) / np.hypot(.35, 1)
UPPER, FORE = .52, .54; WRIST = UPPER + FORE
def arm(x, y, z):
    px, py, pz = np.abs(x) - SH[0], y - SH[1], z - SH[2]
    return px * DOWN[0] + pz * DOWN[2], px * OUTW[0] + pz * OUTW[2], -py      # along, outward, forward
def puff(s):  # how cloth gathers: round ridges with tight valleys between them
    return 2 * np.abs(np.sin(s / 2)) ** .75 - 1
def sleeve(x, y, z):
    a, o, f = arm(x, y, z); th = np.arctan2(f, o)
    r = np.interp(a, (-.1, 0, .25, .5, .72, .86, .94, .99, 1.03), (.235, .250, .238, .245, .262, .280, .262, .205, .160))
    inner = .35 + .65 * step(-.5, .7, np.sin(th))                                   # tighter creases inside the elbow
    # Cloth on a tube buckles into slanted diamonds, never even rings: two crossing sets of folds, fading in and out.
    def buckle(k, q): return np.maximum(puff(a * k + 2 * th + q), puff(a * k * .86 - 2 * th + .7 * np.sin(th + q)) - .25)
    patch = np.clip(.62 + .5 * np.sin(th * 2 + a * 9 + 1) * np.sin(th - a * 15) + .22 * np.sin(th * 3 - a * 21), .12, 1.15)
    elbow = buckle(38, .4) * bump(a - .53, .16) * inner * patch
    stack = buckle(44, 2.1) * step(.68, .84, a) * step(1.02, .95, a) * (.3 + .7 * patch)   # cloth piles up above the cuff
    twist = np.sin(th * 2 + a * 12) * bump(a - .27, .15)
    r = r + .032 * elbow + .030 * stack + .012 * twist - .012 * bump(a - .07, .012)
    d = np.where(a < 0, length(a, o, f) - .248, (length(o, f) - r) * .75)
    return smax(d, a - 1.03, .03)
def cuff(x, y, z):
    a, o, f = arm(x, y, z); r = length(o, f); ang = np.arctan2(f, o)
    return np.maximum(np.abs(r - .140 - .0035 * np.sin(ang * 34)) - .016, np.abs(a - 1.055) - .060) - .012
# A wing that works as a hand: a soft palm, three long feathers for fingers and one for a thumb.
FINGERS = []                                       # base and direction as (along, forward), then length and size
for f0, an, L, r in ((-.082, -.17, .27, .052), (0, 0, .32, .056), (.082, .17, .28, .052)): FINGERS.append((WRIST + .235, f0, np.cos(an), np.sin(an), L, r))
FINGERS.append((WRIST + .10, .10, .62, .785, .20, .048))
def finger(a, o, f, i):
    b, f0, da, df, L, r = FINGERS[i]; t = np.clip(((a - b) * da + (f - f0) * df) / L, 0, 1)
    wide = r * (1 - .10 * t - .55 * t ** 5)
    return length(a - b - t * L * da, (o - (.012 if i == 1 else 0)) * 1.25, f - f0 - t * L * df) - wide
def palm(a, o, f): return smin(ell(a, o, f, (WRIST + .155, 0, 0), (.175, .078, .135)), cap(a, o, f, (WRIST - .16, 0, 0), (WRIST + .12, 0, 0), .098, .09), .06)
def hand(x, y, z):
    a, o, f = arm(x, y, z); d = palm(a, o, f)
    for i in range(4): d = smin(d, finger(a, o, f, i), .022)
    return d

# Cargo shorts: wide legs, a waistband with loops, slanted zips, a fly and flap pockets on the sides.
LEGX, HEM, WAIST = .362, .435, (.985, 1.075)
def legshape(x, y, z):  # the plain cloth, before any detail
    ax = np.abs(x); flare = .020 * step(.85, .45, z); t = np.arctan2(-y, ax - LEGX)
    k = length((ax - LEGX) / (.338 + flare), (y - .01) / (.375 + flare)); leg = (k - 1) * .35
    leg = leg - .011 * np.sin(t * 4 + 1.1 + 2.2 * np.sin(z * 5)) * step(.86, .60, z)                    # soft drapes toward the hem
    hip = (length(x / .690, (y - .015) / .640) - 1) * .66 + .10 * step(.93, 1.08, z) ** 2
    hip = smax(hip, .775 - z, .16)
    d = smin(leg, hip, .13)
    pull = np.abs(z - .835 - .38 * (ax - .02)); d = d + .009 * bump(pull, .020) * step(.34, .10, ax) + .007 * bump(np.abs(z - .800 - .20 * ax), .014) * step(.30, .06, ax)   # creases spreading from the crotch
    return smax(d, .010 - ax - .5 * step(.77, .83, z), .012)
def sidepocket(x, y, z):  # along the leg's outside: u toward the front, v up
    ax = np.abs(x); t = np.arctan2(-(y - .01), ax - LEGX); return (t - .42) * .36, z
PK = (.170, .490, .738); FL = (.183, .712, .794)     # half width, bottom, top
def rect(u, v, w, lo, hi, r): return box2(u, v - (lo + hi) / 2, w, (hi - lo) / 2, r)
def shorts(x, y, z, detail=True):
    ax = np.abs(x); d = legshape(x, y, z); th = np.arctan2(x, -y); front = y < 0
    if not detail: return smax(smax(d, HEM - z, .01), z - WAIST[1], .01)
    outer = d
    # hem: folded and stitched
    d = d - .007 * step(HEM + .050, HEM + .044, z) + .005 * bump(z - HEM - .047, .005)
    # waistband, gathered with elastic at the back
    back = step(1.75, 2.05, np.abs(th)); band = step(WAIST[0] - .004, WAIST[0] + .004, z)
    d = d - .012 * band + .006 * bump(z - WAIST[0] + .006, .005)
    d = d - .010 * np.sin(th * 46) * back * (band + .7 * step(.86, .985, z) * (1 - band))
    # fly and front seam, seat seam behind
    seam = bump(x, .005) * step(.79, .82, z); d = d + .008 * seam * (1 - band * (y > 0))
    fly = step(.108, .100, x) * step(-.002, .004, x) * step(.872, .880, z + .35 * np.maximum(0, .06 - (.105 - x)) ) * front * (1 - band); d = d - .006 * fly
    # outside seam running down each leg
    u, v = sidepocket(x, y, z); d = d + .006 * bump(u + .155, .005) * (1 - band) * (ax > LEGX)
    # slanted zip openings
    zu, zv = zipspace(ax, z); d = d + .013 * np.exp(-(zu / .010) ** 2) * step(.010, 0, np.abs(zv) - .078) * front - .005 * bump(np.abs(zu) - .020, .008) * step(.015, 0, np.abs(zv) - .085) * front
    # cargo pocket, its folded side and its flap
    side = ax > LEGX - .05
    bag = np.where(side, rect(u, v, *PK, .022), 1.); puffed = .034 + .012 * np.clip(-bag / .08, 0, 1)
    pk = smax(outer - puffed, bag, .012); pk = pk + .005 * bump(bag + .016, .005) + .006 * bump(u + .075, .005) * step(-.02, -.03, bag)
    d = smin(d, pk, .006)
    lid = np.where(side, rect(u, v + .010 * np.cos(u * 9), *FL, .012), 1.); fl = smax(outer - .056 - .004 * np.clip(-lid / .05, 0, 1), lid, .010) + .005 * bump(lid + .015, .005)
    d = np.minimum(d, fl)
    # belt loops
    for a in (.62, 1.45, 2.45): d = np.minimum(d, smax(outer - .030, box2((np.abs(th) - a) * .62, z - 1.028, .017, .056, .006), .006))
    d = smax(d, HEM - z, .008); d = smax(d, z - WAIST[1], .010)
    inner = smax(outer + .026, z - 1.0, .02); return smax(d, -inner, .008)
def zipspace(ax, z):  # across and along the slanted zip
    s, c = np.sin(.40), np.cos(.40); a, b = ax - .515, z - .895; return a * c + b * s, b * c - a * s

def legs(x, y, z):
    ax = np.abs(x); d = cap(ax, y, z, (.33, 0, 1.0), (.34, 0, .36), .066, .062)
    return d - .008 * np.maximum(0, np.sin(z * 75)) * step(.80, .6, z)

FOOT, TURN = (.37, -.14), .22
def foot(x, y, z):  # into one shoe's own space: v runs from heel (-) to toe (+)
    s, c = np.sin(TURN), np.cos(TURN); u, w = np.abs(x) - FOOT[0], -(y - FOOT[1])
    return u * c - w * s, w * c + u * s, z

def last(u, v):  # outline of a shoe from above
    wide = .205 + .045 * step(-.1, .34, v) - .02 * bump(v + .05, .16)
    bend = .035 * step(-.1, .5, v)
    return np.maximum(length((u + bend) / wide, np.maximum(np.maximum(v - .27, -(v + .23)), 0) / .24) - 1, -9) * .2

def sole(x, y, z):
    u, v, z = foot(x, y, z); o = last(u, v)
    lift = .05 * step(.28, .55, v) ** 2
    flare = o - .028 - .018 * np.sin(np.clip((z - lift) / .17, 0, 1) * np.pi)
    d = smax(flare, np.abs(z - lift - .085) - .082, .035)
    d = d + .016 * bump(z - lift - .105, .010) + .010 * bump(z - lift - .145, .007)
    a = np.arctan2(u, v) * 1.0
    d = d + .018 * step(.2, .9, np.sin(v * 46 + 2 * np.sin(a))) * step(.075, .055, z - lift)
    return d

def upper(x, y, z, panels=True):
    u, v, z = foot(x, y, z); o = last(u, v)
    top = .40 - .20 * step(-.02, .30, v) - .05 * step(.28, .5, v)
    top = top + .07 * step(-.20, -.34, v)
    round_ = length(np.maximum(o + .13, 0), np.maximum(z - top + .13, 0) * .95) - .13
    d = smax(round_, .10 - z, .02)
    collar = np.maximum(length(u * 1.15, v + .12) - .135, -(z - .30))
    d = smax(d, -collar, .035)
    d = smin(d, length(length(u * 1.1, v + .12) - .165, z - .425 - .10 * (-(v + .12))) - .034, .03)
    if panels: d = d - relief(u, v, z)
    return d

def marks(u, v, z):
    """Quizdash's own side mark: two slanted speed bars."""
    q = v + .02 - .55 * (z - .24)
    return np.minimum(box2(q - .035, z - .235, .030, .052, .012), box2(q + .050, z - .235, .030, .052, .012))
def relief(u, v, z):
    toe = v - .30 + 1.3 * u * u; heel = -(v + .19) + .35 * (z - .2); side = np.abs(u)
    h = .013 * step(-.009, .009, toe) * step(.225, .200, z) + .013 * step(-.009, .009, heel)
    h = h + .011 * step(-.012, -.022, np.abs(np.abs(u + .02) - .098) - .010) * step(-.03, .0, v) * step(.30, .27, v)
    h = h + .009 * step(.011, -.011, z - .192 - .012 * np.sin(v * 7)) * step(.31, .27, v)
    h = h + .015 * step(.007, -.007, marks(u, v, z)) * (side > .10)
    for off in (.012,): h = h - .004 * bump(toe - off, .006) - .004 * bump(heel - off, .006)
    holes = np.sin(u * 120) * np.sin(v * 120); return h - .007 * step(.55, .85, holes) * step(.075, .06, np.hypot(u + .035, v - .335)) * (z > .16)

def tongue(x, y, z):
    u, v, z = foot(x, y, z)
    c = v - (.075 - .62 * (z - .40)); w = .085 + .02 * step(.35, .52, z)
    d = smax(np.abs(c) - .028, box2(u + .01, z - .40, w, .135, .05), .025)
    return d + .006 * bump(z - .47, .006)

GY = -.735
def glasses_plane(x): return GY + .20 * x * x
def lens2(x, z):
    a, w = np.abs(x) - .325, z - 2.665
    wide = .225 + .10 * w
    return box2(a - .10 * w, w - .03 * a, wide, .170, .10)
def frame(x, y, z):
    ax = np.abs(x); q = lens2(x, z)
    thick = .048 + .030 * step(2.70, 2.84, z) + .022 * step(.42, .58, ax) * step(2.62, 2.80, z)
    ring = np.maximum(q - thick, -q)
    bridge = np.maximum(np.abs(z - 2.765 + 1.1 * x * x) - .034, ax - .13)
    d2 = np.maximum(smin(ring, bridge, .045), -q)
    depth = np.abs(y - glasses_plane(x)) - .042
    d = smax(d2, depth, .022)
    arm = np.minimum(cap(ax, y, z, (.605, -.655, 2.80), (.715, -.10, 2.785), .034, .034), cap(ax, y, z, (.715, -.10, 2.785), (.66, .30, 2.68), .034, .026))
    return smin(d, arm, .012)
def lens(x, y, z): return np.maximum(lens2(x, z) - .008, np.abs(y - glasses_plane(x) + .012) - .007)

# Feathers: base, tip, width, bend, facing. Each gets three joints so it can whip and flutter.
CREST = [((0, 0, 3.39), (.03, .05, 3.98), .115, (.03, .05, 0), (0, -1, .1)), ((-.05, .02, 3.39), (-.31, .06, 3.84), .105, (-.02, .03, .05), (0, -1, .1)), ((-.08, .02, 3.36), (-.42, .05, 3.60), .08, (0, .02, .05), (0, -1, .1))]
TAIL = [((-.36 + .03 * i, .60, 1.02 + .012 * i), t, w, (-.03, .03, .09), (-.5, -.35, .8)) for i, (t, w) in enumerate((((-1.22, .98, 1.50), .125), ((-1.34, .92, 1.24), .135), ((-1.20, .90, 1.00), .125), ((-.92, 1.18, 1.60), .12), ((-.86, 1.20, 1.18), .125)))]
JOINTS = (0, .34, .67, 1)
def quill(f, t): b, e, k = (np.array(v, float) for v in (f[0], f[1], f[3])); return b + (e - b) * t + k * 4 * t * (1 - t)
