# Trafik: sedan, otobüs, tır, traktör, karpuz kamyoneti, moto kurye.  python trafik.py <test|oyun> <çıktı> [ad...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cars import *
PI2 = math.pi / 2
def sedan(col, G, pl="08 AR 418"): # 80'lerin köşeli aile arabası
    G = dict(G, gls=mat("mat cam", 0x0c1218, .4, spec=.3)); r = empty(); P = mat("boya", col, .4, coat=.7); A = [(-1.30, .31), (1.28, .31)]
    st = [[-2.12, .40, .76, .60, .82, .90, .80, .93], [-2.05, .28, .80, .56, .84, .93, .82, .96], [-1.30, .2, .81, .55, .845, .94, .825, .98], [0, .18, .81, .55, .845, .91, .825, .95], [.9, .18, .81, .55, .84, .88, .82, .92], [1.95, .24, .80, .54, .83, .80, .79, .84], [2.06, .32, .76, .52, .79, .74, .74, .78]]
    f = lambda x, y, z, u: 1 if z < .26 or x > .7 and (any(abs(y - q) < .008 for q in (.80, -.14, -.98)) and z > .3 or .60 < z < .635) or x < .8 and (abs(y - .96) < .008 and z > .8 or abs(y + 1.60) < .008 and z > .9) else 0
    shell(st, body_prof, A, f, [P, G["sat"]], r, flare=.015, R=.37, ny=360, nk=120)
    h = [[-1.52, .74, .95, .69, .98], [-1.12, .78, .94, .61, 1.33], [-.7, .79, .92, .605, 1.38], [.15, .785, .91, .605, 1.38], [.42, .77, .90, .62, 1.31], [.98, .72, .89, .68, .91]]
    g = lambda x, y, z, u: 0 if u > .57 and -1.08 < y < .24 or .48 < u <= .57 or u <= .48 and (abs(y + .14) < .04 or y < -1.25 or abs(y + .97) < .025) else 1
    shell(h, house_prof, [], g, [P, G["gls"]], r, ny=200, nk=60)
    both(lambda s: [sb(s, .46, .81, -2.16, -2.06, .66, .85, G["ledd"], .015, parent=r), sb(s, .60, .80, -2.168, -2.14, .69, .82, G["led"], .004, parent=r), sb(s, .47, .58, -2.168, -2.14, .69, .82, G["amb"], .004, parent=r), sb(s, .78, .93, .58, .70, .93, 1.02, G["blk"], .03, parent=r), sb(s, .44, .76, 2.02, 2.09, .56, .69, G["wht"], .02, parent=r)])
    plate(-2.15, .74, G, r, pl); box(-.84, .84, -2.24, -2.05, .42, .56, G["chr"], .03, parent=r); box(-.76, .76, -2.2, -1.9, .24, .42, G["blk"], .02, parent=r); box(-.82, .82, 2.0, 2.2, .32, .48, G["chr"], .03, parent=r)
    box(-.42, .42, -1.42, -1.10, .985, 1.0, G["blk"], .003, parent=r, rot=(.9, 0, 0)) if 0 else None; text("MAŞALLAH", .10, (0, -1.335, 1.205), (PI2 - .62, 0, 0), G["wht"], .001, r)
    lathe([(.022, .16), (.03, .16), (.03, 0)], G["chr"], 14, (.5, -2.26, .28), "y", r)
    both(lambda s: [wheel(s * .84, -1.30, .30, .2, G, r, ("block", "rim", 8)), wheel(s * .84, 1.28, .30, .2, G, r, ("block", "rim", 8), True)]); return r
def otobus(col, G): # belediye otobüsü
    r = empty(); P = mat("boya", col, .35, coat=.8); W = mat("krem", 0xf4f0e4, .4, coat=.5); L = mat("led yazı", 0xffa51e, .4, emit=3)
    box(-1.22, 1.22, -3.0, 4.6, .38, 1.35, P, .07, parent=r); box(-1.21, 1.21, -2.99, 4.58, 1.32, 2.98, W, .10, parent=r); box(-1.225, 1.225, -2.9, 4.5, 2.52, 2.90, P, .05, parent=r)
    box(-.98, .98, -3.02, -2.96, 1.50, 2.38, G["gls"], .06, parent=r); box(-.86, .86, -3.03, -2.97, 2.50, 2.84, G["ink"], .02, parent=r); text("53 MERKEZ", .25, (0, -3.04, 2.67), (PI2, 0, 0), L, .003, r)
    box(-.80, .80, -3.03, -2.97, .62, 1.20, G["sat"], .03, parent=r)
    for i in range(6): box(-.74, .74, -3.045, -3.02, .68 + i * .085, .71 + i * .085, G["blk"], .004, parent=r)
    for i in range(5): both(lambda s: sb(s, 1.20, 1.23, -2.7 + i * 1.42, -1.42 + i * 1.42, 1.45, 2.36, G["gls"], .03, parent=r))
    both(lambda s: [lathe([(.10, 0), (.10, -.03), (0, -.035)], G[k], 24, (s * 1.02, -3.0, z), "y", r) for z, k in ((1.30, "led"), (1.06, "amb"), (.82, "led"))]); both(lambda s: sb(s, 1.2, 1.42, 4.2, 4.3, 1.9, 2.4, G["blk"], .03, parent=r))
    box(-1.20, 1.20, -3.08, -2.9, .34, .54, G["blk"], .04, parent=r); plate(-3.09, .45, G, r, "34 İB 1984"); box(-1.0, 1.0, -2.2, 2.0, 2.96, 3.14, W, .08, parent=r)
    both(lambda s: [wheel(s * 1.10, -1.5, .48, .32, G, r, ("block", "rim", 8)), wheel(s * 1.10, 2.8, .48, .3, G, r, ("block", "rim", 8), True)]); return r
def tir(col, G): # brandalı tır
    r = empty(); P = mat("branda", col, .7, noise=(0x18488f if col == 0x2360b8 else col, 3, .3)); W = mat("beyaz", 0xf0eee6, .5); R = mat("reflektör", 0xffd23c, .3, emit=.5); K = mat("kırmızı", 0xd8202c, .4, emit=.3)
    box(-1.22, 1.22, -3.0, 6.5, 1.02, 1.16, G["blk"], .02, parent=r); box(-1.21, 1.21, -2.96, 6.5, 1.14, 3.12, P, .05, parent=r)
    both(lambda s: [sb(s, .02, 1.12, -3.03, -2.95, 1.22, 2.98, W, .02, parent=r), sb(s, .30, .34, -3.07, -3.02, 1.22, 2.98, G["chr"], .01, parent=r), sb(s, .84, .88, -3.07, -3.02, 1.22, 2.98, G["chr"], .01, parent=r), sb(s, 1.12, 1.22, -3.02, -2.9, 1.14, 3.12, G["chr"], .01, parent=r)])
    box(-1.22, 1.22, -3.03, -2.93, 2.98, 3.13, G["chr"], .01, parent=r); text("YOLUN AÇIK OLSUN", .185, (0, -3.10, 2.52), (PI2, 0, 0), G["pb"], .002, r); text("08", .62, (0, -3.075, 1.95), (PI2, 0, 0), K, .002, r)
    for i in range(12): a = -1.2 + i * .2; box(a, a + .2, -3.05, -3.0, .90, 1.02, R if i % 2 else K, 0, parent=r)
    for i in range(9): both(lambda s: sb(s, 1.205, 1.23, -2.8 + i, -2.76 + i, 1.16, 3.05, G["blk"], 0, parent=r))
    both(lambda s: [sb(s, .72, 1.18, -3.06, -2.98, .68, .86, G["ledd"], .02, parent=r), sb(s, .74, .94, -3.07, -3.04, .70, .84, G["led"], .01, parent=r), sb(s, .98, 1.16, -3.07, -3.04, .70, .84, G["amb"], .01, parent=r), sb(s, .56, 1.16, -2.95, -2.9, .18, .64, G["blk"], .01, parent=r)]); box(-1.15, 1.15, -3.0, -2.9, .52, .60, G["chr"], .02, parent=r); plate(-3.04, .77, G, r, "61 TR 961")
    for y in (-2.2, -1.1, 5): both(lambda s: wheel(s * 1.14, y, .48, .42, G, r, ("block", "rim", 6)))
    return r
def traktor(col, G):
    r = empty(); P = mat("boya", col, .4, coat=.7); J = mat("sarı jant", 0xffc21e, .45); G = dict(G, rim=J); B = mat("kot", 0x35568c, .8); S = mat("kasket", 0x6a5038, .9); T = mat("ten", 0xc98f68, .7); W = mat("gömlek", 0xe8e0d0, .8)
    box(-.32, .32, -1.9, 2.0, .55, 1.0, G["sat"], .05, parent=r); box(-.36, .36, .2, 2.0, .9, 1.42, P, .08, parent=r); box(-.42, .42, -2.2, -1.5, .62, 1.05, P, .05, parent=r); box(-.55, .55, -2.4, -2.28, .46, .56, G["blk"], .02, parent=r)
    both(lambda s: [lathe([(.80, -.30), (.84, -.28), (.84, .12), (.80, .13)], P, 40, (s * .95, -1.5, .74), "x", r, arc=math.tau) if 0 else None, sb(s, .52, 1.10, -2.42, -.75, 1.50, 1.58, P, .04, parent=r), sb(s, .52, 1.10, -2.46, -2.36, 1.06, 1.55, P, .03, parent=r), sb(s, .82, 1.02, -2.49, -2.44, 1.30, 1.46, G["led"], .02, parent=r), sb(s, .62, .78, -2.49, -2.44, 1.30, 1.46, G["amb"], .02, parent=r)])
    for s in (-1, 1): # arka teker: iri tırtıllı
        wheel(s * 1.12, -1.55, .76, .48, G, r, ("block", "rim", 8))
        for i in range(18): a = i * math.tau / 18; e = empty(); e.parent = r; e.location = (s * .88, -1.55, .76); e.rotation_euler = (a, 0, 0); box(-.22, .22, -.05, .05, .74, .81, G["rub"], .01, parent=e, rot=(0, 0, .5 * s))
        wheel(s * .80, 1.55, .42, .26, G, r, ("block", "rim", 6), True)
    box(-.27, .27, -1.75, -1.25, 1.16, 1.28, G["blk"], .05, parent=r); box(-.27, .27, -1.86, -1.74, 1.2, 1.62, G["blk"], .05, parent=r)
    box(-.24, .24, -1.68, -1.34, 1.28, 1.92, W, .12, parent=r); both(lambda s: [sb(s, .22, .36, -1.6, -.9, 1.52, 1.68, W, .06, parent=r, rot=(.35, 0, 0)), sb(s, .06, .22, -1.5, -.85, 1.26, 1.42, B, .06, parent=r)]); lathe([(0, .30), (.09, .28), (.125, .18), (.12, .06), (.07, 0), (0, 0)], T, 24, (0, -1.5, 1.92), "z", r); lathe([(0, .12), (.13, .10), (.155, .03), (.15, 0), (0, 0)], S, 24, (0, -1.5, 2.12), "z", r)
    both(lambda s: sb(s, .50, .55, -2.0, -1.94, 1.5, 2.70, G["blk"], .01, parent=r)); both(lambda s: sb(s, .50, .55, -.6, -.54, 1.0, 2.70, G["blk"], .01, parent=r)); box(-.70, .70, -2.15, -.45, 2.68, 2.76, P, .03, parent=r); lathe([(.04, 0), (.04, 1.2), (.03, 1.2)], G["blk"], 14, (.28, 1.1, 1.4), "z", r); plate(-2.41, .84, G, r, "50 KP 003"); 
    for o in list(r.children): o.location.y -= .55 # arka tampon 3 m çizgisine gelir
    return r
def karpuz(col, G): # karpuz yüklü kamyonet
    r = empty(); P = mat("boya", col, .4, coat=.7); A = [(-1.5, .36), (1.55, .36)]; K = mat("ahşap", 0x8c5a30, .7, noise=(0x6a3f20, 6, .2)); Y1 = mat("karpuz", 0x1d5a24, .35, noise=(0x74a83c, 9, .06)); 
    box(-.84, .84, -2.10, .55, .46, .80, P, .04, parent=r); box(-.86, .86, -2.16, -2.06, .50, 1.05, P, .03, parent=r); both(lambda s: sb(s, .82, .90, -2.1, .55, .50, 1.05, P, .03, parent=r))
    for z in (1.12, 1.32): box(-.88, .88, -2.13, -2.07, z, z + .12, K, .01, parent=r); both(lambda s: sb(s, .84, .88, -2.1, .55, z, z + .12, K, .01, parent=r))
    both(lambda s: [sb(s, .80, .88, -2.15, -2.06, 1.0, 1.50, K, .01, parent=r), sb(s, .28, .34, -2.15, -2.10, 1.05, 1.46, K, .01, parent=r)])
    rnd = random.Random(8)
    for i in range(46):
        lay = i // 20; x = rnd.uniform(-.64, .64) * (1 - lay * .22); y = -1.90 + (i % 10) * .24 + rnd.uniform(-.05, .05); q = rnd.uniform(.17, .22); o = lathe([(q * math.cos(t), q * 1.12 * math.sin(t)) for t in np.linspace(-1.57, 1.57, 12)], Y1, 18, (x, y, 1.02 + lay * .24 + rnd.uniform(0, .1)), "z", r); o.rotation_euler = (rnd.uniform(-1.5, 1.5), rnd.uniform(-1.5, 1.5), 0)
    st = [[.55, .3, .86, .6, .90, 1.02, .88, 1.05], [1.5, .3, .86, .6, .90, 1.0, .88, 1.03], [2.2, .34, .84, .58, .87, .86, .83, .90], [2.4, .40, .78, .56, .82, .78, .76, .82]]
    shell(st, body_prof, A, lambda x, y, z, u: 1 if z < .38 else 0, [P, G["sat"]], r, flare=.02, R=.43, ny=160, nk=100); h = [[.55, .84, 1.02, .70, 1.62], [.75, .85, 1.02, .70, 1.66], [1.25, .84, 1.0, .70, 1.62], [1.85, .78, .98, .72, 1.0]]
    shell(h, house_prof, [], lambda x, y, z, u: 0 if u > .57 and y < 1.3 or .48 < u <= .57 or y > .70 and u <= .48 and y < .74 else 1, [P, G["gls"]], r, ny=120, nk=60)
    text("KESMECE", .19, (0, -2.165, .80), (PI2, 0, 0), G["wht"], .003, r); both(lambda s: [sb(s, .70, .85, -2.19, -2.12, .56, .98, G["ledd"], .015, parent=r), sb(s, .71, .84, -2.2, -2.17, .80, .96, G["led"], .005, parent=r), sb(s, .71, .84, -2.2, -2.17, .60, .74, G["amb"], .005, parent=r)]); box(-.84, .84, -2.26, -2.1, .36, .50, G["blk"], .03, parent=r); plate(-2.27, .43, G, r, "21 KR 021")
    both(lambda s: [wheel(s * .90, -1.4, .36, .24, G, r, ("block", "rim", 6)), wheel(s * .90, 1.55, .36, .24, G, r, ("block", "rim", 6), True)]); return r
def moto(col, G): # kasklı kurye
    r = empty(); P = mat("boya", col, .35, coat=.8); C = mat("mont", 0x24304a, .8); K = mat("kask", 0xf4f0e6, .2, coat=1); B = mat("kutu", col, .5); W = mat("beyaz", 0xfff6e6, .5)
    for y in (-1.62, -.30): lathe([(.20, -.05), (.28, -.05), (.30, -.02), (.30, .02), (.28, .05), (.20, .05)], G["rub"], 32, (0, y, .30), "x", r); lathe([(.2, .02), (0, .03)], G["dkr"], 24, (0, y, .30), "x", r); lathe([(.2, -.02), (0, -.03)], G["dkr"], 24, (0, y, .30), "x", r)
    box(-.15, .15, -1.72, -.80, .50, .78, P, .07, parent=r); box(-.17, .17, -1.5, -.75, .76, .88, G["blk"], .05, parent=r); box(-.19, .19, -.55, -.38, .45, 1.05, P, .06, parent=r); box(-.36, .36, -.48, -.42, 1.06, 1.11, G["blk"], .02, parent=r); box(-.07, .07, -1.80, -1.7, .64, .72, G["led"], .02, parent=r); both(lambda s: sb(s, .11, .18, -1.78, -1.7, .65, .71, G["amb"], .015, parent=r)); box(-.10, .10, -1.86, -1.84, .44, .58, G["plt"], .005, parent=r); lathe([(.05, .4), (.06, .4), (.06, 0), (.045, 0)], G["chr"], 16, (.22, -1.85, .32), "y", r)
    box(-.27, .27, -1.86, -1.36, .92, 1.42, B, .04, parent=r); box(-.22, .22, -1.875, -1.85, .98, 1.36, W, .01, parent=r); text("KURYE", .13, (0, -1.88, 1.22), (PI2, 0, 0), B, .002, r); text("08", .15, (0, -1.88, 1.07), (PI2, 0, 0), G["ink"], .002, r)
    box(-.23, .23, -1.30, -1.0, .88, 1.46, C, .11, parent=r); both(lambda s: [sb(s, .20, .33, -1.2, -.5, 1.12, 1.26, C, .06, parent=r, rot=(-.32, 0, 0)), sb(s, .13, .29, -1.2, -.65, .62, .84, G["blk"], .06, parent=r), sb(s, .16, .28, -.80, -.62, .30, .72, G["blk"], .05, parent=r), sb(s, .34, .42, -.54, -.50, 1.18, 1.30, G["blk"], .02, parent=r)]); lathe([(0, .30), (.08, .29), (.15, .22), (.165, .12), (.14, .02), (0, 0)], K, 28, (0, -1.10, 1.44), "z", r); return r
T = dict(sedan=(sedan, 0xece6d8), sedan2=(lambda c, G: sedan(c, G, "06 AN 312"), 0x7c1626), sedan3=(lambda c, G: sedan(c, G, "35 İZ 550"), 0x6f9ab8), otobus=(otobus, 0xc8202c), tir=(tir, 0x2360b8), traktor=(traktor, 0xc8281e), karpuz=(karpuz, 0x2a7f9c), moto=(moto, 0xe85a10)); BUYUK = ("otobus", "tir", "traktor")
if __name__ == "__main__":
    mode, out, *names = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    for n in names or T:
        reset(); G = M(); r = T[n][0](T[n][1], G); studio(); wm, hm, base, d = (6.4, 4.4, .85, 14) if n in BUYUK else (5.4, 3.35, 1.35, 7.2); ppm = 72; setup(round(wm * ppm), round(hm * ppm), 24)
        camera((0, -d, CAMH), None, lens=36 * d / wm, shift=(0, (hm / 2 - base - CAMH) / wm))
        for i in ((-4, 0) if mode == "test" else range(-6, 7)): r.rotation_euler = (0, 0, -i * .1); render(f"{out}/{n}_{i + 6:02d}.png")
