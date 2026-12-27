# Arabalar: 80'lerin hatları, bugünün detayı. python cars.py <mod> <çıktı> [ad...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
def M():
    return dict(blk=mat("siyah", 0x101014, .45), sat=mat("yarı parlak", 0x18181e, .25, coat=.3), rub=mat("lastik", 0x17171a, .8), gls=mat("cam", 0x0a1016, .04, spec=1, coat=1), rim=mat("jant", 0xb8bac4, .25, metal=1), dkr=mat("koyu jant", 0x33343c, .3, metal=1), gold=mat("altın jant", 0xc89a48, .28, metal=1), chr=mat("krom", 0xd8dae0, .12, metal=1),
        led=mat("stop", 0xff1020, .3, emit=2.2), ledd=mat("stop cam", 0x7a0a14, .15, coat=1), amb=mat("sinyal", 0xff8a10, .3, emit=.9), wht=mat("far", 0xfff6e0, .3, emit=2.5), plt=mat("plaka", 0xf4f4f0, .5), pb=mat("plaka mavi", 0x1c4ab0, .5), ink=mat("yazı", 0x101014, .6), disc=mat("disk", 0x8a8a90, .35, metal=1), cal=mat("kaliper", 0xd8202c, .4))
def shell(st, prof, arches, matf, mats, root, ny=560, nk=190, flare=.05, R=.40, lip=None):
    """st: [y, sütunlar...]; prof(sütunlar) -> yarım kesit kontrol noktaları"""
    st = np.array(st, float); ys = np.linspace(st[0, 0], st[-1, 0], ny); C = np.stack([pchip(st[:, 0], st[:, k], ys) for k in range(1, st.shape[1])], 1); V = []; ctr = []
    for i, y in enumerate(ys):
        P = np.array(prof(C[i]), float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T) + 1e-6)]; d /= d[-1]; u = np.linspace(0, 1, nk); x = pchip(d, P[:, 0], u); z = pchip(d, P[:, 1], u); yo = np.zeros(nk)
        for a in arches: # çamurluk kabarması
            r = np.hypot(y - a[0], z - a[1]); g = np.exp(-(((r - R) / .13) ** 2)) * (x > .6) * flare * np.clip((z - .05) / .2, 0, 1); x = x + g; q = (np.abs(r - R) < .02) & (x > .5); k = np.where(q, R / np.maximum(r, 1e-6), 1); yo += (y - a[0]) * (k - 1); z = a[1] + (z - a[1]) * k
        V += [(xx, y + q, zz) for xx, zz, q in zip(x, z, yo)]
    n = len(V); V += [(-x, y, z) for x, y, z in V]; F = []; I = []
    for s in (0, 1):
        for i in range(ny - 1):
            for k in range(nk - 1):
                a, b, c, d = [q + s * n for q in (i * nk + k, i * nk + k + 1, (i + 1) * nk + k + 1, (i + 1) * nk + k)]; p = [(V[a][q] + V[c][q]) / 2 for q in range(3)]
                if abs(p[0]) > .52 and any(math.hypot(p[1] - A[0], p[2] - A[1]) < R - .004 for A in arches): continue
                m = matf(abs(p[0]), p[1], p[2], k / (nk - 1)); 
                if m is None: continue
                F.append((a, d, c, b) if s == 0 else (a, b, c, d)); I.append(m)
    for i in (0, ny - 1): # uçlar
        a = [i * nk + k for k in range(nk)] + [n + i * nk + k for k in range(nk - 1, -1, -1)]; F.append(a if i == 0 else a[::-1]); I.append(matf(0, ys[i], .6, .5) or 0)
    o = mesh("govde", V, F, mats, I, True, root); e = o.modifiers.new("es", "EDGE_SPLIT"); e.split_angle = .75; return o
def body_prof(c): zb, wl, zm, wm, zs, ws, zd = c; return [(0, zb), (wl * .55, zb), (wl - .03, zb), (wl, zb + .05), (wm, zm), (wm - .004, zm + .03), (ws + .012, zs - .05), (ws, zs), (ws - .035, zs + (zd - zs) * .35), (ws * .6, zs + (zd - zs) * .85), (0, zd)]
def house_prof(c): bw, bz, rw, rz = c; return [(bw, bz - .06), (bw, bz), (rw + (bw - rw) * .12, rz - (rz - bz) * .1 - .012), (rw - .03, rz - .008), (rw * .5, rz + .012), (0, rz + .016)]
def wheel(x, y, r, w, G, root, style, front=False):
    e = empty(); e.parent = root; e.location = (x, y, r); s = 1 if x > 0 else -1
    if front: e.rotation_euler = (0, 0, 0)
    q = lambda pr: [(a, b * s) for a, b in pr]
    lathe(q([(r * .68, -w), (r * .93, -w), (r, -w + .03), (r, -.03), (r * .94, 0), (r * .70, -.005), (r * .68, -.03)]), G["rub"], 40, axis="x", parent=e)
    rm = G[style[1]]; lathe(q([(r * .69, -.012), (r * .66, -.006), (r * .63, -.05), (r * .6, -.14), (0, -.15)]), [G["rim"], G["blk"]], 40, axis="x", parent=e, idx=lambda i, k: 0 if k < 2 else 1)
    lathe(q([(r * .5, -.12), (r * .5, -.10), (0, -.10)]), G["disc"], 32, axis="x", parent=e); box(*(sorted((s * -.13, s * -.07))), r * .28, r * .5, -r * .2, r * .2, G["cal"], .01, parent=e)
    kind, n = style[0], style[2]
    for i in range(n):
        a = math.tau * i / n; h = empty(); h.parent = e; h.rotation_euler = (a, 0, 0); x0, x1 = sorted((s * -.055, s * -.018))
        if kind == "spoke": box(x0, x1, -r * .075, r * .075, r * .1, r * .66, rm, .012, parent=h, taper=.75)
        elif kind == "fan": box(x0, x1, -r * .13, r * .10, r * .16, r * .64, rm, .008, parent=h, rot=(0, .16 * s, .28))
        elif kind == "mesh": box(x0, x1, -r * .03, r * .03, r * .12, r * .66, rm, .006, parent=h, rot=(.42, 0, 0)); box(x0, x1, -r * .03, r * .03, r * .12, r * .66, rm, .006, parent=h, rot=(-.42, 0, 0))
        elif kind == "block": box(x0, x1, -r * .16, r * .16, r * .34, r * .63, rm, .01, parent=h)
    lathe(q([(r * .15, -.05), (r * .13, -.004), (0, 0)]), rm if kind != "block" else G["blk"], 20, axis="x", parent=e)
    lathe([(r + .03, -w * s * 1.3), (r + .04, 0)], G["blk"], 28, loc=(x - s * .06, y, r), axis="x", parent=root)
def plate(y, z, G, root, s, front=False):
    t = 1 if front else -1; box(-.26, .26, y - .008, y + .008, z - .057, z + .057, G["plt"], .006, parent=root); box(-.26 if not front else .22, -.22 if not front else .26, y + t * .004, y + t * .011, z - .055, z + .055, G["pb"], 0, parent=root); text(s, .105, (.015 * -t, y + t * .012, z - .004), (math.pi / 2, 0, math.pi if front else 0), G["ink"], .001, root)
def both(f):
    for s in (-1, 1): f(s)
def sb(s, x0, x1, *a, **k): return box(*sorted((s * x0, s * x1)), *a, **k)

def atmaca(col, G):
    r = empty(); P = mat("boya", col, .28, metal=.25, coat=1); A = [(-1.32, .33), (1.36, .32)]
    st = [[-2.14, .34, .84, .52, .91, .80, .89, .83], [-2.06, .26, .89, .5, .965, .845, .925, .875], [-1.3, .16, .93, .47, 1.0, .87, .95, .91], [-.45, .14, .92, .43, .965, .79, .915, .83], [.5, .14, .92, .41, .955, .70, .89, .74], [1.36, .14, .93, .39, .975, .645, .88, .685], [1.85, .16, .90, .34, .93, .50, .85, .55], [2.14, .19, .80, .29, .84, .38, .78, .42], [2.24, .23, .66, .29, .70, .335, .66, .35]]
    def f(x, y, z, u):
        if y < -2.1 and z > .5 and z < .8: return 1
        if z < .235 + (.02 if y > 1.5 else 0) or u < .3 and z < .26: return 1
        if x > .7 and (abs(y - .78) < .008 or abs(y + .52 + (z - .5) * .25) < .008) and z > .27: return 1
        if x > .84 and .435 < z < .452 and -.98 < y < 1.0: return 1
        if x < .8 and abs(y - 1.18) < .007 and z > .55 or x < .84 and abs(y + 2.0) < .007 and z > .8: return 1
        if x > .8 and -.93 < y + (z - .55) * .5 < -.60 and .47 < z < .72: return 1
        return 0
    shell(st, body_prof, A, f, [P, G["sat"]], r, flare=.045)
    h = [[-1.72, .76, .88, .70, .905], [-1.05, .81, .86, .64, 1.04], [-.42, .84, .81, .595, 1.135], [.1, .835, .77, .585, 1.13], [.72, .80, .715, .61, .955], [1.36, .72, .655, .66, .675]]
    def g(x, y, z, u):
        if y > -.42 and y < .1 and u > .60: return 0
        if .50 < u < .60: return 0 if y > -1.0 else 1
        if u <= .5: return 1 if abs(y + .50) > .05 and y > -1.0 else 0
        return 1 if y > -.42 else 2
    shell(h, house_prof, [], g, [P, G["gls"], G["sat"]], r, ny=240, nk=70)
    for i in range(6): t = i / 5; box(-.60 - .03 * (1 - t), .60 + .03 * (1 - t), -1.64 + t * .98, -1.50 + t * .98, .945 + t * .145, .965 + t * .145, P if i % 1 else G["sat"], .008, rot=(-.10, 0, 0), parent=r)
    # arka: gömme siyah panel, boydan boya LED, piksel stoplar
    box(-.84, .84, -2.17, -2.1, .545, .775, G["sat"], .03, parent=r); box(-.80, .80, -2.178, -2.16, .738, .752, G["led"], .003, parent=r)
    both(lambda s: [sb(s, .36 + i * .088, .36 + i * .088 + .074, -2.182, -2.15, .585 + j * .066, .585 + j * .066 + .054, G["amb"] if (i == 4 and j == 0) else G["led"] if j == 1 or i > 2 else G["ledd"], .006, parent=r) for i in range(5) for j in range(2)])
    text("ATMACA", .085, (0, -2.18, .70), (math.pi / 2, 0, 0), G["chr"], .003, r); plate(-2.185, .605, G, r, "08 AT 990")
    box(-.86, .86, -2.17, -2.0, .37, .52, P, .04, parent=r); box(-.62, .62, -2.16, -1.9, .17, .36, G["blk"], .02, parent=r)
    for x in (-.5, -.3, .3, .5): box(x - .012, x + .012, -2.24, -1.9, .15, .34, G["sat"], .004, parent=r)
    for x in (-.15, -.05, .05, .15): lathe([(.030, .1), (.043, .1), (.043, 0), (.036, 0), (.034, .09)], G["chr"], 20, (x, -2.24, .28), "y", r); lathe([(.034, .03), (0, .03)], G["blk"], 16, (x, -2.24, .28), "y", r)
    box(-.98, .98, -2.2, -1.86, 1.085, 1.115, P, .014, rot=(.06, 0, 0), parent=r); both(lambda s: [sb(s, .955, .985, -2.22, -1.86, .97, 1.13, P, .012, parent=r), sb(s, .55, .585, -2.05, -1.88, .85, 1.1, G["sat"], .012, parent=r)])
    both(lambda s: [sb(s, .30, .74, 1.62, 1.97, .50, .512, G["sat"], .004, rot=(-.32, 0, 0), parent=r), sb(s, .34, .70, 2.19, 2.235, .305, .325, G["wht"], .004, parent=r), sb(s, .86, 1.02, .44, .62, .80, .90, P, .035, parent=r), sb(s, .82, .9, .5, .56, .74, .83, G["blk"], .01, parent=r), sb(s, .90, 1.0, -.85, 1.0, .12, .17, G["sat"], .015, parent=r), sb(s, .935, .962, .0, .16, .60, .625, G["blk"], .006, parent=r)])
    box(-.78, .78, 2.0, 2.3, .15, .175, G["sat"], .008, parent=r); box(-.34, .34, 2.21, 2.25, .26, .32, G["blk"], .008, parent=r); plate(2.262, .29, G, r, "08 AT 990", True)
    both(lambda s: [wheel(s * 1.0, -1.32, .335, .36, G, r, ("fan", "gold", 14)), wheel(s * .975, 1.36, .315, .27, G, r, ("fan", "gold", 14), True)]); return r

def boga(col, G):
    r = empty(); P = mat("boya", col, .25, metal=.1, coat=1); S = mat("şerit", 0x15151a, .3, coat=1); A = [(-1.42, .36), (1.46, .36)]
    st = [[-2.36, .40, .84, .6, .91, .92, .89, .95], [-2.28, .30, .90, .58, .965, .97, .93, 1.0], [-1.42, .2, .94, .56, 1.0, .985, .945, 1.02], [-.6, .17, .93, .56, .965, .93, .93, .965], [.6, .17, .92, .56, .955, .905, .915, .95], [1.46, .18, .94, .56, .985, .89, .925, .945], [2.1, .22, .91, .56, .945, .83, .90, .90], [2.3, .28, .87, .55, .91, .77, .87, .84]]
    def f(x, y, z, u):
        if z < .27: return 1
        if x > .7 and (abs(y - .82) < .008 or abs(y + .55) < .008) and z > .3: return 1
        if x < .82 and (abs(y - 1.05) < .008 and z > .8 or abs(y + 1.92) < .008 and z > .9): return 1
        if .13 < x < .38 and z > .8 and (y > .9 or y < -1.6): return 2
        if x > .87 and .30 < z < .37 and -.95 < y < 1.0: return 2
        return 0
    shell(st, body_prof, A, f, [P, G["sat"], S], r, flare=.055, R=.425)
    h = [[-1.95, .80, .985, .74, 1.01], [-1.3, .85, .97, .67, 1.23], [-.75, .87, .95, .645, 1.355], [.05, .865, .93, .64, 1.365], [.55, .845, .925, .67, 1.2], [1.12, .79, .92, .735, .945]]
    def g(x, y, z, u):
        if .13 < x < .38 and -.75 < y < .05 and u > .6: return 3
        if -.75 < y < .05 and u > .57: return 0
        if .47 < u <= .57: return 0
        if u <= .47: return 1 if (abs(y + .58) > .045 and y > -1.12) else 2 if -1.7 < y < -1.12 and (y * 9 % 1) < .55 and u > .1 else 0
        return 1 if y < -.8 and y > -1.8 or y > .08 else 0
    shell(h, house_prof, [], g, [P, G["gls"], G["sat"], S], r, ny=240, nk=70)
    box(-.86, .86, -2.40, -2.3, .66, .87, G["sat"], .03, parent=r); both(lambda s: [[sb(s, .28 + i * .19, .28 + i * .19 + .165, -2.415, -2.36, .69, .845, G["ledd"], .012, parent=r), sb(s, .30 + i * .19, .30 + i * .19 + .125, -2.422, -2.40, .71, .725, G["led"], .003, parent=r), sb(s, .30 + i * .19, .30 + i * .19 + .125, -2.422, -2.40, .81, .825, G["led"], .003, parent=r), sb(s, .30 + i * .19, .315 + i * .19, -2.422, -2.40, .71, .825, G["led"], .003, parent=r), sb(s, .41 + i * .19, .425 + i * .19, -2.422, -2.40, .71, .825, G["led"], .003, parent=r)] for i in range(3)])
    lathe([(.075, 0), (.075, -.02), (.055, -.025), (0, -.02)], [G["chr"]], 28, (0, -2.40, .765), "y", r); text("B", .10, (0, -2.43, .765), (math.pi / 2, 0, 0), G["cal"], .003, r)
    box(-.92, .92, -2.45, -2.28, .45, .60, P, .045, parent=r); box(-.88, .88, -2.38, -2.0, .24, .45, G["blk"], .02, parent=r); plate(-2.458, .525, G, r, "08 BG 077")
    both(lambda s: [[lathe([(.04, .14), (.055, .14), (.055, 0), (.047, 0), (.045, .12)], G["chr"], 22, (s * (.58 + d), -2.44, .33), "y", r), lathe([(.045, .04), (0, .04)], G["blk"], 16, (s * (.58 + d), -2.44, .33), "y", r)] for d in (0, .125)])
    box(-.90, .90, -2.42, -2.12, 1.02, 1.055, P, .016, rot=(.16, 0, 0), parent=r)
    box(-.30, .30, 1.0, 1.62, .94, 1.0, S, .03, rot=(-.02, 0, 0), parent=r); box(-.24, .24, .96, 1.02, .955, .995, G["blk"], .006, parent=r)
    box(-.84, .84, 2.30, 2.35, .58, .77, G["blk"], .02, parent=r); both(lambda s: [[lathe([(.082, 0), (.082, .03), (.068, .035)], G["chr"], 28, (s * x, 2.335, .675), "y", r), lathe([(.07, .02), (0, .03)], G["wht"], 24, (s * x, 2.335, .675), "y", r)] for x in (.70, .50)])
    for i in range(5): box(-.40, .40, 2.345, 2.362, .60 + i * .034, .608 + i * .034, G["chr"], .002, parent=r)
    box(-.92, .92, 2.26, 2.42, .36, .54, P, .045, parent=r); box(-.60, .60, 2.40, 2.43, .39, .46, G["blk"], .01, parent=r); plate(2.44, .45, G, r, "08 BG 077", True); box(-.88, .88, 2.1, 2.42, .2, .23, G["sat"], .01, parent=r)
    both(lambda s: [sb(s, .90, 1.05, .60, .76, .97, 1.07, P, .03, parent=r), sb(s, .955, .975, -.42, -.24, .80, .825, G["chr"], .006, parent=r), sb(s, .90, .99, -.95, 1.0, .17, .215, G["sat"], .015, parent=r)])
    both(lambda s: [wheel(s * 1.0, -1.42, .36, .34, G, r, ("spoke", "dkr", 5)), wheel(s * .985, 1.46, .355, .29, G, r, ("spoke", "dkr", 5), True)]); return r

def horon(col, G, taksi=False):
    r = empty(); P = mat("boya", col, .3, metal=0, coat=1); A = [(-1.16, .33), (1.22, .33)]; St = mat("ralli kırmızı", 0xd8202c, .35, coat=1); St2 = mat("ralli lacivert", 0x1c3c8c, .35, coat=1)
    st = [[-1.90, .38, .78, .56, .85, .90, .82, .93], [-1.84, .27, .84, .54, .895, .94, .86, .97], [-1.16, .18, .87, .52, .92, .95, .875, .985], [-.3, .16, .86, .52, .89, .90, .855, .94], [.6, .16, .86, .52, .885, .87, .84, .92], [1.22, .17, .87, .52, .905, .82, .84, .875], [1.78, .22, .83, .5, .865, .72, .81, .79], [1.9, .28, .77, .48, .81, .66, .76, .73]]
    def f(x, y, z, u):
        if z < .26: return 1
        if x > .7 and (abs(y - .72) < .008 or abs(y + .58) < .008) and z > .28: return 1
        if x < .8 and abs(y - .92) < .008 and z > .7: return 1
        if x > .8 and .60 < z < .635 : return 2
        if x > .8 and .65 < z < .685 : return 3
        return 0
    shell(st, body_prof, A, f, [P, G["sat"], St, St2], r, flare=.085, R=.40)
    h = [[-1.88, .80, .955, .74, 1.0], [-1.68, .82, .95, .67, 1.30], [-1.45, .83, .94, .655, 1.375], [-.2, .835, .91, .645, 1.41], [.28, .825, .90, .655, 1.35], [.95, .77, .89, .72, .92]]
    def g(x, y, z, u):
        if u > .57 and -1.48 < y < .16: return 0
        if .47 < u <= .57: return 0
        if u <= .47: return 0 if abs(y + .60) < .04 or y < -1.5 else 1
        return 1
    shell(h, house_prof, [], g, [P, G["gls"]], r, ny=240, nk=70)
    box(-.68, .68, -1.86, -1.44, 1.385, 1.42, P, .015, rot=(.12, 0, 0), parent=r); both(lambda s: sb(s, .645, .69, -1.82, -1.6, 1.24, 1.40, P, .012, parent=r)); box(-.18, .18, -1.88, -1.86, 1.375, 1.39, G["led"], .003, parent=r)
    box(-.012, .012, -1.915, -1.9, 1.04, 1.25, G["blk"], .004, parent=r, rot=(-.4, .9, 0))
    box(-.80, .80, -1.925, -1.86, .67, .86, G["sat"], .02, parent=r); both(lambda s: [sb(s, .50, .80, -1.94, -1.88, .685, .845, G["ledd"], .015, parent=r), sb(s, .52, .785, -1.947, -1.92, .815, .83, G["led"], .003, parent=r), sb(s, .52, .785, -1.947, -1.92, .70, .715, G["led"], .003, parent=r), sb(s, .52, .535, -1.947, -1.92, .70, .83, G["led"], .003, parent=r), sb(s, .60, .72, -1.945, -1.92, .745, .785, G["amb"], .004, parent=r)])
    text("HORON", .10, (0, -1.93, .81), (math.pi / 2, 0, 0), G["chr"], .003, r); plate(-1.94, .715, G, r, "08 HR 053" if not taksi else "34 T 1453")
    box(-.86, .86, -1.99, -1.82, .40, .62, P, .05, parent=r); box(-.60, .60, -1.97, -1.7, .2, .40, G["blk"], .02, parent=r); both(lambda s: [lathe([(.045, .12), (.062, .12), (.062, 0), (.054, 0), (.05, .1)], G["chr"], 22, (s * .16, -2.0, .32), "y", r), lathe([(.05, .03), (0, .03)], G["blk"], 16, (s * .16, -2.0, .32), "y", r), sb(s, .60, .78, -2.0, -1.97, .45, .50, G["ledd"], .008, parent=r)])
    box(-.77, .77, 1.88, 1.935, .50, .69, G["blk"], .02, parent=r); both(lambda s: [lathe([(.088, 0), (.088, .03), (.076, .036)], G["chr"], 28, (s * .62, 1.92, .60), "y", r), lathe([(.077, .02), (0, .03)], G["wht"], 24, (s * .62, 1.92, .60), "y", r), sb(s, .28, .46, 1.95, 1.99, .34, .42, G["wht"], .03, parent=r)])
    box(-.52, .52, 1.93, 1.945, .592, .604, St, .003, parent=r); box(-.82, .82, 1.82, 1.99, .30, .47, P, .05, parent=r); plate(2.0, .40, G, r, "08 HR 053", True); box(-.78, .78, 1.7, 2.0, .18, .21, G["sat"], .01, parent=r)
    for i in range(4): box(-.42, .42, 1.16 + i * .07, 1.19 + i * .07, .878 - i * .009, .892 - i * .009, G["blk"], .004, parent=r)
    both(lambda s: [sb(s, .82, .97, .52, .66, .94, 1.04, P, .03, parent=r), sb(s, .885, .905, -.46, -.30, .78, .805, G["blk"], .006, parent=r), sb(s, .84, .93, -.72, .8, .15, .20, G["sat"], .015, parent=r)])
    if not taksi:
        for i in range(4): x = -.33 + i * .22; lathe([(.07, 0), (.09, .06), (.082, .066)], G["sat"], 24, (x, 1.93, .76 if 0 else .80), "y", r); lathe([(.08, .05), (0, .06)], G["wht"], 24, (x, 1.93, .80), "y", r)
        lathe([(.20, 0), (.20, .004), (0, .005)], G["plt"], 32, (0, -.75, 1.418), "z", r); text("53", .26, (0, -.75, 1.425), (0, 0, 0), G["ink"], .001, r); both(lambda s: [lathe([(.16, 0), (.16, .003), (0, .004)], G["plt"], 32, (s * .888, .08, .72), "x", r), text("53", .19, (s * .896, .08, .72), (math.pi / 2, 0, s * math.pi / 2), G["ink"], .001, r)])
    both(lambda s: [wheel(s * .945, -1.16, .325, .29, G, r, ("mesh", "rim" if not taksi else "dkr", 8)), wheel(s * .935, 1.22, .325, .27, G, r, ("mesh", "rim" if not taksi else "dkr", 8), True)]); return r

def lodos(col, G):  # bugünün uzun burunlu GT'si
    r = empty(); P = mat("boya", col, .22, metal=.65, coat=1); A = [(-1.42, .37), (1.48, .36)]
    st = [[-2.32, .46, .74, .62, .82, .90, .74, .94], [-2.2, .33, .86, .60, .94, .955, .84, 1.0], [-1.42, .18, .94, .54, 1.02, .93, .89, 1.0], [-.5, .15, .92, .48, .955, .85, .88, .90], [.6, .15, .92, .48, .955, .80, .88, .86], [1.48, .16, .94, .5, 1.0, .78, .87, .85], [2.05, .19, .89, .44, .94, .64, .78, .70], [2.36, .25, .72, .40, .78, .52, .64, .55]]
    def f(x, y, z, u):
        if z < .25 or y < -2.0 and z < .42: return 1
        if x > .7 and (abs(y - .86) < .008 or abs(y + .52 + (z - .5) * .2) < .008) and z > .3: return 1
        if x < .8 and abs(y - (1.9 - x * .25)) < .007 and z > .6: return 1
        if x > .9 and abs(y - 1.0 + (z - .5) * .3) < .05 and .42 < z < .68: return 1
        return 0
    shell(st, body_prof, A, f, [P, G["sat"]], r, flare=.05, R=.43)
    h = [[-2.18, .62, .99, .56, 1.005], [-1.5, .72, .97, .56, 1.13], [-.75, .80, .92, .575, 1.245], [-.1, .815, .87, .58, 1.265], [.45, .80, .84, .60, 1.17], [1.2, .72, .83, .67, .85]]
    def g(x, y, z, u):
        if .46 < u <= .56: return 0
        if u <= .46: return 1 if y > -1.35 else 0
        return 1 if (y > -2.0) else 0
    shell(h, house_prof, [], g, [P, G["gls"]], r, ny=240, nk=70)
    box(-.775, .775, -2.335, -2.25, .705, .865, G["sat"], .03, parent=r); box(-.75, .75, -2.345, -2.3, .835, .848, G["led"], .003, parent=r); both(lambda s: [sb(s, .43 + i * .05, .46 + i * .05, -2.345, -2.3, .73, .82, G["led"] if i % 2 == 0 else G["ledd"], .004, rot=(0, .35 * s, 0), parent=r) for i in range(6)]); text("L O D O S", .075, (0, -2.342, .775), (math.pi / 2, 0, 0), G["chr"], .003, r)
    box(-.36, .36, -2.35, -2.2, .52, .67, G["sat"], .02, parent=r); plate(-2.36, .595, G, r, "06 LD 2027"); box(-.84, .84, -2.32, -1.9, .22, .42, G["blk"], .03, parent=r); both(lambda s: [[sb(s, .16 + i * .16, .18 + i * .16, -2.42, -1.9, .18, .36, G["sat"], .004, parent=r) for i in range(3)], lathe([(.05, .14), (.07, .14), (.07, 0), (.06, 0), (.055, .12)], G["dkr"], 24, (s * .62, -2.38, .37), "y", r), lathe([(.055, .04), (0, .04)], G["blk"], 16, (s * .62, -2.38, .37), "y", r)])
    box(-.72, .72, -2.36, -2.1, 1.0, 1.025, P, .012, rot=(.22, 0, 0), parent=r)
    both(lambda s: [sb(s, .40, .80, 2.18, 2.30, .50, .52, G["wht"], .004, rot=(0, 0, s * -.35), parent=r), sb(s, .46, .80, 2.14, 2.26, .465, .48, G["wht"], .003, rot=(0, 0, s * -.35), parent=r), sb(s, .90, 1.06, .52, .66, .88, .95, P, .03, parent=r), sb(s, .90, 1.0, -.95, 1.02, .13, .18, G["sat"], .015, parent=r)]); box(-.6, .6, 2.34, 2.39, .26, .42, G["blk"], .02, parent=r); plate(2.40, .34, G, r, "06 LD 2027", True); box(-.8, .8, 2.1, 2.42, .16, .185, G["sat"], .008, parent=r)
    both(lambda s: [wheel(s * 1.02, -1.42, .37, .34, G, r, ("spoke", "dkr", 10)), wheel(s * 1.0, 1.48, .36, .29, G, r, ("spoke", "dkr", 10), True)]); return r

def taksi(col, G):
    r = empty(); P = mat("boya", col, .35, coat=1); A = [(-1.36, .33), (1.40, .33)]
    st = [[-2.28, .42, .80, .6, .87, .93, .84, .97], [-2.2, .30, .85, .58, .90, .97, .87, 1.01], [-1.36, .2, .87, .55, .905, .97, .875, 1.02], [0, .18, .87, .55, .90, .92, .87, .96], [1.0, .18, .87, .55, .90, .89, .86, .94], [1.40, .19, .87, .55, .90, .87, .85, .92], [2.05, .24, .85, .54, .885, .78, .82, .85], [2.2, .30, .79, .52, .83, .72, .77, .78]]
    def f(x, y, z, u):
        if z < .27: return 1
        if x > .7 and any(abs(y - q) < .008 for q in (.86, -.12, -1.0)) and z > .3: return 1
        if x > .8 and .70 < z < .76 and -1.9 < y < 1.9: return 1 if (int(y * 14 + 60) + int((z - .70) / .03)) % 2 else 0
        if x < .8 and (abs(y - 1.02) < .008 and z > .8 or abs(y + 1.72) < .008 and z > .9): return 1
        return 0
    shell(st, body_prof, A, f, [P, G["sat"]], r, flare=.02, R=.39)
    h = [[-1.62, .79, .99, .73, 1.02], [-1.1, .83, .97, .635, 1.40], [-.6, .84, .95, .63, 1.45], [.15, .835, .93, .63, 1.45], [.5, .82, .925, .65, 1.36], [1.1, .76, .91, .72, .935]]
    def g(x, y, z, u):
        if u > .57 and -1.06 < y < .30: return 0
        if .48 < u <= .57 or u <= .48 and (abs(y + .14) < .04 or y < -1.3 or abs(y + .98) < .025): return 0
        return 1
    shell(h, house_prof, [], g, [P, G["gls"]], r, ny=240, nk=70)
    box(-.17, .17, -.35, -.2, 1.47, 1.60, G["amb"], .02, parent=r); text("TAKSİ", .10, (0, -.36, 1.535), (math.pi / 2, 0, 0), G["ink"], .003, r)
    both(lambda s: [sb(s, .52, .87, -2.325, -2.22, .70, .92, G["ledd"], .02, parent=r), sb(s, .54, .85, -2.332, -2.30, .82, .87, G["led"], .005, parent=r), sb(s, .54, .70, -2.332, -2.30, .73, .78, G["amb"], .005, parent=r), sb(s, .82, .97, .62, .74, .98, 1.08, G["blk"], .03, parent=r), sb(s, .46, .80, 2.16, 2.235, .60, .74, G["wht"], .02, parent=r)]); plate(-2.31, .80, G, r, "34 TKS 53"); box(-.88, .88, -2.39, -2.18, .42, .62, P, .05, parent=r); box(-.80, .80, -2.36, -2.0, .24, .42, G["blk"], .02, parent=r); box(-.86, .86, 2.1, 2.32, .30, .52, P, .05, parent=r); box(-.44, .44, 2.2, 2.235, .60, .74, G["blk"], .01, parent=r); plate(2.33, .42, G, r, "34 TKS 53", True)
    both(lambda s: [wheel(s * .90, -1.36, .32, .24, G, r, ("mesh", "rim", 7)), wheel(s * .90, 1.40, .32, .24, G, r, ("mesh", "rim", 7), True)]); return r

def dolmus(col, G):
    r = empty(); P = mat("boya", col, .35, coat=1); W = mat("krem", 0xf2ead6, .4, coat=.6); A = [(-1.6, .37), (1.85, .37)]
    st = [[-2.75, .45, .92, .7, .97, 1.15, .965, 1.17], [-2.68, .34, .96, .68, 1.0, 1.18, .985, 1.2], [1.9, .3, .96, .68, 1.0, 1.18, .985, 1.2], [2.35, .32, .94, .66, .98, 1.08, .93, 1.14], [2.7, .36, .84, .62, .88, .90, .82, .96]]
    f = lambda x, y, z, u: 1 if z < .40 else 2 if x > .8 and (abs(z - .92) < .035) else 1 if x > .8 and (abs(y - 1.25) < .009 or abs(y - .2) < .009) else 0
    shell(st, body_prof, A, f, [P, G["sat"], W], r, flare=.01, R=.44)
    h = [[-2.72, .97, 1.18, .88, 2.05], [-2.6, .975, 1.18, .87, 2.18], [1.2, .975, 1.18, .87, 2.18], [1.75, .97, 1.17, .85, 2.05], [2.5, .88, 1.0, .82, 1.04]]
    def g(x, y, z, u):
        if y < -2.66: return 1 if x < .78 and 1.3 < z < 1.92 else 0
        if u <= .42: return 0 if min(abs(y - q) for q in (-2.6, -1.75, -.8, .2, 1.25)) < .05 or z < 1.27 or z > 1.86 else 1
        return 1 if y > 1.3 and u > .5 else 2
    shell(h, house_prof, [], g, [P, G["gls"], W], r, ny=240, nk=90)
    box(-.80, .80, -2.79, -2.70, 1.30, 1.90, G["gls"], .05, parent=r); box(-.45, .45, -2.80, -2.74, 1.94, 2.06, G["ink"], .01, parent=r); text("ARDANUÇ", .11, (0, -2.81, 2.0), (math.pi / 2, 0, 0), G["amb"], .003, r); both(lambda s: [sb(s, .80, .96, -2.80, -2.7, .72, 1.12, G["ledd"], .02, parent=r), sb(s, .82, .94, -2.81, -2.77, .96, 1.08, G["led"], .008, parent=r), sb(s, .82, .94, -2.81, -2.77, .84, .93, G["amb"], .008, parent=r), sb(s, .58, .84, 2.62, 2.72, .68, .86, G["wht"], .03, parent=r), sb(s, .96, 1.18, 1.8, 1.92, 1.25, 1.6, G["blk"], .03, parent=r)]); plate(-2.79, .80, G, r, "08 M 0053"); box(-1.0, 1.0, -2.88, -2.66, .42, .60, G["chr"], .04, parent=r); box(-.95, .95, 2.6, 2.82, .36, .56, G["chr"], .04, parent=r); box(-.5, .5, 2.66, 2.73, .66, .88, G["blk"], .02, parent=r); box(-.012, .012, -2.80, -2.72, .90, 1.28, G["blk"], 0, parent=r); box(-.7, .7, -2.2, .8, 2.19, 2.25, W, .03, parent=r)
    both(lambda s: [wheel(s * .99, -1.6, .36, .26, G, r, ("block", "rim", 6)), wheel(s * .99, 1.85, .36, .26, G, r, ("block", "rim", 6), True)]); return r

def kamyon(col, G):
    r = empty(); P = mat("boya", col, .35, coat=1); Y = mat("sarı", 0xffc81e, .4, coat=.6); B = mat("mavi", 0x1f56c8, .4, coat=.6); K = mat("ahşap", 0x8a3420, .6); T = mat("çay", 0x3f8f2e, .8); T2 = mat("çay açık", 0x8cc83a, .8)
    box(-1.1, 1.1, -3.3, 1.25, .92, 1.0, G["blk"], .02, parent=r); box(-1.12, -1.06, -3.3, 1.25, 1.0, 1.95, P, .015, parent=r); box(1.06, 1.12, -3.3, 1.25, 1.0, 1.95, P, .015, parent=r); box(-1.12, 1.12, -3.34, -3.28, 1.0, 1.95, P, .015, parent=r); box(-1.12, 1.12, 1.2, 1.27, 1.0, 2.3, P, .015, parent=r)
    for s in (-1, 1):
        x = s * .55; box(x - .5, x + .5, -3.375, -3.335, 1.06, 1.89, Y, .015, parent=r); box(x - .44, x + .44, -3.39, -3.36, 1.12, 1.83, B, .015, parent=r); lathe([(.30, 0), (.30, -.02), (.27, -.03), (0, -.03)], Y, 32, (x, -3.385, 1.475), "y", r); lathe([(.24, 0), (.24, -.02), (0, -.03)], mat("k", 0xd8202c, .4), 32, (x, -3.41, 1.475), "y", r)
        for i in range(8): a = i * math.tau / 8; box(x + math.cos(a) * .13 - .035, x + math.cos(a) * .13 + .035, -3.455, -3.435, 1.475 + math.sin(a) * .13 - .035, 1.475 + math.sin(a) * .13 + .035, G["plt"], .02, parent=r, rot=(0, a, 0))
        for i in range(5): y = -3.2 + i * .89; box(*sorted((s * 1.12, s * 1.15)), y, y + .8, 1.08, 1.88, Y if i % 2 else B, .01, parent=r); box(*sorted((s * 1.13, s * 1.165)), y + .12, y + .68, 1.2, 1.76, B if i % 2 else Y, .01, parent=r); box(*sorted((s * 1.14, s * 1.18)), y + .24, y + .56, 1.32, 1.64, mat("k", 0xd8202c, .4), .01, parent=r)
        box(*sorted((s * .78, s * 1.08)), -3.36, -3.28, .66, .84, G["ledd"], .02, parent=r); box(*sorted((s * .80, s * .92)), -3.37, -3.34, .69, .81, G["led"], .01, parent=r); box(*sorted((s * .95, s * 1.06)), -3.37, -3.34, .69, .81, G["amb"], .01, parent=r); box(*sorted((s * .5, s * 1.08)), -3.3, -3.26, .30, .62, G["blk"], .01, parent=r)
    text("MAŞALLAH", .17, (0, -3.36, 1.985), (math.pi / 2, 0, 0), Y, .004, r); box(-.62, .62, -3.35, -3.31, 1.9, 2.08, P, .02, parent=r)
    rnd = random.Random(4); V = []; F = []; I = []
    for i in range(5200): # çay yaprakları
        x = rnd.uniform(-1.05, 1.05); y = rnd.uniform(-3.25, 1.15); z = 1.9 + .85 * (1 - (x / 1.12) ** 2) ** .5 * (1 - (abs(y + 1.05) / 2.6) ** 3) + rnd.uniform(-.05, .06); a = rnd.uniform(0, 6.28); b = rnd.uniform(-.7, .7); q = .075; u = Vector((math.cos(a), math.sin(a), b)) * q; v = Vector((-math.sin(a), math.cos(a), rnd.uniform(-.5, .5))) * q * .5; c = Vector((x, y, z)); n = len(V); V += [c - u, c + v, c + u, c - v]; F.append((n, n + 1, n + 2, n + 3)); I.append(0 if rnd.random() < .55 else 1)
    mesh("cay", V, F, [T, T2], I, False, r); V2 = [(x * 1.02, y, 1.88 + .84 * (1 - x * x) ** .5 * (1 - (abs(y + 1.05) / 2.6) ** 3)) for y in np.linspace(-3.25, 1.15, 20) for x in np.linspace(-1, 1, 16)]; mesh("yuk", V2, [(i * 16 + k, i * 16 + k + 1, (i + 1) * 16 + k + 1, (i + 1) * 16 + k) for i in range(19) for k in range(15)], mat("koyu çay", 0x1f4a1e, .9), None, True, r)
    st = [[1.35, .6, 1.02, .9, 1.06, 1.5, 1.05, 1.52], [2.9, .6, 1.02, .9, 1.06, 1.5, 1.05, 1.52], [3.1, .62, .96, .9, 1.0, 1.46, .98, 1.5]]
    shell(st, body_prof, [(2.35, .5)], lambda x, y, z, u: 1 if z < .66 else 0, [P, G["sat"]], r, flare=0, R=.56, ny=160); h = [[1.35, 1.05, 1.5, .98, 2.5], [2.6, 1.05, 1.5, .97, 2.52], [2.8, 1.04, 1.5, .96, 2.4], [3.08, .99, 1.5, .97, 1.56]]
    shell(h, house_prof, [], lambda x, y, z, u: (1 if u <= .42 and 1.62 < z < 2.3 and 1.7 < y < 2.75 or u > .5 and y > 2.64 else 0), [P, G["gls"]], r, ny=160, nk=70)
    box(-1.08, 1.08, 3.0, 3.24, .55, .82, G["plt"], .04, parent=r); box(-.55, .55, 3.05, 3.15, .95, 1.35, G["blk"], .03, parent=r); both(lambda s: [sb(s, .66, .94, 3.04, 3.14, .98, 1.22, G["wht"], .04, parent=r), sb(s, 1.05, 1.35, 2.85, 2.95, 1.6, 2.1, G["blk"], .03, parent=r)]); box(-.95, .95, 2.4, 2.62, 2.5, 2.72, Y, .04, parent=r); text("ÇAYIN YOLU", .17, (0, 2.63, 2.61), (math.pi / 2, 0, math.pi), G["cal"], .003, r); plate(-3.36, .75, G, r, "08 ÇY 1938"); plate(3.25, .68, G, r, "08 ÇY 1938", True)
    both(lambda s: [wheel(s * 1.05, -2.1, .48, .5, G, r, ("block", "cal", 6)), wheel(s * 1.05, 2.35, .48, .3, G, r, ("block", "cal", 6), True)]); return r

CARS = dict(kirmizi=(atmaca, 0xc8000e), turkuaz=(atmaca, 0x009a94), sari=(boga, 0xf5a300), lacivert=(boga, 0x1a48b8), beyaz=(horon, 0xf0ece0), turuncu=(horon, 0xf85a00), gumus=(lodos, 0xb4bcc8), yesil=(lodos, 0x0a6a48), taksi=(taksi, 0xffb800), dolmus=(dolmus, 0x1f74c4), kamyon=(kamyon, 0xc02a20))
CAMH = 2.3
def studio():
    world(0x3f7fd0, 0xffe6c8, 0x3c3844, .7); sun((-.6, -.7, 1.1), 3.7, 0xffe8c8); area((0, -1.5, 5.5), (0, 0, 0), .9, 110, sizey=7); area((-5, -6, 1.8), (0, 0, .6), 2, 70, 0xffd8b0); ground()
def build(n): reset(); G = M(); r = CARS[n][0](CARS[n][1], G); studio(); return r
if __name__ == "__main__":
    mode, out, *names = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    for n in names or CARS:
        r = build(n); big = n in ("kamyon", "dolmus")
        if mode == "test":
            setup(640, 360, 48); camera((0, -7.2, 2.7), None, lens=36 * 7.2 / 5.4, shift=(0, -.40)); r.rotation_euler = (0, 0, float(os.environ.get("YAW", -.55))); render(f"{out}/{n}_a.png")
        elif mode == "oyun": # oyun kamerası: 7.2 m arkada, 2.7 m yukarıda
            wm, hm, base, d = (6.4, 4.4, .85, 14) if big else (5.4, 3.35, 1.35, 7.2); ppm = 72; W, H = round(wm * ppm), round(hm * ppm); setup(W, H, 24)
            camera((0, -d, CAMH), None, lens=36 * d / wm, shift=(0, (hm / 2 - base - CAMH) / wm)) # sprite altından zemine: base metre
            for i in range(-6, 7): r.rotation_euler = (0, 0, -i * .1); render(f"{out}/{n}_{i + 6:02d}.png")
        elif mode == "garaj":
            wm = 8.2 if n == 'kamyon' else 6.4 if n == 'dolmus' else 5.6; setup(360, 176 if not big else 200, 28); camera((0, -11, 3.0), (0, 0, 1.0 if n == 'kamyon' else .62), lens=36 * 11.3 / wm)
            for i in range(36): r.rotation_euler = (0, 0, i * math.tau / 36); render(f"{out}/{n}_{i:02d}.png")
