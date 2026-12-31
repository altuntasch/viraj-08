# Simge yapılar, ağaçlar ve yol kenarı. python props.py <çıktı> [ad...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from mathutils import noise as mn
R = random.Random
def day(): world(0x5c9ce0, 0xfff0dc, 0x6a6458, .75); sun((-.75, -.7, .95), 4.2, 0xffe8c4, .03)
def dusk(): world(0x3a2c78, 0xc07898, 0x241c40, .55); sun((-.8, -.5, .35), .9, 0xff9a70, .1)
def quads(n, pos, size, m, idx=None, up=0, seed=1):
    r = R(seed); V = []; F = []; I = []
    for i in range(n):
        c = Vector(pos(r, i)); a = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1) * (1 - up))).normalized(); b = a.cross(Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1)))).normalized(); s = size * r.uniform(.6, 1.3); k = len(V); V += [c - a * s, c + b * s * .55, c + a * s, c - b * s * .55]; F.append((k, k + 1, k + 2, k + 3)); I.append(idx(r, c) if idx else r.randrange(len(m)))
    return mesh("yaprak", V, F, m, I, False)
def limb(p, q, r0, r1, m): d = Vector(q) - Vector(p); o = lathe([(r0, 0), (r1, d.length)], m, 10, p); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o
def rock(seed, s, m, sq=(1, 1, .7), loc=(0, 0, 0), amp=.35, f=1.1, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object
    for v in o.data.vertices: p = v.co.normalized(); k = 1 + amp * mn.fractal(p * f + Vector((seed * 7.1, 0, 0)), 1, 2, 6) + .12 * abs(mn.cell(p * 3 + Vector((seed, 2, 5)))); v.co = Vector((p.x * sq[0], p.y * sq[1], p.z * sq[2])) * k * s
    o.location = loc; o.data.materials.append(m); return o
def leaves(cols): return [mat(f"y{c:x}", c, .75) for c in cols]
def broad(cols, h=9, w=7, seed=1, n=12000, leaf=.2, trunk=0x5a4030, base=.13, gaps=.0):
    r = R(seed); T = mat("gövde", trunk, .9, noise=(shade(trunk, .6), 4)); limb((0, 0, 0), (r.uniform(-.2, .2), 0, h * .5), .26, .14, T); C = []
    for i in range(15): a = r.uniform(0, 6.28); t = r.random(); k = math.sin(math.pi * (.18 + .75 * t)); C.append((math.cos(a) * w * .30 * k, math.sin(a) * w * .30 * k, h * (base + (1 - base) * (.15 + .72 * t)), w * r.uniform(.16, .24)))
    for c in C[:7]: limb((0, 0, h * .32), c[:3], .10, .03, T)
    def pos(q, i): c = C[i % len(C)]; v = Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized() * c[3] * q.uniform(.75, 1.08); return (c[0] + v.x, c[1] + v.y, c[2] + v.z * .8)
    quads(n, pos, leaf, leaves(cols), seed=seed)
def shade(h, k): return sum(min(255, int((h >> s & 255) * k)) << s for s in (16, 8, 0))
def conifer(cols, h=11, w=4.4, seed=1, n=9000):
    T = mat("gövde", 0x4a3426, .9); limb((0, 0, 0), (0, 0, h * .95), .2, .02, T); r = R(seed); B = [(r.uniform(0, 6.28), 1 - (k / 110) ** .85) for k in range(110)]
    def pos(q, i): a, t = B[i % 110]; z = h * (.10 + .9 * (1 - t)); L = w / 2 * t * (1 + .15 * math.sin(a * 3 + t * 20)) + .1; s = q.random() ** .6 * L; j = q.gauss(0, .10 + s * .10); return (math.cos(a) * s - math.sin(a) * j, math.sin(a) * s + math.cos(a) * j, z - s * .42 + q.gauss(0, .06))
    quads(n, pos, .17, leaves(cols), seed=seed, up=.5)
def column(cols, h=11, w=2.2, seed=1, n=8000, leaf=.16):
    limb((0, 0, 0), (0, 0, h * .8), .15, .03, mat("gövde", 0x5a4636, .9))
    def pos(q, i): t = q.random(); a = q.uniform(0, 6.28); s = w / 2 * math.sin(math.pi * min(1, t * .93 + .06) ** .75) * q.uniform(.72, 1.05) * (1 + .18 * math.sin(a * 4 + t * 17)); return (math.cos(a) * s, math.sin(a) * s, h * (.07 + .93 * t))
    quads(n, pos, leaf, leaves(cols), seed=seed, up=-.6)
def shrub(cols, w=3, h=1.3, seed=1, n=5000, leaf=.09):
    r = R(seed); C = [(r.uniform(-.34, .34) * w, r.uniform(-.2, .2) * w, r.uniform(.2, .55) * h, h * r.uniform(.3, .46)) for _ in range(8)]
    def pos(q, i): c = C[i % 8]; v = Vector((q.gauss(0, 1), q.gauss(0, 1), q.gauss(0, 1))).normalized() * c[3] * q.uniform(.7, 1.05); return (c[0] + v.x * 1.3, c[1] + v.y, max(.02, c[2] + v.z))
    quads(n, pos, leaf, leaves(cols), seed=seed)
def palm(seed=1, h=8):
    T = mat("palmiye", 0x7a6248, .9, noise=(0x4e3c2c, 9)); r = R(seed); P = [(0, 0, 0)]
    for i in range(8): p = P[-1]; q = (p[0] + .06 * i * .5, 0, p[2] + h / 8); limb(p, q, .24 - i * .008, .20 - i * .008, T); P.append(q)
    top = Vector(P[-1]); V = []; F = []; I = []
    for k in range(42):
        a = r.uniform(0, 6.28); el = r.uniform(-.25, 1.15); L = r.uniform(3.0, 3.9); d = Vector((math.cos(a), math.sin(a), 0)); sd = Vector((-math.sin(a), math.cos(a), 0)); prev = None
        for j in range(26):
            t = j / 25; c = top + d * (L * t * math.cos(el * (1 - t * .4))) + Vector((0, 0, L * (math.sin(el) * t - .95 * t * t)));
            for s in (-1, 1): b = c + sd * s * .55 * math.sin(math.pi * min(1, .12 + t * .9)) + d * .22 - Vector((0, 0, .16)); n = len(V); V += [c, c + d * .10, b + d * .03, b]; F.append((n, n + 1, n + 2, n + 3)); I.append(r.randrange(3))
    mesh("yelpaze", V, F, leaves([0x3c6e2c, 0x5c9438, 0x86b048]), I, False); quads(500, lambda q, i: (top.x + q.gauss(0, .28), q.gauss(0, .28), top.z - .25 + q.gauss(0, .22)), .12, leaves([0xc8862c, 0x8a5a24]))
def wall(xs, top, bot, y0, y1, m, m2=None):
    V = []; F = []; I = []
    for x in xs: V += [(x, y0, bot(x)), (x, y0, top(x)), (x, y1, top(x)), (x, y1, bot(x))]
    for i in range(len(xs) - 1):
        for k in range(4): a, b = i * 4 + k, i * 4 + (k + 1) % 4; F.append((a, a + 4, b + 4, b)); I.append(1 if m2 and k == 3 else 0)
    n = len(V) - 4; F += [(0, 1, 2, 3), (n + 3, n + 2, n + 1, n)]; I += [0, 0]; o = mesh("kemer", V, F, [m, m2 or m], I, False); return o
STN = lambda: mat("taş", 0xb8ae98, .9, brick=(0x6e6656, 0x968c78, 1.4), bump=.6)
def gable(x0, x1, y0, y1, z, h, m, ov=.4):
    xm = (x0 + x1) / 2; V = [(x0 - ov, y0 - ov, z), (x1 + ov, y0 - ov, z), (x1 + ov, y1 + ov, z), (x0 - ov, y1 + ov, z), (x0 + (x1 - x0) * .22, (y0 + y1) / 2, z + h), (x1 - (x1 - x0) * .22, (y0 + y1) / 2, z + h)]; return mesh("çatı", V, [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4), (0, 3, 2, 1)], m, None, False)
TILE = lambda c=0xb8502c: mat("kiremit", c, .8, brick=(shade(c, .55), shade(c, 1.2), 2.2), bump=.5)
def win(x, y, z, w, h, frame, glass): box(x - w / 2 - .07, x + w / 2 + .07, y - .05, y + .1, z - .07, z + h + .07, frame, .01); box(x - w / 2, x + w / 2, y - .07, y, z, z + h, glass, 0); box(x - .02, x + .02, y - .09, y, z, z + h, frame, 0); box(x - w / 2, x + w / 2, y - .09, y, z + h * .62, z + h * .66, frame, 0)
GL = lambda lit=0: mat("cam sıcak", 0xffc060, .4, emit=1.6) if lit else mat("cam", 0x243648, .08, coat=1)
def dome(x, y, z, r, m, squash=.85, seg=40): lathe([(r, 0), (r * 1.0, .03 * r)] + [(r * math.cos(a), r * squash * math.sin(a)) for a in np.linspace(.03, 1.5, 14)] + [(.02, r * squash)], m, seg, (x, y, z)); g = mat("alem", 0xf0c050, .25, metal=1); lathe([(.03 * r, 0), (.05 * r, .06 * r), (.02 * r, .12 * r), (.035 * r, .2 * r), (0, .34 * r)], g, 10, (x, y, z + r * squash * .99))
def minaret(x, y, h, r, m, cap, bal=(.62,)):
    lathe([(r * 1.5, 0), (r * 1.5, h * .12), (r, h * .16), (r * .92, h * .8), (r * .9, h * .8)], m, 20, (x, y, 0))
    for b in bal: lathe([(r, h * b - r * 1.2), (r * 1.7, h * b), (r * 1.7, h * b + r * .9), (r * 1.55, h * b + r * .9), (r * 1.5, h * b + .05), (0, h * b + .05)], m, 20, (x, y, 0))
    lathe([(r * 1.1, h * .8), (r * .5, h * .92), (.02, h)], cap, 20, (x, y, 0)); lathe([(.05, 0), (.09, .3), (0, .9)], mat("alem", 0xf0c050, .25, metal=1), 8, (x, y, h - .1))
def flagmesh(w=3.2, h=2.1, x=0, z=5.6, pole=8, y=0):
    if pole: lathe([(.05, 0), (.04, pole)], mat("direk", 0xd8d8e0, .3, metal=.8), 12, (x, y, 0)); lathe([(0, .16), (.09, .08), (0, 0)], mat("alem", 0xf0c050, .25, metal=1), 12, (x, y, pole - .02))
    nx, nz = 150, 100; V = []; F = []; I = []; wv = lambda u: math.sin(u * 8.5) * .16 * u ** .5
    for i in range(nx + 1):
        for k in range(nz + 1): u, v = i / nx, k / nz; V.append((x + .05 + u * w * .97, y + wv(u + v * .12), z + v * h - .10 * u + .05 * math.sin(u * 6)))
    star = [(.5 * h * (1 / 4 if j % 2 == 0 else 1 / 4 * .382) * math.cos(math.pi + j * math.pi / 5), .5 * h * (1 / 4 if j % 2 == 0 else 1 / 4 * .382) * math.sin(math.pi + j * math.pi / 5)) for j in range(10)]
    def inside(px, py): c = False; j = 9; 
    def instar(px, py):
        c = False; j = 9
        for i in range(10):
            a, b = star[i], star[j]
            if (a[1] > py) != (b[1] > py) and px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]: c = not c
            j = i
        return c
    for i in range(nx):
        for k in range(nz):
            a = i * (nz + 1) + k; F.append((a, a + nz + 1, a + nz + 2, a + 1)); px, pz = (i + .5) / nx * w, (k + .5) / nz * h - h / 2; cx = h * .5; I.append(1 if math.hypot(px - cx, pz) < h * .25 and math.hypot(px - cx - h * .0625, pz) > h * .2 or instar(px - cx - h * .0625 - h * .2 - h * .125 + h * .06, pz) else 0) # ay-yıldız oranları bayrak kanunundaki gibi
    mesh("bayrak", V, F, [mat("al", 0xe30a17, .55), mat("ak", 0xffffff, .55)], I)
def people(n, seed, w=6.6, rows=3):
    r = R(seed); cl = [0xd8202c, 0xf0b820, 0x2456c8, 0xf0ece0, 0x17a5a0, 0xf0701c, 0x3a3a46, 0x7a3a8a, 0x3f8f2e]; sk = [0xe0a880, 0xc88a60, 0xd89a70]; hr = [0x1c1412, 0x3a261a, 0x5a3c24, 0x8a8a90]
    for q in range(rows):
        for i in range(n):
            x = -w / 2 + (i + .5) * w / n + r.uniform(-.12, .12) + (q % 2) * .2; y = q * .55 + r.uniform(-.1, .1); h = r.uniform(1.5, 1.85) + q * .16; c = mat(f"k{cl[(a := r.randrange(9))]:x}", cl[a], .8); s = mat(f"t{(b := sk[r.randrange(3)]):x}", b, .6); hc = mat(f"s{(d := hr[r.randrange(4)]):x}", d, .8)
            box(x - .13, x + .13, y - .1, y + .1, 0, h * .5, mat("pantolon", [0x26304a, 0x2a2a30, 0x5a4a3a][r.randrange(3)], .9), .05); lathe([(0, h * .46), (.17, h * .48), (.20, h * .62), (.22, h * .78), (.10, h * .84), (0, h * .85)], c, 14, (x, y, 0)); lathe([(0, 0), (.07, .02), (.105, .12), (.09, .2), (0, .25)], s, 14, (x, y, h * .85)); lathe([(.112, .12), (.115, .17), (.08, .25), (0, .275)], hc, 14, (x, y + .015, h * .85))
            for sd in (-1, 1):
                if r.random() < .5: limb((x + sd * .2, y, h * .78), (x + sd * .3, y - .1, h * 1.12), .055, .045, c); lathe([(0, 0), (.06, .05), (0, .12)], s, 8, (x + sd * .3, y - .1, h * 1.12))
                else: limb((x + sd * .21, y, h * .78), (x + sd * .26, y - .05, h * .52), .055, .045, c)
            if q == 0 and r.random() < .16: flagmesh(.75, .5, x + .3, h * 1.2, 0, y - .15); limb((x + .32, y - .13, h), (x + .32, y - .13, h * 1.2 + .52), .015, .012, mat("çubuk", 0x8a6a4a, .8))

P = {}
def prop(w, h, ppm, env=day, pitch=.05, base=0, y=0, shadow=False):
    def deco(f):
        def go(*a, **k): return (f(*a, **k), w, h, ppm, env, pitch, base, y, shadow)[1:]
        P[f.__name__] = go; go.f = f; return go
    return deco
def var(name, fn, *a, meta): P[name] = lambda: (fn(*a), *meta)[1:]

@prop(48, 23, 11, pitch=.03)
def cifte():
    S = STN(); IN = mat("kemer içi", 0x5a5448, .9, brick=(0x3a362e, 0x4e483e, 1.4)); xs = list(np.linspace(-23, 9, 130)); top = lambda x: 7.2 + 12.5 * max(0, 1 - abs((x + 7) / 17)) ** .9; bot = lambda x: math.sqrt(max(0, 1 - ((x + 7) / 10.2) ** 2)) * 16.6 if abs(x + 7) < 10.2 else 0
    wall(xs, top, bot, -2, 2, S, IN); wall(xs, lambda x: top(x) + .75, top, -2.15, -1.75, S)
    for i in range(39): a = math.pi * (i + .5) / 39; o = box(-7 + 10.7 * math.cos(a) - .42, -7 + 10.7 * math.cos(a) + .42, -2.12, -1.9, 17.1 * math.sin(a) - .55, 17.1 * math.sin(a) + .55, mat("kilit taşı", [0xd8ceb4, 0xc0b498][i % 2], .85), .05, rot=(0, math.pi / 2 - a, 0))
    # ikinci köprü birinciye dik: kameraya doğru kısalır
    o = wall(list(np.linspace(-15, 15, 90)), lambda x: 6.6 + 10 * max(0, 1 - abs(x / 15)) ** .9, lambda x: math.sqrt(max(0, 1 - (x / 9.4) ** 2)) * 13.8 if abs(x) < 9.4 else 0, -1.8, 1.8, S, IN); o.location = (15, 3, 0); o.rotation_euler = (0, 0, -.72)
    g = leaves([0x3e7a2a, 0x5c9c34, 0x86bc44]); quads(9000, lambda q, i: ((x := q.uniform(-22, 9)), -2.2 + q.gauss(0, .06), max(bot(x) + .3, top(x) + .7 - abs(q.gauss(0, 1.1)) * (1 + 2 * (mn.noise(Vector((x * .5, 3, 1))) > .15)))), .13, g)
    for i, x in enumerate((-21, 8.5, 20)): rock(i, 2.2, mat("kaya", 0x7a7668, .9, noise=(0x4e4c44, 1.5)), loc=(x, -3, .4))
@prop(120, 76, 5.4, pitch=.04)
def kale():
    m = mat("kaya", 0xd89a62, .95, noise=(0x9a5e44, .09, .22), bump=.7); V = []; F = []; n = 260; k = 70
    for j in range(k):
        t = j / (k - 1)
        for i in range(n):
            a = math.tau * i / n; p = Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, t * .7)); fl = mn.fractal(p * 2.2, 1, 2, 6) * 7 + mn.fractal(p * 7, 1, 2, 4) * 2.2; r = (40 + (18 * (1 - t / .32) ** 1.4 if t < .32 else 0) - 3 * t) + fl * (1 if t < .97 else .4); z = 50 * t + (mn.noise(p) * 2 if t < .9 else 0); V.append((math.cos(a) * r * 1.0, math.sin(a) * r * .6, z))
    for j in range(k - 1):
        for i in range(n): b = (i + 1) % n; F.append((j * n + i, j * n + b, (j + 1) * n + b, (j + 1) * n + i))
    F.append([(k - 1) * n + i for i in range(n)]); o = mesh("kaya", V, F, m); S = mat("sur", 0xe0bc88, .9, brick=(0x8a6448, 0xc89c6c, .5), bump=.5); r = R(5); pts = [(math.cos(a) * 35, math.sin(a) * 20) for a in np.linspace(math.pi, math.tau, 15)]
    for i in range(14):
        a, b = Vector((*pts[i], 0)), Vector((*pts[i + 1], 0)); h = 6 + (r.random() * 4 if i % 4 else 7); d = b - a; o = box(-d.length / 2 - .4, d.length / 2 + .4, -.9, .9, 0, h, S, .1); c = (a + b) / 2; o.location = (c.x, c.y, 49 + h / 2); o.rotation_euler = (0, 0, math.atan2(d.y, d.x))
        for q in range(int(d.length / 1.6)): e = a + d * (q + .5) / int(d.length / 1.6); box(e.x - .45, e.x + .45, e.y - .9, e.y + .9, 49 + h, 50 + h, S, .05)
        if i % 3 == 1: lathe([(3, 0), (2.8, h + 6), (3.1, h + 6), (3.1, h + 8), (2.6, h + 8), (2.6, h + 6.5), (0, h + 6.5)], S, 24, (a.x, a.y - .5, 48))
    box(-6, 8, -4, 4, 49, 62, S, .2); flagmesh(8, 5.3, 1, 69, 0); lathe([(.18, 0), (.14, 14)], mat("direk", 0xd8d8e0, .3), 8, (1, 0, 61)); quads(9000, lambda q, i: ((a := q.uniform(math.pi, math.tau)), (s := q.uniform(48, 60)), (math.cos(a) * s, math.sin(a) * s * .6, q.uniform(0, 5)))[2], .55, leaves([0x5c6e34, 0x7e8a3c, 0xa89a48]))
@prop(190, 112, 3.6, pitch=.06)
def baraj():
    m = mat("beton", 0xe4dccc, .85, noise=(0xb4aa9c, .03, .25)); L = mat("derz", 0x9a9288, .9); V = []; F = []; I = []; nx, nz = 240, 120; T = lambda t: .17 + .83 * t ** .72
    def pt(u, t, off=0): a = u * T(t) * .95; rr = 98 + off + 14 * math.sin(t * math.pi * .9); return (rr * math.sin(a) * 1.02, 70 - rr * math.cos(a) + 0, t * 104)
    for i in range(nx + 1):
        for k in range(nz + 1): V.append(pt(i / nx * 2 - 1, k / nz))
    for i in range(nx):
        for k in range(nz): a = i * (nz + 1) + k; F.append((a, a + nz + 1, a + nz + 2, a + 1)); I.append(1 if k % 12 == 0 or i % 20 == 0 else 0)
    for v in range(len(V)): V[v] = (V[v][0], -V[v][1] , V[v][2])
    mesh("gövde", V, F, [m, L], I)
    for i in range(61): u = i / 30 - 1; p = pt(u, 1); box(p[0] - 1.6, p[0] + 1.6, -p[1] - 2.4, -p[1] + 3, 103, 105.2, mat("korkuluk", 0xf4f0e6, .7), .1)
    for i in range(8): p = pt(-.32 + i * .09, .92); box(p[0] - 2.6, p[0] + 2.6, -p[1] - 1.5, -p[1] + 1, 91, 98, mat("kapak", 0x2a3040, .5), .2)
    w = [mat("köpük", 0xffffff, .6, emit=.25), mat("su", 0xc4e8ee, .4)]
    for u0, s in ((-.12, -1), (.14, 1)):
        p = pt(u0, .5); box(p[0] - 4, p[0] + 4, -p[1] - 4, -p[1] + 2, 50, 57, mat("kapak", 0x2a3040, .5), .3)
        quads(9000, lambda q, i, p=p, s=s: ((t := q.random() ** .7), (p[0] + s * t * 13 + q.gauss(0, .8 + t * 4.5), -p[1] - 4 - t * 42 + q.gauss(0, 1 + t * 3), 54 - t * t * 54 + q.gauss(0, .8 + t * 3)))[1], .75, w)
def aksam(): world(0x7a6cc8, 0xf0b8b0, 0x5a5478, 1.0); sun((-.7, -.6, .6), 1.1, 0xffb890, .1)
@prop(128, 48, 6.4, aksam, pitch=.05)
def anitkabir():
    T = mat("traverten", 0xf4e4c4, .8, brick=(0xd0b890, 0xe8d4ac, .35)); D = mat("iç", 0xa87858, .8); g = [0x1e4030, 0x2c5a3c, 0x3e6e44]; V = []; F = []
    for i in range(81):
        for k in range(20): x = (i / 40 - 1) * 66; y = -26 + k * 2.6; V.append((x, y, max(-1, 17 * (1 - (abs(x) / 64) ** 2.6) * min(1, k / 7) ** .7) + mn.noise(Vector((x * .1, y * .1, 0)))))
    for i in range(80):
        for k in range(19): a = i * 20 + k; F.append((a, a + 20, a + 21, a + 1))
    mesh("tepe", V, F, mat("çim", 0x244a34, .95)); z = 17
    for i in range(14): box(-24 + i * .1, 24 - i * .1, -16 + i * .8, 20, 9.5 + i * .55, 10.1 + i * .55, T, .03)
    box(-36, 36, -5, 20, z - 1, z, T, .1); box(-31, 31, -4.5, 20, z, z + .8, T, .1); box(-23, 23, 1.5, 18, z, z + 17, D, .1); box(-27.5, 27.5, -4, 19, z + 14.6, z + 17.6, T, .12); box(-28.2, 28.2, -4.6, 19.5, z + 17.4, z + 18.2, T, .08); box(-20, 20, 0, 16, z + 18, z + 22.5, T, .15)
    for i in range(8): x = -25.2 + i * 7.2; box(x - 1.05, x + 1.05, -3.6, -1.5, z + .8, z + 14.7, T, .08)
    for i in range(7): x = -21.6 + i * 7.2; box(x - 1.7, x + 1.7, 1.2, 1.6, z + .8, z + 9, mat("kapı ışığı", 0xffb860, .5, emit=.7), .05)
    quads(16000, lambda q, i: ((x := q.choice([-1, 1]) * q.uniform(27, 64)), (y := q.uniform(-24, 6)), (x, y, max(0, 17 * (1 - (abs(x) / 64) ** 2.6) * min(1, (y + 26) / 18) ** .7) + abs(q.gauss(0, 1.6)) * (1 + mn.noise(Vector((x * .22, y * .2, 2)))) * 1.5))[2], .5, leaves(g))
    lathe([(.2, 0), (.15, 30)], mat("direk", 0xe8e8f0, .3), 8, (44, -2, 8)); flagmesh(9, 6, 44, 31, 0, -2)
    for x in np.linspace(-26, 26, 9): area((x, -13, z - 2), (x * .9, 0, z + 11), 2, 150, 0xffe0b0)
    area((0, -24, 14), (0, 0, 24), 30, 2600, 0xffecd0)
@prop(26, 128, 5, dusk, pitch=.03)
def atakule():
    T = mat("beton", 0xf0e0cc, .7); G = mat("cephe", 0x6aa8d8, .08, metal=.6, coat=1); W = mat("ışık", 0xffd080, .4, emit=2.4); lathe([(5.4, 0), (4.4, 6), (3.1, 16), (2.75, 84), (2.9, 86)], T, 40)
    for a in range(6): t = a * math.tau / 6; box(math.cos(t) * 2.9 - .35, math.cos(t) * 2.9 + .35, math.sin(t) * 2.9 - .35, math.sin(t) * 2.9 + .35, 0, 86, T, .1)
    for z in range(8, 84, 5): box(-.35, .35, -3.3, -2.6, z, z + 1.6, W, 0)
    lathe([(3, 84), (9.4, 92.5), (9.4, 93.4)], T, 60); lathe([(9.2, 93.4), (9.2, 96.6)], W, 60); lathe([(9.8, 96.6), (10, 97), (10, 98), (8, 98.2)], T, 60); lathe([(7.8, 98), (7.8, 101)], W, 60); lathe([(8.4, 101), (8.4, 101.8), (7.6, 102)], T, 60)
    for i in range(44): a = i * math.tau / 44; box(math.cos(a) * 9.3 - .09, math.cos(a) * 9.3 + .09, math.sin(a) * 9.3 - .09, math.sin(a) * 9.3 + .09, 93.4, 96.6, T, 0)
    lathe([(7.5 * math.cos(a), 101.8 + 7.2 * math.sin(a)) for a in np.linspace(0, 1.52, 22)], G, 60)
    for i in range(20): a = i * math.tau / 20; [limb((7.6 * math.cos(b) * math.cos(a), 7.6 * math.cos(b) * math.sin(a), 101.8 + 7.3 * math.sin(b)), (7.6 * math.cos(c) * math.cos(a), 7.6 * math.cos(c) * math.sin(a), 101.8 + 7.3 * math.sin(c)), .1, .1, T) for b, c in zip(np.linspace(0, 1.4, 6), np.linspace(.28, 1.55, 6))]
    lathe([(.5, 108), (.35, 118), (.1, 125)], T, 12); lathe([(0, 0), (.5, .5), (0, 1)], mat("ikaz", 0xff2a20, .4, emit=8), 12, (0, 0, 124.5)); box(-12, 12, -9, 9, 0, 5, T, .3); box(-11.5, 11.5, -9.2, -8.9, 1, 4, W, .05); area((0, -26, 3), (0, 0, 90), 6, 26000, 0xffd0a0); area((-20, -16, 60), (0, 0, 96), 6, 9000, 0xffc890)
@prop(26, 76, 6.4, dusk, pitch=0)
def kopru(): # Boğaz köprüsü kulesi: yol ayakların arasından geçer
    m = mat("çelik", 0xc8ccd8, .35, metal=.3); W = mat("ışık", 0xff4a6a, .4, emit=3)
    for s in (-1, 1): box(s * 9.2 - 1.3, s * 9.2 + 1.3, -1.6, 1.6, 0, 74, m, .12); [box(s * 9.2 - 1.36, s * 9.2 + 1.36, -1.66, 1.66, z, z + .12, mat("ek", 0x7a8090, .5), 0) for z in range(5, 74, 6)]; box(s * 9.2 - .12, s * 9.2 + .12, -1.75, -1.6, 2, 73, W, 0); lathe([(0, 0), (.5, .4), (0, .8)], mat("ikaz", 0xff2a20, .4, emit=8), 10, (s * 9.2, 0, 74.4)); box(s * 9.2 - 1.6, s * 9.2 + 1.6, -1.9, 1.9, 73.2, 74.2, m, .1)
    for z, h in ((20, 3.4), (45, 3), (70, 3.2)): box(-8.2, 8.2, -1.2, 1.2, z, z + h, m, .12); box(-8, 8, -1.3, -1.2, z + h * .45, z + h * .55, W, 0)
    area((-14, -20, 2), (-6, 0, 40), 5, 9000, 0xc0a0ff); area((14, -20, 2), (6, 0, 50), 5, 9000, 0xffa0b8)
def cami(body, cap, big=8, mins=((-13, 34), (13, 34)), semi=True, red=False, base=11, env=0, rm=.9):
    B = mat("mermer", body, .75, brick=(shade(body, .8), shade(body, .92), .5)); C = mat("kurşun", cap, .5, metal=.35); g = GL(env); w = big * 1.25
    box(-w, w, -w, w, 0, base, B, .15); box(-w - .3, w + .3, -w - .3, w + .3, base - .6, base, B, .1)
    for s in (-1, 1):
        for q in (0, 1): dome(s * w * .84, (-1 if q == 0 else 1) * w * .8, base, w * .2, C)
        lathe([(w * .13, 0), (w * .13, base + 3), (w * .15, base + 3), (w * .02, base + 5.4)], B, 8, (s * w * .98, -w * .98, 0))
    if semi: dome(0, -w * .62, base - .4, w * .52, C, .8); [dome(s * w * .6, -w * .2, base - .4, w * .42, C, .8) for s in (-1, 1)]
    lathe([(big * .92, 0), (big * .92, big * .42), (big * 1.0, big * .44)], B, 40, (0, 0, base + big * .1)); dome(0, 0, base + big * .5, big * .97, C)
    for i in range(20): a = math.pi + math.pi * (i + .5) / 20; o = box(-.32, .32, -.1, .1, 0, big * .26, g, .02); o.location = (big * .93 * math.cos(a), big * .93 * math.sin(a), base + big * .32); o.rotation_euler = (0, 0, a + math.pi / 2)
    n = 5
    for r in range(2):
        for i in range(n): x = (i - (n - 1) / 2) * w * .37; z = base * (.14 + r * .42); box(x - .75, x + .75, -w - .12, -w + .1, z, z + base * .24, g, .02); lathe([(.75, 0), (0, .02)], g, 20, (x, -w - .12, z + base * .24), "y"); lathe([(1.05, .1), (1.05, 0), (.8, 0)], B, 24, (x, -w - .14, z + base * .24), "y")
    for x, h in mins: minaret(x, 1 if abs(x) < 20 else -3, h, rm, B, C, (.62,) if h < 40 else (.45, .62))
@prop(44, 38, 9, pitch=.05)
def ortakoy():
    cami(0xf4ecdc, 0x7e8c9a, 7, ((-10.5, 34), (10.5, 34)), False, base=14, rm=.75); q = mat("rıhtım", 0xb0a898, .9); box(-22, 22, -14, 10, -1, 0, q, .1)
    for i in range(5): x = -16 + i * 8; lathe([(.10, 0), (.07, 4), (.28, 4.1), (.3, 4.7), (0, 4.9)], mat("fener", 0x202024, .5), 10, (x, -12.5, 0))
var("sultanahmet", lambda: cami(0xe6dccb, 0x7c8ea2, 15, ((-52, 58), (-26, 62), (26, 62), (52, 58)), True, base=19, rm=1.3), meta=(112, 66, 5.4, day, .05, 0, 0, False))
var("camikucuk", lambda: cami(0xf0e4cc, 0x7e8c9a, 5, ((9, 24),), False, base=7, rm=.7), meta=(24, 26, 10, day, .05, 0, 0, False))
var("ayasofya", lambda: (cami(0xd88a70, 0x8a94a0, 16, ((-34, 52), (34, 52)), True, base=22, rm=1.7), [box(s * 21 - 4, s * 21 + 4, -23, -12, 0, 26, mat("payanda", 0xc87860, .85), .3) for s in (-1, 1)]), meta=(78, 58, 5.4, day, .05, 0, 0, False))
@prop(96, 62, 5.6, pitch=.04)
def hisar():
    S = mat("sur", 0xc8baa0, .92, brick=(0x7a6e5c, 0xa89a82, .5), bump=.6); C = mat("külah", 0x8a94a4, .6); sl = lambda x: max(0, (x + 44) * .36)
    V = []; F = []
    for i in range(49):
        x = -48 + i * 2; V += [(x, -9, -2), (x, -9, max(0, sl(x) - 3)), (x, 14, sl(x) + 3), (x, 14, -2)]
    for i in range(48): [F.append((i * 4 + k, i * 4 + k + 4, i * 4 + k + 5, i * 4 + k + 1)) for k in range(3)]
    mesh("yamaç", V, F, mat("ot", 0x4e7a34, .95, noise=(0x35562a, .2)))
    def tower(x, r, h, cap=0):
        z = sl(x) - 5; lathe([(r * 1.04, 0), (r, h), (r * 1.06, h), (r * 1.06, h + 1.6), (r * .9, h + 1.6), (r * .9, h + .4), (0, h + .4)], S, 40, (x, 0, z)); lathe([(r * .66, h), (r * .66, h + 5), (0, h + (9 if cap else 5.2))], S if not cap else C, 32, (x, 0, z)); 
        for i in range(18): a = i * math.tau / 18; q = box(-.6, .6, -.5, .5, 0, 1.5, S, .05); q.location = (x + math.cos(a) * r, math.sin(a) * r, z + h + 2.2); q.rotation_euler = (0, 0, a + 1.57)
        for i in range(4): box(x - .3, x + .3, -r * 1.05 - .1, -r * .9, z + h * (.25 + i * .18), z + h * (.25 + i * .18) + 1.8, mat("mazgal", 0x2a2620, .9), 0)
    tower(-36, 6.6, 26); tower(34, 7.6, 24, 0); tower(4, 4, 18); tower(18, 3, 15); tower(-14, 3.4, 16)
    for x in np.arange(-32, 32, 2.0): z = sl(x); box(x - 1.05, x + 1.05, -1.4, 1.4, z - 6, z + 8, S, .02); box(x - .55, x + .55, -1.4, -.4, z + 8, z + 9.4, S, .05)
    quads(14000, lambda q, i: ((x := q.uniform(-47, 47)), (c := mn.noise(Vector((x * .2, 1, 1)))), (x, q.uniform(-11, -4), max(0, sl(x) - 5) + abs(q.gauss(0, 1.5)) * (1.2 + 2 * c)))[2], .5, leaves([0x2f5a2c, 0x4e8a34, 0xc8488a, 0x7aa844, 0x3c7030])); flagmesh(7, 4.6, -36, 32, 0); lathe([(.15, 0), (.1, 14)], mat("direk", 0xe8e8f0, .3), 8, (-36, 0, 23))
@prop(40, 72, 7, dusk, pitch=.04)
def galata():
    S = mat("sur", 0xd8c4a0, .9, brick=(0x8a785c, 0xb8a480, .55), bump=.6); C = mat("külah", 0x5c6c80, .5, metal=.3); W = GL(1); lathe([(8.6, 0), (8.2, 8), (8.0, 41), (8.5, 42), (8.5, 43), (7.9, 43.4), (7.9, 50), (8.6, 50.6), (8.6, 51.6), (7, 51.8), (7, 53.5)], S, 64); lathe([(8.2, 53.5), (.12, 67)], C, 64); lathe([(.12, 66.5), (.3, 68), (0, 71)], mat("alem", 0xf0c050, .25, metal=1), 10)
    for i in range(20):
        a = i * math.tau / 20; q = box(-.75, .75, -.2, .2, 0, 4.6, W, .05); q.location = (8.0 * math.cos(a), 8.0 * math.sin(a), 46.8); q.rotation_euler = (0, 0, a + 1.57)
        if i % 2: q = box(-.35, .35, -.2, .2, 0, 1.8, W, .02); q.location = (8.15 * math.cos(a), 8.15 * math.sin(a), 16 + (i % 6) * 4); q.rotation_euler = (0, 0, a + 1.57)
    r = R(8)
    for i in range(7):
        x = -20 + i * 6; h = r.uniform(9, 17); c = [0xc88a6a, 0xd8b890, 0x9a7a8a, 0xb8a0a0, 0xc8a070][i % 5]; box(x, x + 5.8, -14 + (i % 2), -4, 0, h, mat(f"ev{c:x}", c, .85), .05); gable(x, x + 5.8, -14 + (i % 2), -4, h, 1.8, TILE(), .25)
        for f in range(int(h // 3)): [win(x + 1.2 + k * 1.7, -14 + (i % 2), .9 + f * 3, .8, 1.5, mat("pervaz", 0xf0e8dc, .7), GL(r.random() < .55)) for k in range(3)]
    area((0, -34, 16), (0, 0, 38), 10, 16000, 0xffc080)
@prop(40, 34, 8, pitch=.04)
def kizkulesi():
    B = mat("sıva", 0xf4ecdc, .8); C = mat("kurşun", 0x6e7c8c, .5, metal=.3); K = mat("taş", 0xa89c88, .9, noise=(0x7a7060, .8)); rock(3, 15, K, (1.2, .8, .16), (0, 0, 0), .2); box(-14, 14, -6, 6, 1.5, 3, K, .2); box(-12, 1, -4.5, 4.5, 3, 8.4, B, .1); gable(-12, 1, -4.5, 4.5, 8.4, 2.4, TILE(), .3); box(1, 12, -4, 4, 3, 6.4, B, .1); gable(1, 12, -4, 4, 6.4, 1.8, TILE(), .3)
    box(-1.5, 5.5, -3.5, 3.5, 3, 16, B, .12); lathe([(4.6, 16), (4.9, 16.4), (4.9, 17.6), (4.7, 17.6), (4.7, 16.5), (0, 16.5)], B, 8, (2, 0, 0)); lathe([(2.8, 16.5), (2.8, 21)], B, 8, (2, 0, 0)); lathe([(3.3, 21), (2.6, 23), (1.1, 24), (1, 25.6), (.1, 27)], C, 24, (2, 0, 0)); limb((2, 0, 26), (2, 0, 32), .08, .05, B); flagmesh(2.7, 1.8, 2, 30, 0)
    for i in range(6): win(-10.8 + i * 2, -4.5, 4.4, .9, 1.9, mat("pervaz", 0xffffff, .6), GL())
    for z in (8, 11.5): [win(x, -3.5, z, .8, 1.7, mat("pervaz", 0xffffff, .6), GL()) for x in (0, 2, 4)]
def yali(c, fl=3, w=14, seed=1, z0=0):
    B = mat(f"ahşap{c:x}", c, .75, brick=(shade(c, .72), shade(c, .96), 1.1)); W = mat("pervaz", 0xfffaf0, .6); box(-w / 2, w / 2, 0, 8, 0, .8, mat("rıhtım", 0xb0a898, .9), .05); 
    for f in range(fl):
        z = .8 + f * 3.3; o = .6 if f == 1 else 0; box(-w / 2 + .6, w / 2 - .6, 1, 8, z, z + 3.3, B, .04); box(-w * .2, w * .2, .2 - o, 3, z, z + 3.3, B, .04); box(-w / 2 + .5, w / 2 - .5, .9, 8.1, z + 3.18, z + 3.34, W, .03); n = 4
        for i in range(n): x = -w / 2 + 1.35 + i * w * .085; [win(s * abs(x), 1, z + .8, .72, 1.75, W, GL()) for s in (-1, 1)] if i < 3 else None
        for i in range(4): win((i - 1.5) * w * .09, .2 - o, z + .8, .75, 1.8, W, GL())
    z = .8 + fl * 3.3; gable(-w / 2 + .6, w / 2 - .6, .4, 8, z, 2.2, TILE(0xa8482c), .7); box(-w * .2 - .3, w * .2 + .3, -.6, 3, z - .1, z + .16, W, .03); box(w * .2, w * .2 + .9, 4, 5, z, z + 3, mat("baca", 0xb06a50, .9), .03)
for i, (n, c, fl) in enumerate((("yali1", 0x9c2f24, 3), ("yali2", 0xf0e6d2, 2), ("yali3", 0xd8a0a0, 3))): var(n, yali, c, fl, meta=(17, 14.5, 13, day, .05, 0, 0, False))
@prop(46, 19, 9, pitch=.05)
def vapur():
    W = mat("beyaz", 0xfaf6ea, .5); B = mat("gövde", 0x16181e, .5); Y = mat("sarı", 0xf6b81c, .5); xs = list(np.linspace(-21, 21, 60)); f = lambda x: 1 - (abs(x) / 21.5) ** 4; V = []; F = []
    for x in xs: V += [(x, -4.4 * f(x) * .85, 0), (x, -4.4 * f(x) - .2, 2.6 + (x / 21) ** 2 * .8), (x, 4.4 * f(x) + .2, 2.6 + (x / 21) ** 2 * .8), (x, 4.4 * f(x) * .85, 0)]
    for i in range(59): [F.append((i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k)) for k in range(3)]
    mesh("gövde", V, F, B); g = GL(); box(-20, 20, -4.5, -4.3, 2.4, 2.65, Y, 0)
    for z, a in ((2.7, 18), (5.6, 16)): box(-a, a, -4.1, 4.1, z, z + 2.9, W, .1); box(-a - .5, a + .5, -4.5, 4.5, z + 2.75, z + 2.95, W, .05); [box(x - .55, x + .55, -4.16, -4, z + 1, z + 2.2, g, .03) for x in np.arange(-a + 1.4, a - 1, 1.6)]
    box(-7, -2, -2, 2, 8.5, 10.9, W, .1); box(-6.8, -2.2, -2.08, -1.9, 9.5, 10.5, g, .02); box(6.5, 11, -2, 2, 8.5, 10.9, W, .1); box(6.7, 10.8, -2.08, -1.9, 9.5, 10.5, g, .02); lathe([(1.5, 0), (1.35, 5.6)], Y, 28, (2.2, 0, 8.4)); lathe([(1.4, 0), (1.36, 1.3), (1, 1.3)], B, 28, (2.2, 0, 12.8)); limb((-11, 0, 8), (-11, 0, 16), .1, .05, W); flagmesh(2.4, 1.6, 19, 6.5, 5, 0); quads(3000, lambda q, i: (q.uniform(-22, 22), -4.8 + q.gauss(0, .3), abs(q.gauss(0, .25))), .28, [mat("köpük", 0xffffff, .7)])
@prop(16, 30, 12, pitch=.05)
def saatkulesi():
    M_ = mat("mermer", 0xf6eedc, .6, noise=(0xe4d8c0, .8)); G = mat("yeşil mermer", 0x7a9a86, .5); C = mat("kurşun", 0x8a98a6, .5, metal=.3); D_ = mat("gölge", 0x4a4238, .9); o8 = lambda pr, m, **k: lathe(pr, m, 8, **k)
    for i in range(4): lathe([(6.4 - i * .5, i * .35), (6.4 - i * .5, i * .35 + .35), (0, i * .35 + .35)], M_, 8)
    for i in range(4):
        a = i * math.pi / 2 + math.pi / 4; x, y = 3.9 * math.cos(a), 3.9 * math.sin(a)
        for d in (-.8, .8): lathe([(.3, 0), (.2, .3), (.18, 3.6), (.34, 4)], G, 12, (x + d * -math.sin(a), y + d * math.cos(a), 1.4))
        lathe([(1.35, 5.4), (1.45, 5.6), (1.3, 6.2), (.7, 7.4), (0, 8)], M_, 16, (x, y, 0)); lathe([(0, 0), (.1, .3), (0, .9)], mat("alem", 0xf0c050, .25, metal=1), 8, (x, y, 7.9))
    o8([(2.6, 1.4), (2.6, 7.6), (3.2, 7.8), (3.2, 8.4), (2.2, 8.6), (2.1, 12.6), (2.6, 12.9), (2.6, 13.6), (1.9, 13.7), (1.8, 18.4), (2.5, 18.8), (2.6, 19.6), (1.6, 19.7), (1.5, 23.2), (1.9, 23.5), (1.9, 24)], M_); lathe([(1.7, 24), (1.65, 24.7), (1.1, 25.8), (.1, 26.6)], C, 24); lathe([(.1, 26.4), (.25, 27), (0, 28.6)], mat("alem", 0xf0c050, .25, metal=1), 10)
    for z, w, h, y in ((2, 1.0, 3.6, 2.45), (9.2, .6, 2.4, 2.02), (20.2, .5, 2, 1.46)): 
        for a in (0, math.pi / 4, -math.pi / 4): q = box(-w / 2, w / 2, -.08, .08, 0, h, D_, .02); q.location = (y * math.sin(a), -y * math.cos(a), z + h / 2); q.rotation_euler = (0, 0, a); q = lathe([(w / 2, 0), (0, .01)], D_, 16, (y * math.sin(a) * 1.02, -y * math.cos(a) * 1.02 - .06, z + h), "y")
    lathe([(1.0, .1), (1.05, 0), (.86, -.02), (.86, .05)], mat("altın", 0xd8a840, .3, metal=1), 32, (0, -1.86, 16), "y"); lathe([(.88, 0), (0, -.01)], mat("kadran", 0xfffcf0, .4), 32, (0, -1.84, 16), "y"); box(-.04, .04, -1.92, -1.88, 15.95, 16.7, D_, 0); o = box(0, .5, -1.92, -1.88, 15.96, 16.04, D_, 0)
@prop(16, 17, 13, pitch=.05)
def degirmen():
    S = mat("taş", 0xe0d6c0, .9, brick=(0x8e8470, 0xc0b498, 1.3), bump=.6); W = mat("ahşap", 0x6a4a30, .8); lathe([(3.4, 0), (2.9, 7), (3.1, 7.1), (3.1, 7.5)], S, 40, (0, 2, 0)); lathe([(3.4, 7.4), (.1, 10.6)], mat("saz", 0x8a7650, .95, noise=(0x5e4e34, 6)), 40, (0, 2, 0)); lathe([(.25, 0), (.2, 2.4)], W, 12, (0, -2.6, 8.2), "y"); box(-.6, .6, -1.3, 0, 0, 2.2, mat("mavi", 0x2a6ab4, .6), .05); win(0, -.95, 4.4, .7, .9, mat("mavi", 0x2a6ab4, .6), GL())
    for i in range(8): a = i * math.tau / 8 + .2; d = Vector((math.cos(a), 0, math.sin(a))); n = Vector((-math.sin(a), 0, math.cos(a))); c = Vector((0, -2.6, 8.2)); limb(c, c + d * 5.8, .07, .05, W); V = [c + d * 1.4, c + d * 5.6, c + d * 5.0 + n * 1.7 + Vector((0, .3, 0))]; mesh("yelken", V, [(0, 1, 2)], mat("bez", 0xfaf4e4, .8), None, False)
@prop(22, 19, 11, pitch=.04)
def gulet():
    H = mat("maun", 0x7a3c1c, .35, coat=.7); W = mat("bez", 0xfffaf0, .8); xs = list(np.linspace(-9, 9, 50)); V = []; F = []; f = lambda x: max(.02, 1 - abs((x + 1) / 10.2) ** 3); zt = lambda x: 1.7 + .012 * (x + 1) ** 2 + (.5 if x > 7 else 0)
    for x in xs: V += [(x, -.3 * f(x), 0), (x, -2.2 * f(x), .9), (x, -2.4 * f(x), zt(x)), (x, 2.4 * f(x), zt(x))]
    for i in range(49): [F.append((i * 4 + k, i * 4 + 4 + k, i * 4 + 5 + k, i * 4 + 1 + k)) for k in range(3)]
    mesh("gövde", V, F, H); box(-5, 2, -1.4, 1.4, 1.7, 2.7, mat("kamara", 0xf0e2c4, .6), .1); [box(-4.4 + i * 1.1, -3.8 + i * 1.1, -1.5, -1.3, 2, 2.45, GL(), .02) for i in range(6)]; limb((1.2, 0, 1.6), (1.2, 0, 17), .13, .07, H); limb((-5, 0, 1.6), (-5, 0, 13), .11, .06, H); limb((9, 0, 2.4), (12.4 - 1.6, 0, 3.4), .1, .05, H)
    def sail(a, b, c):
        n = 14; V = []; F = []; a, b, c = map(Vector, (a, b, c))
        for i in range(n + 1):
            for j in range(n + 1 - i): u, v = i / n, j / n; p = a + (b - a) * u + (c - a) * v; p.y -= 1.1 * math.sin(math.pi * min(1, u + v)) * (1 - u) * .8; V.append(p)
        k = lambda i, j: sum(n + 1 - q for q in range(i)) + j
        for i in range(n):
            for j in range(n - i): F.append((k(i, j), k(i + 1, j), k(i, j + 1))); (j < n - i - 1) and F.append((k(i + 1, j), k(i + 1, j + 1), k(i, j + 1)))
        mesh("yelken", V, F, W)
    sail((1, 0, 3.2), (1, 0, 16), (-4.4, 0, 3.4)); sail((-5.1, 0, 3.2), (-5.1, 0, 12.4), (-9.6, 0, 3.6)); sail((1.5, 0, 3.4), (1.4, 0, 15.6), (10.4, 0, 3.6))
@prop(100, 52, 5.4, pitch=.05)
def ankarakalesi():
    S = mat("sur", 0xd0a888, .92, brick=(0x7e6450, 0xa88468, .5), bump=.6); g = lambda x: 22 * (1 - (abs(x) / 52) ** 2.2); V = []; F = []
    for i in range(61):
        for k in range(14): x = (i / 30 - 1) * 50; V.append((x, -22 + k * 2.4, max(0, g(x)) * min(1, k / 9) ** .8 + mn.fractal(Vector((x * .08, k * .3, 0)), 1, 2, 4) * 1.6))
    for i in range(60):
        for k in range(13): a = i * 14 + k; F.append((a, a + 14, a + 15, a + 1))
    mesh("tepe", V, F, mat("tepe", 0xa8885c, .95, noise=(0x6e6a40, .12))); r = R(3)
    for i, x in enumerate(np.arange(-34, 34, 2)): z = g(x); box(x - 1.05, x + 1.05, 0, 3, z - 6, z + 9, S, .02); box(x - .5, x + .5, 0, 1, z + 9, z + 10.4, S, .05)
    for x in (-34, -22, -10, 2, 14, 26, 36): z = g(x) - 5; V = [(x - 3.6, 0, z), (x, -5, z), (x + 3.6, 0, z), (x, 3, z)]; V += [(a, b, z + 21) for a, b, _ in V]; mesh("burç", V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], S, None, False); [box(x + q * .9 - .3, x + q * .9 + .3, -5 + abs(q) * 1.25, -4 + abs(q) * 1.25, z + 21, z + 22.2, S, .03) for q in (-3, -1.5, 0, 1.5, 3)]
    for i in range(34): x = r.uniform(-44, 40); y = r.uniform(-21, -8); z = max(0, g(x)) * min(1, (y + 22) / 21.6) ** .8; w = r.uniform(3, 4.6); h = r.uniform(3, 4.6); c = [0xf0dcc0, 0xd8b088, 0xc89a80, 0xe8c8a0][i % 4]; box(x, x + w, y, y + 4, z - 2, z + h, mat(f"ev{c:x}", c, .85), .04); gable(x, x + w, y, y + 4, z + h, 1.3, TILE(), .25); [win(x + w * q, y, z + h * .35, .6, 1.1, mat("pervaz", 0xffffff, .6), GL()) for q in (.28, .72)]
    flagmesh(9, 6, 2, 45, 0, -1); lathe([(.18, 0), (.14, 16)], mat("direk", 0xe8e8f0, .3), 8, (2, -1, 36))
def chimney(seed, hs=((0, 11, 2.2),)):
    m = mat("tüf", 0xf0c090, .95, noise=(0xd09468, .35, .25), bump=.4); c = mat("şapka", 0x7a5a50, .95, noise=(0x54403c, 1.2), bump=.6)
    for x, h, w in hs:
        n, k = 60, 60; V = []; F = []
        for j in range(k):
            t = j / (k - 1); r0 = w * (.42 + .75 * (1 - t) ** 1.7 + .05 * math.sin(t * 14 + seed))
            for i in range(n): a = math.tau * i / n; p = Vector((math.cos(a), math.sin(a), t * 4 + seed)); r = r0 * (1 + .16 * mn.fractal(p * 1.1, 1, 2, 5)); V.append((x + math.cos(a) * r, math.sin(a) * r, t * h * .84))
        for j in range(k - 1): [F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)) for i in range(n)]
        mesh("peri", V, F, m); V = []; F = []; q = 40; hz = h * .80; ch = h * .24
        for j in range(16):
            t = j / 15; rr = w * (.70 if j == 0 else .92 * (1 - t) ** .72 + .03)
            for i in range(q): a = math.tau * i / q; k = 1 + .24 * mn.fractal(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, t * 3 + seed + x)), 1, 2, 5); V.append((x + math.cos(a) * rr * k + .12 * w * t, math.sin(a) * rr * k, hz + ch * max(0, t - .02) + .1 * math.sin(a * 3)))
        mesh("şapka", V, [(j * q + i, j * q + (i + 1) % q, (j + 1) * q + (i + 1) % q, (j + 1) * q + i) for j in range(15) for i in range(q)] + [list(range(q))[::-1]], c)
        if seed % 2 == 0: [(box(x + a - .26, x + a + .26, -w * 1.5, 0, z, z + .9, mat("oda", 0x2a1c1c, .95), .1)) for a, z in ((-.3, h * .22), (.45, h * .34), (-.1, h * .47))]
var("peri1", chimney, 2, ((0, 11, 2.2),), meta=(6.6, 12.6, 22, day, .05, 0, 0, False)); var("peri2", chimney, 3, ((-1.6, 11, 1.9), (2.0, 7.4, 1.5)), meta=(8.6, 12.6, 20, day, .05, 0, 0, False)); var("peri3", chimney, 5, ((-2.6, 7, 1.5), (.4, 10, 1.7), (3.2, 6, 1.3)), meta=(10.4, 11.6, 19, day, .05, 0, 0, False))
def balloon(a, b, c):
    M_ = [mat(f"b{x:x}", x, .5, emit=.12) for x in (a, b, c)]; pr = [(.9, 0), (2.2, 1.7), (4.6, 5.2), (5.9, 8.6), (6.2, 11), (5.7, 13.6), (4.4, 15.6), (2.4, 16.9), (0, 17.3)]; t = np.linspace(0, 1, 34); d = np.linspace(0, 1, len(pr)); P_ = list(zip(pchip(d, [p[0] for p in pr], t), pchip(d, [p[1] for p in pr], t)))
    seg = 72; V = []; F = []; I = []
    for i in range(seg):
        g = 1 + .045 * abs(math.sin(i / seg * math.pi * 12)); [V.append((r * g * math.cos(i * math.tau / seg), r * g * math.sin(i * math.tau / seg), z)) for r, z in P_]
    for i in range(seg):
        for k in range(33): j = (i + 1) % seg; F.append((i * 34 + k, j * 34 + k, j * 34 + k + 1, i * 34 + k + 1)); I.append(2 if 15 < k < 19 else (i // 6) % 2)
    o = mesh("balon", V, F, M_, I); o.location = (0, 0, 3.4); w = mat("sepet", 0x9a6a38, .9, brick=(0x5a3a1c, 0x7e542a, 4)); box(-.75, .75, -.6, .6, 0, 1.15, w, .08); [limb((x, y, 1.1), (x * 1.2, y * 1.3, 3.6), .025, .025, mat("ip", 0x2a2220, .8)) for x in (-.7, .7) for y in (-.5, .5)]; lathe([(0, 0), (.25, .3), (0, 1)], mat("alev", 0xffa020, .5, emit=6), 10, (0, 0, 2.2))
for n, c in (("balon1", (0xd8202c, 0xffc81e, 0xfaf4e4)), ("balon2", (0x2456c8, 0xf0701c, 0xfaf4e4)), ("balon3", (0x0f9a94, 0xfaf4e4, 0xd8202c))): var(n, balloon, *c, meta=(13.6, 21.4, 10, day, 0, 0, 0, False))
@prop(13, 12, 15, pitch=.06)
def karaev():
    K = mat("taş", 0x9a9284, .9, brick=(0x5e584e, 0x7e766a, 1.6), bump=.6); W = mat("kestane", 0x8a5a32, .8, brick=(0x4a2e18, 0x74481f, 2.2), bump=.4); w = mat("pervaz", 0xf4ecdc, .7); box(-4.6, 4.6, 0, 6, 0, 2.6, K, .05); box(-5, 5, -.5, 6.2, 2.6, 5.4, W, .03); box(-5, 5, -.5, 6.2, 5.4, 8.0, W, .03); box(-5.1, 5.1, -.6, 6.3, 5.3, 5.5, w, .02); gable(-5, 5, -.5, 6.2, 8.0, 2.4, TILE(), .7); box(2.6, 3.4, 2, 2.8, 8.4, 11.2, K, .03); box(-.6, .6, -.1, .2, 0, 2.1, mat("kapı", 0x4a2c18, .8), .03)
    [win(x, -.5, z, .9, 1.4, w, GL()) for x in (-3.7, -2.2, -.7, .8, 2.3, 3.8) for z in (3.3, 6.0)]; box(-5.4, -1.6, -1.6, -.5, 5.3, 5.45, W, .02); [box(x - .04, x + .04, -1.58, -1.5, 5.4, 6.3, W, 0) for x in np.arange(-5.3, -1.6, .3)]; box(-5.4, -1.6, -1.6, -1.48, 6.25, 6.36, W, .01)
@prop(12, 9.4, 15, pitch=.06)
def kulube():
    W = mat("tomruk", 0x9a6434, .8, noise=(0x6e4220, 3)); [limb((-4.6, 0, .25 + i * .42), (4.6, 0, .25 + i * .42), .24, .24, W) for i in range(9)]; box(-4.4, 4.4, .1, 6, 0, 3.9, W, .02); m = TILE(0x5a4a40); V = [(-5.2, -.9, 3.6), (5.2, -.9, 3.6), (5.2, 3, 7.2), (-5.2, 3, 7.2), (5.2, 6.8, 3.6), (-5.2, 6.8, 3.6)]; mesh("çatı", V, [(0, 1, 2, 3), (3, 2, 4, 5)], m, None, False); box(2.2, 3.2, 2, 3, 5.6, 8.6, mat("baca", 0x8a8278, .9, brick=(0x4a4640, 0x6e685e, 2)), .03); [win(x, -.24, 1.4, 1.1, 1.3, mat("pervaz", 0xe8d8b8, .7), GL(1)) for x in (-2.8, 2.8)]; box(-.6, .6, -.32, -.1, .1, 2.6, mat("kapı", 0x3a5a3a, .7), .03); quads(2500, lambda q, i: (q.uniform(-5.6, 5.6), q.uniform(-1.4, -.4), abs(q.gauss(0, .1))), .13, leaves([0xd86a1c, 0xe8a020, 0xb0401c]))
@prop(13, 9.6, 15, pitch=.06)
def beyazev():
    W = mat("badana", 0xfcf8ee, .85); B = mat("mavi", 0x2470b8, .6); box(-5, 1.6, 0, 6, 0, 6.2, W, .06); box(1.6, 5.6, 1, 6, 0, 3.4, W, .06); gable(-5, 1.6, 0, 6, 6.2, 1.6, TILE(), .35); box(1.5, 5.8, .9, 6.1, 3.4, 3.8, W, .04); [(win(x, 0, z, .8, 1.3, B, GL()), box(x - .95, x - .5, -.1, .02, z - .05, z + 1.35, B, .01), box(x + .5, x + .95, -.1, .02, z - .05, z + 1.35, B, .01)) for x, z in ((-3.7, 3.8), (.2, 3.8), (-3.7, .9))]; box(-1.6, -.6, -.08, .05, 0, 2.2, B, .02); box(-2.8, .8, -1.1, 0, 3.2, 3.34, W, .02); [box(x - .03, x + .03, -1.08, -1, 3.3, 4.1, B, 0) for x in np.arange(-2.7, .8, .25)]; box(-2.8, .8, -1.1, -1.0, 4.08, 4.16, B, 0)
    quads(9000, lambda q, i: ((c := [(1.6, 2.6, 1.4), (2.6, 3.8, 1.1), (4.6, 3.6, 1.0), (1.2, 1.2, .8), (-5, 2.4, .9)][i % 5]), (c[0] + q.gauss(0, .55) * c[2], -.25 + q.gauss(0, .2) + (.8 if c[0] > 1.6 else 0), c[1] + q.gauss(0, .5) * c[2]))[1], .10, leaves([0xe0287a, 0xf04a94, 0xc01c68, 0x4e8a34]))
@prop(18, 6.4, 16, pitch=.05)
def iskele():
    W = mat("ahşap", 0x9a7a54, .85, noise=(0x6e5236, 2)); [box(-8 + i * .8, -7.25 + i * .8, -2, 2, 1.1, 1.24, W, .02) for i in range(20)]; [limb((x, y, 0), (x, y, 2.2 if y < 0 else 1.2), .12, .12, W) for x in range(-8, 9, 4) for y in (-1.9, 1.9)]; limb((-8, -1.9, 2.1), (8, -1.9, 2.1), .06, .06, W); o = lathe([(0, 0)] + [(1.0 * math.sin(a), 0 + a) for a in (.4, .9, 1.57)] + [(1, 1.6)], mat("kayık", 0xd8202c, .5), 24); o.scale = (3, 1, .5); o.location = (4, -3.6, 0)
# ---- ağaç takımı
GR = [0x2a5a26, 0x3f7c2e, 0x5c9c36, 0x86bc44]
T = dict(cinar1=(broad, GR, 10, 8.4, 1), cinar2=(broad, [0x24522a, 0x356e30, 0x4e8a34, 0x74a83c], 9, 7.4, 4), cinar3=(broad, [0x3a6a28, 0x5a9030, 0x86b43c, 0xb0d04c], 8.4, 7.8, 7), gece1=(broad, [0x1c3a38, 0x2a5244, 0x3c6a4c, 0x567e50], 9, 7.6, 3), kayin1=(broad, [0xc8541c, 0xe8801c, 0xf0a828, 0xa83c18], 11, 8, 2), kayin2=(broad, [0xe8a41c, 0xf4c830, 0xd88418, 0xf8dc58], 11, 7.4, 5), kayin3=(broad, [0xa82a1c, 0xc83c20, 0xe05c24, 0x84201c], 10, 7.6, 6), kayin4=(broad, [0x7a8a2c, 0xa8a030, 0xd0b034, 0x5a7228], 10.4, 7.8, 8), erguvan=(broad, [0xc8488c, 0xe06aa8, 0xf08cc0, 0xa83476], 7.4, 7.6, 9), zeytin=(broad, [0x6a7a58, 0x86967a, 0x54644a, 0xa4b094], 6, 6.4, 11))
for n, (f, c, h, w, s) in T.items(): var(n, f, c, h, w, s, meta=(w * 1.12, h * 1.08, 190 / h, day, .04, 0, 0, False))
for i, (n, c, h, w) in enumerate((("ladin1", [0x143c2c, 0x1f5236, 0x2f6e40, 0x4e8a48], 12, 4.8), ("ladin2", [0x163a30, 0x24583a, 0x38743e, 0x5c944a], 11, 5.2), ("ladin3", [0x1c4030, 0x2c5e38, 0x4a7e3e, 0x74a048], 9, 4.4), ("ladinkuru", [0x3a4a30, 0x566a38, 0x7e8a44, 0xa8a454], 10, 4.4))): var(n, conifer, c, h, w, i + 1, meta=(w * 1.16, h * 1.04, 200 / h, day, .04, 0, 0, False))
var("selvi", column, [0x1c3c26, 0x2a5430, 0x3e6e38, 0x547e3e], 11, 2.0, 2, meta=(2.7, 11.6, 18, day, .04, 0, 0, False)); var("kavak", column, [0x5a8a2c, 0x7ca834, 0xa8c43c, 0xd0d850], 12, 2.8, 3, meta=(3.6, 12.6, 16, day, .04, 0, 0, False)); var("kavaksari", column, [0xc88a1c, 0xe8b424, 0xf4d040, 0xa8701c], 12, 2.8, 4, meta=(3.6, 12.6, 16, day, .04, 0, 0, False)); var("palmiye", palm, 1, meta=(8.4, 11, 20, day, .02, 0, .3, False))
var("cam", broad, [0x2c5a34, 0x3e743c, 0x588e44, 0x7aa850], 9, 8.6, 12, 9000, .2, 0x7a4a34, .55, meta=(9.8, 9.8, 20, day, .04, 0, 0, False))
for n, c in (("cali", [0x2f5a2a, 0x4e8a34, 0x7eb040, 0xa8cc50]), ("calikuru", [0x5e5a34, 0x8a8440, 0xb8a850, 0xd8c868]), ("begonvil", [0xd8287c, 0xf04c98, 0x4e8a34, 0xb81c64]), ("lavanta", [0x7a5ab8, 0x9c7cd8, 0x5a7a44, 0x6a4aa4]), ("caliguz", [0xc85a20, 0xe89a28, 0x8a7a30, 0xa83a1c])): var(n, shrub, c, meta=(3.4, 1.5, 40, day, .08, 0, 0, False))
for n, c, d in (("tas1", 0x9a9486, 0x5e5a50), ("tas2", 0xd89a68, 0x8a5640)): var(n, lambda c=c, d=d, n=n: rock(int(n[-1]) * 3, 1.5, mat("kaya", c, .95, noise=(d, .9, .2), bump=.6), (1.1, .9, .75), (0, 0, .4), .3), meta=(4.2, 2.3, 34, day, .08, 0, 0, False))
# ---- yol mobilyası
@prop(3.8, 9.4, 22, pitch=0)
def lamba(): m = mat("direk", 0x4a4c58, .4, metal=.6); lathe([(.16, 0), (.12, .8), (.07, 8.4)], m, 14, (1.5, 0, 0)); limb((1.5, 0, 8.3), (.2, 0, 9.0), .06, .045, m); limb((.3, 0, 8.96), (-1.0, 0, 9.0), .045, .04, m); box(-1.6, -.5, -.18, .18, 8.92, 9.08, m, .04); box(-1.5, -.6, -.14, .14, 8.86, 8.93, mat("lamba ışık", 0xfff0c0, .4, emit=6), .01)
@prop(17, 9.2, 20, pitch=0)
def takbos(): pass
def gantry(txt, c, m2=0xffffff):
    S = mat("çelik", 0xb8bcc8, .35, metal=.7); W = mat("beyaz", 0xfffaf0, .5); C = mat(f"tak{c:x}", c, .45); K = mat("siyah", 0x14141a, .5)
    for s in (-1, 1):
        for x in (-.35, .35):
            for y in (-.35, .35): limb((s * 7.2 + x, y, 0), (s * 7.2 + x, y, 8.6), .06, .06, S)
        for i in range(12): z = i * .7; e = 1 if i % 2 else -1; limb((s * 7.2 - .35 * e, -.35, z), (s * 7.2 + .35 * e, -.35, z + .7), .035, .035, S); limb((s * 7.2 - .35, -.35, z), (s * 7.2 + .35, -.35, z), .03, .03, S)
        box(s * 7.2 - .7, s * 7.2 + .7, -.7, .7, 0, .5, mat("beton", 0xa8a49c, .9), .06)
    box(-8, 8, -.42, .42, 6.2, 8.7, C, .06); box(-8.05, 8.05, -.46, -.40, 8.45, 8.72, W, .02)
    for i in range(54):
        for j in range(2): box(-8 + i * .296, -8 + (i + 1) * .296, -.45, -.41, 6.2 + j * .2, 6.4 + j * .2, W if (i + j) % 2 else K, 0)
    o = text(txt, 1.45, (0, -.46, 7.52), (math.pi / 2, 0, 0), W, .02); o.data.offset = .025
    for i in range(7): box(-6.4 + i * 2.1, -6.0 + i * 2.1, -.7, -.45, 8.75, 8.95, mat("lamba ışık", 0xfff0c0, .4, emit=6), .03)
for n, t, c in (("tak_ardanuc", "ARDANUÇ", 0xc8201c), ("tak_arhavi", "ARHAVİ", 0x1f7a44), ("tak_coruh", "ÇORUH", 0x1a6a94), ("tak_ankara", "ANKARA", 0xc8201c), ("tak_eymir", "EYMİR", 0x1f7a5a), ("tak_bogaz", "BOĞAZİÇİ", 0xc83a78), ("tak_kopru", "İSTANBUL", 0x5a2ab0), ("tak_galata", "GALATA", 0xc8601c), ("tak_izmir", "İZMİR", 0xe08a1c), ("tak_kas", "KAŞ", 0x0f8a9a), ("tak_yedigoller", "YEDİGÖLLER", 0xa8501c), ("tak_kapadokya", "KAPADOKYA", 0xb84a2c)): var(n, gantry, t, c, meta=(17, 9.2, 20, day, 0, 0, 0, False))
def sign(lines, c=0x7a4420):
    n = max(len(l) for l in lines); w = max(2.4, n * .36 + .5); h = len(lines) * .72 + .35; W = mat("beyaz", 0xfffaf0, .4); C = mat(f"lev{c:x}", c, .4); S = mat("direk", 0x9a9ca8, .4, metal=.6); [limb((s * w * .32, .06, 0), (s * w * .32, .06, 1.6 + h), .05, .05, S) for s in (-1, 1)]; box(-w / 2, w / 2, -.03, .03, 1.5, 1.5 + h, W, .02); box(-w / 2 + .06, w / 2 - .06, -.045, -.02, 1.56, 1.44 + h, C, .01)
    for i, l in enumerate(lines): text(l, .58, (0, -.05, 1.5 + h - .55 - i * .72), (math.pi / 2, 0, 0), W, .003).data.offset = .008
SG = dict(lev_kanyon=(["CEHENNEM DERESİ", "KANYONU"],), lev_kale=(["GEVHERNİK", "KALESİ"],), lev_kopru=(["ÇİFTE KÖPRÜ"],), lev_baraj=(["DERİNER BARAJI"],), lev_kafkasor=(["KAFKASÖR"],), lev_atakule=(["ÇANKAYA", "ATAKULE"], 0x1c4a9c), lev_anitkabir=(["ANITKABİR"],), lev_eymir=(["EYMİR GÖLÜ"],), lev_akale=(["ANKARA KALESİ"],), lev_hisar=(["RUMELİ HİSARI"],), lev_ortakoy=(["ORTAKÖY", "BEBEK"], 0x1c4a9c), lev_avrupa=(["AVRUPA'YA", "HOŞ GELDİNİZ"], 0x1c4a9c), lev_galata=(["GALATA KULESİ"],), lev_sultan=(["SULTANAHMET"],), lev_konak=(["KONAK", "SAAT KULESİ"],), lev_alacati=(["ALAÇATI"],), lev_kaputas=(["KAPUTAŞ PLAJI"],), lev_kas=(["KAŞ", "KALKAN"], 0x1c4a9c), lev_yedi=(["YEDİGÖLLER", "MİLLİ PARKI"],), lev_goreme=(["GÖREME", "PERİBACALARI"],))
for n, a in SG.items(): L = a[0]; w = max(2.4, max(map(len, L)) * .36 + .5) + .2; var(n, sign, *a, meta=(w, 1.6 + len(L) * .72 + .4, 40, day, 0, 0, 0, False))
def chev(d):
    S = mat("direk", 0x9a9ca8, .4, metal=.6); [limb((s * .6, .06, 0), (s * .6, .06, 1.9), .04, .04, S) for s in (-1, 1)]; box(-.95, .95, -.03, .03, .8, 2.1, mat("beyaz", 0xfffaf0, .4), .02); C = mat("k", 0xd8101c, .4)
    for i in range(3): x = -.62 + i * .56; V = [(x - .1 * 1, -.04, .86), (x + .2, -.04, .86), (x + .48, -.04, 1.45), (x + .2, -.04, 2.04), (x - .1, -.04, 2.04), (x + .18, -.04, 1.45)]; V = [(a * d, b, c) for a, b, c in V]; mesh("ok", V, [(0, 1, 2, 5), (5, 2, 3, 4)], C, None, False)
var("viraj1", chev, 1, meta=(2.1, 2.2, 44, day, 0, 0, 0, False)); var("viraj-1", chev, -1, meta=(2.1, 2.2, 44, day, 0, 0, 0, False))
@prop(5.6, 2.3, 34, pitch=.04)
def kapali():
    W = mat("beyaz", 0xfffaf0, .5); K = mat("k", 0xd8101c, .5); [box(s * 2.1 - .06, s * 2.1 + .06, -.3, .3, 0, 1.9, mat("ayak", 0x3a3a46, .6), .02) for s in (-1, 1)]
    for z, h in ((.4, .34), (1.0, .62)): box(-2.6, 2.6, -.36, -.3, z, z + h, W, .02); [mesh("ş", [(x, -.37, z + .02), (x + .32, -.37, z + .02), (x + .32 + h * .6, -.37, z + h - .02), (x + h * .6, -.37, z + h - .02)], [(0, 1, 2, 3)], K, None, False) for x in ([-2.5 + i * .64 for i in range(7)] if h < .5 else [-2.55, 1.7])]
    o = text("YOL KAPALI", .5, (0, -.38, 1.3), (math.pi / 2, 0, 0), K, .002); o.data.offset = .012; [lathe([(0, 0), (.13, .05), (.13, .2), (0, .26)], mat("ikaz sarı", 0xffb010, .4, emit=3), 14, (s * 2.1, -.33, 1.62)) for s in (-1, 1)]
for i in range(3): var(f"halk{i}", people, 11, i + 3, meta=(7.2, 2.75, 32, day, .10, 0, 0, False))
var("bayrak", flagmesh, meta=(3.6, 8.3, 30, day, 0, 0, 1.7, False))
@prop(3.6, 2.5, 40, pitch=.06)
def boga():
    B = mat("post", 0x5a3222, .7, noise=(0x331c14, 2)); D_ = mat("koyu", 0x241612, .8); H = mat("boynuz", 0xf0e6d0, .4)
    for x, z, r, sx in ((-.75, 1.25, .5, 1.1), (-.2, 1.25, .52, 1.3), (.45, 1.32, .58, 1.2), (.95, 1.45, .38, 1.1), (1.3, 1.35, .27, 1.3)): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r, location=(x, 0, z)); o = bpy.context.object; o.scale = (sx, .72, 1); o.data.materials.append(B); bpy.ops.object.shade_smooth()
    for x in (-1.0, -.7, .4, .75): limb((x, (-.2 if x in (-1.0, .4) else .2), 1.1), (x, (-.2 if x in (-1.0, .4) else .2), 0), .15, .08, D_)
    [(limb((1.25, s * .18, 1.55), (1.38, s * .42, 1.72), .07, .05, H), limb((1.38, s * .42, 1.72), (1.52, s * .36, 1.98), .05, .012, H)) for s in (-1, 1)]; limb((-1.28, 0, 1.45), (-1.45, 0, .5), .04, .07, D_); bpy.ops.mesh.primitive_uv_sphere_add(radius=.15, location=(1.62, 0, 1.24)); bpy.context.object.data.materials.append(D_)
@prop(2.2, 2.0, 56, pitch=.06)
def cayci():
    people(1, 9, 1.0, 1); W = mat("sepet", 0xa87438, .9, brick=(0x5a3a1c, 0x86582a, 7)); lathe([(.16, .8), (.27, 1.45), (.24, 1.45)], W, 20, (-.42, .1, 0)); quads(500, lambda q, i: (-.42 + q.gauss(0, .11), .1 + q.gauss(0, .1), 1.47 + abs(q.gauss(0, .06))), .06, leaves([0x5ca032, 0x8cc83a]))
@prop(3.4, 2.3, 44, pitch=.05)
def bisiklet():
    K = mat("lastik", 0x18181c, .7); F_ = mat("kadro", 0x17a5a0, .3, metal=.4, coat=1); Z = [(-.55, .36), (.55, .36)]
    for x, z in Z: lathe([(.33 + .03 * math.cos(a), .03 * math.sin(a)) for a in np.linspace(0, 6.29, 9)], K, 36, (x, 0, z), "y"); [limb((x, 0, z), (x + .32 * math.cos(a), 0, z + .32 * math.sin(a)), .006, .006, mat("tel", 0xc0c0c8, .3)) for a in np.linspace(0, 6.28, 14)]
    for a, b in (((-.55, 0, .36), (-.05, 0, .32)), ((-.05, 0, .32), (.42, 0, .85)), ((-.2, 0, .85), (.42, 0, .85)), ((-.05, 0, .32), (-.22, 0, .95)), ((-.55, 0, .36), (-.2, 0, .85)), ((.55, 0, .36), (.40, 0, 1.0))): limb(a, b, .025, .025, F_)
    J = mat("forma", 0xd8202c, .7); S = mat("ten", 0xd89a70, .6); limb((-.2, 0, 1.0), (.12, 0, 1.5), .13, .17, J); limb((.12, 0, 1.45), (.42, -.1, 1.05), .05, .04, J); [limb((-.2, y, 1.0), (.08, y, .7), .08, .06, K) or limb((.08, y, .7), (-.03, y, .25), .055, .04, S) for y in (-.08, .08)]; lathe([(0, 0), (.09, .05), (.1, .15), (0, .24)], S, 14, (.2, 0, 1.52)); lathe([(.13, .1), (.12, .2), (0, .28)], mat("kask", 0xf4f0e6, .3), 16, (.2, 0, 1.52))

def flood(w, h):
    def f(): dusk(); area((-w * .3, -h * 1.1, h * .1), (0, 0, h * .4), w * .3, w * h * 5.5, 0xffc078); area((w * .4, -h * 1.0, h * .1), (0, 0, h * .5), w * .3, w * h * 3.6, 0xffb060); area((0, -h * .2, h * 1.2), (0, 0, h * .5), w * .3, w * h * .8, 0xb090ff)
    return f
var("sultan_g", (lambda: cami(0xe6dccb, 0x7c8ea2, 15, ((-52, 58), (-26, 62), (26, 62), (52, 58)), True, base=19, rm=1.3, env=1)), meta=(112, 66, 5.4, flood(112, 66), .05, 0, 0, False))
var("ayasofya_g", lambda: (cami(0xd88a70, 0x8a94a0, 16, ((-34, 52), (34, 52)), True, base=22, rm=1.7, env=1), [box(s * 21 - 4, s * 21 + 4, -23, -12, 0, 26, mat("payanda", 0xc87860, .85), .3) for s in (-1, 1)]), meta=(78, 58, 5.4, flood(78, 58), .05, 0, 0, False))
@prop(330, 84, 2.6, pitch=.01)
def boydan(): # Boğaz köprüsünün yandan görünüşü (ölçek küçültülmüş)
    m = mat("çelik", 0xd4d8e0, .4, metal=.2); k = mat("kablo", 0xaab0bc, .5); box(-165, 165, -3, 3, 34, 36.4, m, .4); T = 95; y = lambda x: 37.5 + 41 * (x / T) ** 2 if abs(x) <= T else 78.5 - (abs(x) - T) * .62
    for s in (-1, 1): [box(s * T - 2, s * T + 2, q - 1.2, q + 1.2, 0, 80, m, .3) for q in (-5, 5)]; [box(s * T - 1.7, s * T + 1.7, -5, 5, z, z + 4, m, .3) for z in (22, 52, 75)]
    xs = np.linspace(-160, 160, 81); [limb((a, -4, y(a)), (b, -4, y(b)), .75, .75, k) for a, b in zip(xs, xs[1:])]; [limb((x, -4, 36), (x, -4, y(x)), .22, .22, k) for x in np.arange(-92, 93, 6.2) if y(x) > 38.5]
@prop(20, 44, 8, pitch=.04)
def selale():
    K = mat("yosunlu kaya", 0x5a6450, .95, noise=(0x34402e, .5), bump=.7); [rock(i, r, K, (1.0, .7, 1.3), (x, 2.5, z), .3, 1.2, 5) for i, (x, z, r) in enumerate(((-6, 5, 6), (6.4, 6, 6), (-6, 17, 5.4), (6, 19, 5.6), (-5.4, 30, 5.2), (5.8, 32, 5), (0, 14, 6), (0, 28, 5.4), (0, 38, 4)))]
    w = [mat("köpük", 0xffffff, .6, emit=.35), mat("su", 0xd0eef0, .5, emit=.1), mat("su2", 0x9cc8cc, .5)]; r = R(2); V = []; F = []; I = []
    for i in range(9000): t = r.random(); x = r.gauss(0, 1.0 + 1.6 * t) + .5 * math.sin(t * 9); z = 42 * (1 - t); L = r.uniform(.5, 1.9); q = r.uniform(.04, .12); y = -3.6 - t * 2.4 + r.gauss(0, .3); n = len(V); V += [(x - q, y, z), (x + q, y, z), (x + q, y, max(0, z - L)), (x - q, y, max(0, z - L))]; F.append((n, n + 1, n + 2, n + 3)); I.append(r.choice((0, 0, 1, 1, 2)))
    mesh("su", V, F, w, I, False); quads(3000, lambda q, i: (q.gauss(0, 3), -6 + q.gauss(0, 1), abs(q.gauss(0, 1.3))), .3, w[:2]); quads(5000, lambda q, i: ((s := q.choice([-1, 1])), (s * q.uniform(5, 9.8), q.uniform(-2.6, -1), q.uniform(0, 40)))[1], .28, leaves(GR))

# ---- mola yeri, radar
@prop(17, 7.6, 34, pitch=.06)
def istasyon():
    W = mat("beyaz", 0xfffaf0, .45); R_ = mat("ist kırmızı", 0xd8202c, .4); S = mat("direk", 0xd0d2da, .35, metal=.5); K = mat("koyu", 0x20202a, .5); C = mat("ada", 0xb4b0a4, .9); Y = mat("sarı", 0xffc830, .4)
    box(-8, 3.0, -2.2, 3.2, 4.5, 5.5, W, .08); box(-8.05, 3.05, -2.26, 3.2, 4.62, 5.12, R_, .03); text("VİRAJ PETROL", .56, (-2.5, -2.3, 4.88), (math.pi / 2, 0, 0), W, .01).data.offset = .012
    for x in (-6.6, 1.6): lathe([(.17, 0), (.17, 4.5)], S, 20, (x, .2, 0)); box(x - .5, x + .5, -.5, .9, 0, .16, C, .04)
    for x in (-6.2, -4.2, -1.0, 1.0): box(x - .22, x + .22, -2.0, -1.4, 4.44, 4.5, mat("lamba ışık", 0xfff0c0, .4, emit=5), .01)
    for x in (-4.9, -1.2): # pompalar
        box(x - .95, x + .95, -.6, .6, 0, .16, C, .05); box(x - .42, x + .42, -.28, .28, .16, 1.75, R_, .05); box(x - .36, x + .36, -.32, -.26, 1.0, 1.55, W, .01); box(x - .26, x + .26, -.34, -.30, 1.28, 1.48, K, .005); box(x - .26, x + .26, -.34, -.30, 1.06, 1.2, K, .005); box(x - .46, x + .46, -.3, .3, 1.75, 2.02, W, .05); text("BENZİN", .17, (x, -.31, 1.88), (math.pi / 2, 0, 0), R_, .002)
        P_ = [(x + .42, -.2, 1.3), (x + .62, -.3, .9), (x + .6, -.35, .5), (x + .5, -.3, .8), (x + .47, -.2, 1.15)]; [limb(a, b, .03, .03, K) for a, b in zip(P_, P_[1:])]
    # çay ocağı
    D_ = mat("ahşap", 0x9a6236, .7, noise=(0x6e4220, 3)); box(3.7, 7.9, .6, 3.4, 0, 2.7, mat("sıva", 0xf0e2c0, .9), .04); box(3.5, 8.1, -.5, 3.5, 2.7, 2.86, D_, .03); GL(1); box(4.0, 6.6, .5, .62, 1.0, 2.25, GL(1), .01); box(3.9, 6.7, .1, .62, .88, 1.0, D_, .02); box(6.95, 7.65, .52, .62, 0, 2.1, mat("kapı", 0x2c6e62, .5), .02)
    for i in range(9): x = 3.6 + i * .5; mesh("tente", [(x, .6, 2.62), (x + .5, .6, 2.62), (x + .5, -.75, 2.2), (x, -.75, 2.2)], [(0, 1, 2, 3)], (R_ if i % 2 else W), None, False); mesh("tente", [(x, -.75, 2.2), (x + .5, -.75, 2.2), (x + .5, -.75, 2.0), (x + .25, -.75, 1.93), (x, -.75, 2.0)], [(0, 1, 2, 3, 4)], (R_ if i % 2 else W), None, False)
    box(3.9, 7.7, -.36, -.28, 2.95, 3.75, R_, .03); text("ÇAY OCAĞI", .5, (5.8, -.38, 3.34), (math.pi / 2, 0, 0), W, .01).data.offset = .01
    M = mat("bakır", 0xd08a4a, .25, metal=1); lathe([(0, 0), (.17, .02), (.2, .16), (.12, .3), (.13, .32), (.15, .44), (.08, .56), (0, .6)], M, 24, (4.6, .3, 1.0)); [lathe([(.05, 0), (.035, .07), (.055, .14)], mat("çay", 0xc03a10, .15, coat=1, emit=.3), 14, (5.1 + i * .22, .25, 1.0)) for i in range(5)]
    for x, c in ((4.4, 0x2f7ad0), (5.5, 0xe8862c), (6.7, 0x2f9a5a)): m = mat(f"tabure{c:x}", c, .5); box(x - .2, x + .2, -1.7, -1.3, .38, .45, m, .03); [box(x + a * .17 - .025, x + a * .17 + .025, -1.5 + b * .17 - .025, -1.5 + b * .17 + .025, 0, .4, m, 0) for a in (-1, 1) for b in (-1, 1)]
    box(5.75, 6.35, -1.9, -1.3, .6, .66, D_, .02); lathe([(.05, 0), (.05, .6)], K, 10, (6.05, -1.6, 0))
SG2 = dict(lev_benzin=(["BENZİN, ÇAY", "400 m"], 0x1f7a44), lev_benzin2=(["BENZİN, ÇAY", "SAĞA YANAŞ"], 0x1f7a44), lev_radar=(["DİKKAT RADAR", "EN ÇOK 180"], 0x1c4a9c))
for n, a in SG2.items(): L = a[0]; w = max(2.4, max(map(len, L)) * .36 + .5) + .2; var(n, sign, *a, meta=(w, 1.6 + len(L) * .72 + .4, 40, day, 0, 0, 0, False))
@prop(1.6, 4.4, 50, pitch=.03)
def radar():
    S = mat("direk", 0x9a9ca8, .4, metal=.6); Y = mat("sarı", 0xffc830, .4); K = mat("koyu", 0x20202a, .4); lathe([(.09, 0), (.07, 3.2)], S, 16, (0, 0, 0)); box(-.62, .62, -.4, .4, 3.1, 4.2, Y, .06); box(-.63, .63, -.41, .41, 3.56, 3.64, K, 0)
    for x, r in ((-.28, .2), (.3, .15)): lathe([(0, 0), (r, 0), (r, -.08), (r * .7, -.08), (r * .65, -.02), (0, -.02)], K, 26, (x, -.4, 3.86), "y"); lathe([(0, -.03), (r * .62, -.03)], mat("mercek", 0x3a68b0, .05, coat=1), 22, (x, -.4, 3.86), "y")
    box(-.5, .5, -.44, -.4, 3.18, 3.5, mat("lamba ışık", 0xfff0c0, .4, emit=2), .01)

# ---- mola yemekleri (menü resmi)
def sofra():
    for o in bpy.context.scene.objects: o.location.z += .5 # tabak kadraja tam girsin
    world(0xfff0dc, 0xfff0dc, 0x8a7460, .9); sun((-.6, -.7, 1.2), 3.2, 0xffe8c4, .1)
def tabak(r=.8, c=0xfaf4e8): lathe([(0, .02), (r * .6, .02), (r * .95, .10), (r, .13), (r * .98, .15), (r * .6, .06), (0, .06)], mat("tabak", c, .15, coat=1), 60)
YE = dict(w=2.0, h=1.8, ppm=56, env=sofra, pitch=.62, y=0)
@prop(**YE)
def ye_cay():
    tabak(.72); lathe([(.70, .125), (.73, .14)], mat("yaldız", 0xd8202c, .3), 60); C = mat("çay", 0xb8300c, .08, coat=1, emit=.35); G = mat("cam", 0xe8d8d0, .05, coat=1)
    lathe([(0, .09), (.30, .10), (.33, .2), (.31, .36), (.235, .56), (.25, .72), (.31, .92), (0, .92)], C, 48); lathe([(.31, .92), (.35, 1.10), (.335, 1.10), (.30, .93)], G, 48); lathe([(.345, 1.08), (.352, 1.11)], mat("yaldız2", 0xe0b040, .2, metal=1), 48)
    K = mat("krom", 0xe0e2ea, .2, metal=1); limb((.30, -.42, .18), (.68, -.02, .24), .03, .02, K); [box(x - .09, x + .09, -.62, -.44, .1, .26, mat("şeker", 0xffffff, .5), .02, (0, 0, .3)) for x in (-.36, -.1)]
@prop(**YE)
def ye_simit():
    S = mat("simit", 0xb8641c, .55, noise=(0x7a3a0c, 4), bump=.3); V = []; 
    for a in np.linspace(0, 6.2832, 90)[:-1]:
        for f in (0, math.pi): t = a * 9 + f; V.append((a, .66 + .10 * math.cos(t), .22 + .10 * math.sin(t)))
    for a, r, z in V: bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.155, location=(r * math.cos(a), r * math.sin(a), z)); o = bpy.context.object; o.data.materials.append(S); bpy.ops.object.shade_smooth()
    r = R(3); quads(1500, lambda q, i: ((a := q.uniform(0, 6.28)), (b := q.uniform(-.4, 3.5)), ((.66 + .27 * math.cos(b)) * math.cos(a), (.66 + .27 * math.cos(b)) * math.sin(a), .22 + .26 * math.sin(b)))[2], .026, leaves([0xf6e2ac, 0xe8c880]))
@prop(**YE)
def ye_menemen():
    M = mat("bakır", 0xc87a40, .22, metal=1); lathe([(0, 0), (.62, 0), (.78, .26), (.81, .27), (.80, .24), (.66, .06), (0, .06)], M, 60); [lathe([(.07 + .025 * math.cos(a), .025 * math.sin(a)) for a in np.linspace(0, 6.29, 9)], M, 24, (s * .9, 0, .26)) for s in (-1, 1)]
    lathe([(0, .2), (.55, .2), (.74, .19)], mat("domates", 0xd8401c, .35, noise=(0xf0902c, 3.2, .1), bump=.8, coat=.5), 60)
    quads(420, lambda q, i: ((a := q.uniform(0, 6.28)), (d := .68 * q.random() ** .5), (d * math.cos(a), d * math.sin(a), .23 + q.uniform(0, .03)))[2], .085, leaves([0xffd84a, 0xffe890, 0xfff4cc])); quads(110, lambda q, i: ((a := q.uniform(0, 6.28)), (d := .64 * q.random() ** .5), (d * math.cos(a), d * math.sin(a), .26 + q.uniform(0, .03)))[2], .075, leaves([0x3c8a2a, 0x6cb03a]))
@prop(**YE)
def ye_kofte():
    tabak(.86); K = mat("köfte", 0x6a3418, .6, noise=(0x3a1a0c, 5), bump=.7)
    for x, y, a in ((-.42, .22, .3), (-.08, .28, .2), (.26, .24, .1), (-.26, -.08, .3), (.10, -.06, .2)): bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=.2, location=(x, y, .2)); o = bpy.context.object; o.scale = (.8, 1.25, .62); o.rotation_euler = (0, 0, a); o.data.materials.append(K); bpy.ops.object.shade_smooth()
    [lathe([(0, 0), (.15, .01), (.15, .05), (0, .06)], mat("domates d", 0xd8281c, .25, coat=1), 24, (x, y, .13)) for x, y in ((.56, -.12), (.46, -.36))]; limb((-.62, -.30, .16), (-.18, -.46, .16), .055, .02, mat("biber", 0x3a8a2a, .3, coat=1)); quads(260, lambda q, i: (.1 + q.gauss(0, .12), -.42 + q.gauss(0, .06), .14 + abs(q.gauss(0, .04))), .05, leaves([0xf4e8f4, 0xc890b8, 0x5a9a3a]))
@prop(**YE)
def ye_ayran():
    M = mat("bakır", 0xd08a4a, .2, metal=1); lathe([(0, 0), (.36, .01), (.40, .1), (.43, .8), (.47, 1.0), (.45, 1.0), (.41, .86), (0, .84)], M, 48); [lathe([(r, z), (r + .012, z + .02), (r, z + .04)], M, 48) for r, z in ((.405, .2), (.425, .7))]
    lathe([(0, .93), (.43, .93)], mat("ayran", 0xffffff, .6), 48); r = R(5); [bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=r.uniform(.05, .11), location=(r.gauss(0, .17), r.gauss(0, .17), .95)) or bpy.context.object.data.materials.append(mat("köpük", 0xffffff, .7)) for _ in range(46)]
    quads(30, lambda q, i: (q.gauss(0, .1), q.gauss(0, .1), 1.05), .06, leaves([0x3c8a2a, 0x6cb03a])); lathe([(.045 + .02 * math.cos(a) + .12, .02 * math.sin(a)) for a in np.linspace(0, 6.29, 9)], M, 24, (.52, 0, .5), "y")
# ---- atılacak eşyalar: menü resmi (at_*) ve yolda duran halleri
def kaldir(z, k=1):
    def f():
        for o in bpy.context.scene.objects:
            if not o.parent: o.location = o.location * k; o.scale = o.scale * k; o.location.z += z
        world(0xfff0dc, 0xfff0dc, 0x8a7460, .9); sun((-.6, -.7, 1.2), 3.2, 0xffe8c4, .1)
    return f
def kure(x, y, z, r, m, s=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=r, location=(x, y, z)); o = bpy.context.object; o.scale = s; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def karpuz_tam(x, y, z, r, rot=(0, 0, 0)):
    o = kure(0, 0, 0, r, mat("karpuz k", 0x2f7a2c, .25, coat=.6), (1.18, 1, 1)); K = mat("karpuz ç", 0x103a16, .3, coat=.6); L = [o]
    for i in range(9):
        a = i * math.tau / 9; V = []; n = 26
        for j in range(n): t = -1.45 + 2.9 * j / (n - 1); w = .13 + .05 * math.sin(j * 2.3 + i); q = r * 1.012; [V.append((math.sin(t) * q * 1.18, math.cos(t) * q * math.cos(a + d), math.cos(t) * q * math.sin(a + d))) for d in (-w, w)]
        L.append(mesh("çizgi", V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n - 1)], K))
    e = empty(); e.location = (x, y, z); e.rotation_euler = rot
    for q in L: q.parent = e
@prop(**{**YE, 'env': kaldir(.22)})
def at_karpuz():
    karpuz_tam(-.22, .3, .52, .52, (.3, .2, .4)); R_ = mat("karpuz iç", 0xe8283a, .35, coat=.3); B = mat("kabuk", 0xeaf4d0, .5); Y = mat("kabuk dış", 0x2f7a2c, .3); C = mat("çekirdek", 0x1a0e0a, .4)
    for q, m, y0, y1 in ((.62, Y, -.12, .12), (.575, B, -.125, .125), (.53, R_, -.13, .13)): # üçgen dilim
        V = [(0, y0, 0), (0, y1, 0)] + [(q * math.sin(a), y, q * math.cos(a)) for a in np.linspace(-.62, .62, 14) for y in (y0, y1)]; F = [(0, 2 + 2 * i, 4 + 2 * i) for i in range(13)] + [(1, 5 + 2 * i, 3 + 2 * i) for i in range(13)] + [(2 + 2 * i, 3 + 2 * i, 5 + 2 * i, 4 + 2 * i) for i in range(13)] + [(0, 1, 3, 2), (0, 28, 29, 1)]; o = mesh("dilim", V, F, m, smooth=False); o.location = (.44, -.45, .12); o.rotation_euler = (-.35, .18, -.15)
    [kure(.44 + x, -.585 - z * .33, .12 + z, .022, C, (1, .5, 1.5)) for x, z in ((.03, .22), (-.06, .33), (.14, .36), (.04, .44), (.22, .45), (-.10, .47))]
@prop(**{**YE, 'env': kaldir(.5)})
def at_tesbih():
    A = mat("kehribar", 0xe88a14, .1, coat=1, emit=.25); K = mat("gümüş", 0xe0e2ea, .2, metal=1); T = mat("püskül", 0xc01c30, .7); n = 25
    for i in range(n): a = .35 + (math.tau - .7) * i / (n - 1) - 1.5708; kure(math.cos(a) * .66 * (1 + .06 * math.sin(3 * a)), .12 + math.sin(a) * .62, .13, .083, A if i % 8 else K)
    lathe([(0, 0), (.07, .02), (.05, .2), (.08, .24), (.04, .34), (0, .36)], K, 20, (0, -.86, .13), "y"); [limb((0, -.86, .13), (x, -1.12 - abs(x) * -.3, .10), .016, .016, T) for x in np.linspace(-.12, .12, 9)]
@prop(**{**YE, 'env': kaldir(.34)})
def at_zurna():
    W = mat("kayısı ağacı", 0x9a5420, .3, coat=.7, noise=(0x6a3410, 5)); K = mat("pirinç", 0xe8b848, .2, metal=1); C = mat("delik", 0x1a0c06, .8); e = empty()
    for o in (lathe([(.05, 0), (.075, .02), (.08, .9), (.10, 1.15), (.17, 1.4), (.33, 1.62), (.35, 1.64), (.30, 1.62), (.12, 1.3), (0, 1.25)], W, 48), lathe([(.02, -.24), (.022, 0)], K, 16), lathe([(.0, -.12), (.11, -.115), (.11, -.10), (0, -.09)], K, 28), lathe([(.03, -.34), (.02, -.22), (0, -.22)], mat("kamış", 0xf0dca0, .6), 12), lathe([(.342, 1.60), (.362, 1.635), (.35, 1.65)], K, 48), lathe([(.083, .84), (.092, .87), (.086, .9)], K, 30)): o.parent = e
    for i in range(7): o = kure(0, -.078, .16 + i * .10, .024, C, (1, .4, 1)); o.parent = e
    e.location = (-.74, .34, .28); e.rotation_euler = (0, 1.18, -.42); e.rotation_mode = "XYZ"
@prop(**{**YE, 'env': kaldir(.18)})
def at_kolonya():
    S = mat("kolonya", 0xe8d43c, .06, coat=1, emit=.3); G = mat("kapak", 0xd8a838, .2, metal=1); E = mat("etiket", 0xfffaf0, .5); Y = mat("limon", 0xffd820, .35, coat=.4); Q = mat("yeşil", 0x2f7a34, .5)
    lathe([(0, 0), (.34, .0), (.37, .04), (.37, .78), (.30, .94), (.13, 1.04), (.12, 1.12), (0, 1.12)], S, 48, (-.14, .1, .05)); lathe([(.375, .2), (.376, .22), (.376, .64), (.375, .66)], E, 48, (-.14, .1, .05)); lathe([(.15, 1.08), (.17, 1.10), (.17, 1.32), (.14, 1.36), (0, 1.36)], G, 32, (-.14, .1, .05)); text("KOLONYA", .125, (-.14, -.285, .50), (1.5708, 0, 0), Q, .004); text("80°", .13, (-.14, -.285, .34), (1.5708, 0, 0), mat("kırmızı y", 0xc82030, .5), .004)
    kure(.50, -.22, .22, .22, Y, (1.2, .95, .95)); lathe([(0, 0), (.21, 0), (.22, .02), (.21, .05), (0, .055)], Y, 36, (.30, -.62, .06)); lathe([(0, .056), (.18, .058)], mat("limon iç", 0xfff4a0, .4), 36, (.30, -.62, .06)); kure(.74, -.10, .34, .10, Q, (1.4, .7, .2))
@prop(**{**YE, 'env': kaldir(.46, .9)})
def at_nazar():
    e = empty(); L = [lathe([(0, 0), (.72, 0), (.78, .05), (.78, .12), (.70, .19), (0, .21)], mat("cam mavi", 0x1238b0, .05, coat=1, emit=.12), 60), lathe([(0, .20), (.46, .212), (.47, .19)], mat("cam beyaz", 0xffffff, .05, coat=1), 48), lathe([(0, .222), (.30, .226), (.31, .20)], mat("cam açık", 0x48b8f0, .05, coat=1, emit=.2), 48), lathe([(0, .235), (.14, .236), (.15, .21)], mat("cam siyah", 0x0c0c18, .05, coat=1), 32), lathe([(.07 + .025 * math.cos(a), .06 + .025 * math.sin(a)) for a in np.linspace(0, 6.29, 9)], mat("altın h", 0xe8b848, .2, metal=1), 24, (0, .86, 0))]
    for o in L: o.parent = e
    e.location = (0, .1, .22); e.rotation_euler = (.62, 0, 0)
@prop(w=1.3, h=1.3, ppm=88, env=kaldir(.06), pitch=.2, y=0)
def yol_bohca():
    K = mat("bohça", 0xd8203c, .7); S = mat("bohça sarı", 0xffd23c, .6); r = R(5); o = kure(0, 0, .38, .52, K, (1, 1, .78)); [kure(s * .16, 0, .86, .17, K, (1.25, .5, .75)).__setattr__("rotation_euler", (0, s * -.5, 0)) for s in (-1, 1)]; kure(0, -.02, .82, .10, S)
    for i in range(70): a = r.uniform(0, 6.28); t = r.uniform(-.6, 1.1); q = .527; x, y, z = q * math.cos(t) * math.cos(a), q * math.cos(t) * math.sin(a), .38 + q * .78 * math.sin(t); kure(x, y, z, r.choice((.028, .042)), S if i % 3 else mat("beyaz n", 0xffffff, .6))
@prop(w=1.1, h=1.0, ppm=88, env=kaldir(.5), pitch=.2, y=0)
def yol_karpuz(): karpuz_tam(0, 0, 0, .41, (.5, .2, .5))
@prop(w=3.6, h=1.0, ppm=64, env=kaldir(.5), pitch=.32, y=0)
def yol_tane():
    A = mat("kehribar", 0xf09a1c, .1, coat=1, emit=.5); r = R(8); [kure(r.uniform(-1.6, 1.6), r.uniform(-1.1, 1.1), -.02, r.uniform(.07, .10), A) for _ in range(85)]
if __name__ == "__main__":
    out, *names = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    if names and names[0].startswith("%"): a, b = map(int, names[0][1:].split("/")); names = [n for i, n in enumerate(P) if i % b == a]
    for n in names or P:
        if n == "takbos" or os.path.exists(f"{out}/{n}.png") and not names: continue
        try:
            reset(); w, h, ppm, env, pitch, base, xo, sh = P[n](); env(); W, H = round(w * ppm), round(h * ppm); setup(W, H, 24); d = 400; c = camera((xo, -d * math.cos(pitch), h / 2 + d * math.sin(pitch)), (xo, 0, h / 2), ortho=max(w, h)); render(f"{out}/{n}.png")
        except Exception as e: import traceback; print("HATA", n, e, traceback.format_exc()[-400:])
