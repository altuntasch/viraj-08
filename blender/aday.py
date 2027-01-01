# Seçilebilir yeni araba adayları.  python aday.py <test|kart|oyun|kucuk> <çıktı> [ad...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from trafik2 import *
_shell = shell
def shell(*a, **k): k['ny'] = int(k.get('ny', 560) * 1.5); k['nk'] = int(k.get('nk', 190) * 2); return _shell(*a, **k)
def tup(p, q, rr, m, par, seg=12): d = Vector(q) - Vector(p); o = lathe([(rr, 0), (rr, d.length)], m, seg, p, "z", par); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o
def halka(x, y, z, r0, r1, d, m, par, ax="y", seg=28): return lathe([(r0, 0), (r1, 0), (r1, d), (r0, d)], m, seg, (x, y, z), ax, par)
def yuvarlak(x, y, z, rr, m, k, par, s=-1): lathe([(rr * 1.18, 0), (rr * 1.18, s * .03), (rr, s * .04)], k, 28, (x, y, z), "y", par); lathe([(rr, s * .025), (rr * .6, s * .05), (0, s * .055)], m, 24, (x, y, z), "y", par)
def surucu(x, y, z, par, atki=None, kask=None, k=1): # omuz, baş, saç ya da kask
    T = mat("ten", 0xc98f68, .7); kure((x, y, z + .02), .2 * k, mat("gömlek", 0xf0ece0, .8), (1.1, .6, .8), par); tup((x, y, z + .1), (x, y, z + .26), .05 * k, T, par); kure((x, y, z + .33), .115 * k, kask or T, (1, 1.08, 1.12), par)
    if not kask: kure((x, y - .02, z + .37), .122 * k, mat("saç", 0x2a1a14, .8), (1, 1.05, .9), par)
    if atki: halka(x, y, z + .18, .07, .1, .07, atki, par, "z", 18); box(x - .05, x + .05, y - .62, y - .08, z + .17, z + .2, atki, .01, (.18, 0, .1), par)

def sahbaz(col, G): # 80'lerin köşeli sedanı, pist için genişletilmiş
    r = empty(); P = mat("boya", col, .25, metal=.35, coat=1); W = mat("krem", 0xf2e8d0, .4, coat=1); A = [(-1.34, .33), (1.34, .33)]
    st = [[-2.20, .40, .82, .6, .88, .93, .86, .955], [-2.12, .28, .86, .57, .90, .96, .87, .99], [-1.34, .2, .88, .55, .905, .96, .875, .995], [0, .17, .87, .55, .90, .92, .87, .96], [.95, .17, .87, .55, .90, .89, .86, .93], [1.95, .22, .86, .54, .89, .80, .84, .85], [2.12, .30, .82, .52, .86, .74, .80, .79]]
    def f(x, y, z, u):
        if z < .24 or x > .7 and any(abs(y - q) < .008 for q in (.84, -.14, -1.0)) and z > .3: return 1
        if x < .8 and (abs(y - 1.0) < .008 and z > .8 or abs(y + 1.66) < .008 and z > .9): return 1
        return 2 if x > .8 and (.62 < z < .66 or .69 < z < .705) else 0
    shell(st, body_prof, A, f, [P, G["sat"], W], r, flare=.03, R=.40)
    h = [[-1.58, .78, .98, .72, 1.01], [-1.15, .82, .97, .64, 1.34], [-.7, .83, .95, .635, 1.39], [.12, .825, .93, .635, 1.39], [.42, .81, .92, .65, 1.31], [1.02, .75, .91, .71, .93]]
    shell(h, house_prof, [], lambda x, y, z, u: 0 if u > .57 and -1.08 < y < .22 or .48 < u <= .57 or u <= .48 and (abs(y + .14) < .04 or y < -1.3 or abs(y + 1.0) < .025) else 1, [P, G["gls"]], r, ny=240, nk=70)
    for i in range(7): t = i / 6; box(-.66 - .05 * (1 - t), .66 + .05 * (1 - t), -1.60 + t * .44, -1.50 + t * .44, 1.03 + t * .315, 1.045 + t * .315, G["sat"], .005, (-.1, 0, 0), r) # arka cam panjuru
    both(lambda s: [[sb(s, .80, .99, a - .44, a + .44, .66, .76, P, .05, parent=r), sb(s, .80, .985, a - .47, a - .36, .30, .72, P, .03, parent=r), sb(s, .80, .985, a + .36, a + .47, .30, .72, P, .03, parent=r)] for a in (-1.34, 1.34)]) # köşeli çamurluk
    box(-.84, .84, -2.245, -2.16, .66, .88, G["sat"], .02, parent=r)
    both(lambda s: [[sb(s, .40 + i * .145, .40 + i * .145 + .13, -2.262, -2.2, .68, .86, G[("ledd", "ledd", "amb")[i]], .012, parent=r), sb(s, .415 + i * .145, .50 + i * .145, -2.268, -2.25, .70, .84, G[("led", "led", "amb")[i]], .008, parent=r)] for i in range(3)])
    text("ŞAHBAZ", .085, (0, -2.262, .835), (PI2, 0, 0), W, .003, r); plate(-2.26, .735, G, r, "08 ŞB 131"); box(-.88, .88, -2.34, -2.14, .42, .60, P, .04, parent=r); box(-.80, .80, -2.30, -2.0, .22, .42, G["blk"], .02, parent=r)
    both(lambda s: sb(s, .62, .80, -2.35, -2.33, .46, .53, G["ledd"], .008, parent=r)); [lathe([(.045, .14), (.06, .14), (.06, 0), (.05, 0), (.047, .1)], G["chr"], 22, (x, -2.38, .31), "y", r) for x in (-.56, -.42)]
    box(-.84, .84, -2.26, -1.96, 1.06, 1.09, P, .014, (.14, 0, 0), r); both(lambda s: sb(s, .70, .74, -2.16, -2.02, .95, 1.07, G["sat"], .01, parent=r))
    box(-.80, .80, 2.10, 2.17, .52, .74, G["blk"], .02, parent=r); both(lambda s: [[yuvarlak(s * x, 2.15, .63, .075, G["wht"], G["chr"], r, 1) for x in (.68, .49)], sb(s, .84, 1.0, .6, .72, .96, 1.05, P, .03, parent=r)]); box(-.88, .88, 2.04, 2.28, .26, .50, P, .05, parent=r); plate(2.285, .40, G, r, "08 ŞB 131", True); box(-.84, .84, 1.95, 2.3, .17, .20, G["sat"], .01, parent=r)
    both(lambda s: [wheel(s * .96, -1.34, .325, .30, G, r, ("mesh", "gold", 10)), wheel(s * .955, 1.34, .325, .27, G, r, ("mesh", "gold", 10), True)]); return r

def tosba(col, G): # yuvarlak küçük araba, üstünde tatil bavulları
    r = empty(); P = mat("boya", col, .25, coat=1); C = G["chr"]; K = mat("krem", 0xf6ecd4, .5, coat=.5)
    st = [[-1.99, .56, .10, .60, .14, .64, .12, .66], [-1.95, .44, .32, .58, .40, .74, .32, .80], [-1.80, .32, .50, .58, .58, .84, .48, .94], [-1.35, .22, .60, .58, .70, .96, .62, 1.10], [-.6, .2, .66, .55, .76, .95, .70, 1.12], [.5, .2, .66, .55, .76, .92, .70, .98], [1.1, .22, .58, .55, .68, .88, .54, .97], [1.6, .28, .44, .54, .52, .76, .40, .86], [1.84, .38, .30, .52, .36, .64, .26, .70], [1.93, .50, .10, .54, .14, .59, .10, .61]]
    shell(st, body_prof, [], lambda x, y, z, u: 1 if z < .25 or x > .6 and (abs(y - .55) < .008 or abs(y + .45) < .008) and z > .3 else 2 if x > .6 and .80 < z < .815 and abs(y) < 1.0 else 0, [P, G["sat"], C], r, flare=0)
    h = [[-1.52, .50, 1.02, .30, 1.05], [-1.2, .64, 1.0, .44, 1.28], [-.75, .72, .96, .54, 1.48], [-.15, .735, .93, .58, 1.56], [.3, .72, .92, .56, 1.49], [.78, .62, .94, .54, 1.0]]
    def g(x, y, z, u):
        if y < -.78: return 1 if .05 < x < .36 and 1.14 < z < 1.40 and y > -1.35 else 0
        if y > .34: return 1 if u > .5 or x < .55 else 0
        return 1 if .1 < u <= .47 and abs(y + .42) > .035 and y > -.95 and y < .25 and z > 1.02 else 0
    shell(h, house_prof, [], g, [P, G["gls"]], r, ny=240, nk=80)
    both(lambda s: [kure((s * .68, -1.24, .60), .46, P, (.48, 1.12, .62), r, 32), kure((s * .66, 1.20, .60), .46, P, (.46, 1.06, .60), r, 32), sb(s, .62, .88, -.82, .80, .20, .26, G["sat"], .02, parent=r)])
    for i in range(7): box(-.17, .17, -1.56 - i * .045, -1.535 - i * .045, 1.065 - i * .026, 1.085 - i * .026, G["blk"], .003, parent=r)
    both(lambda s: [yuvarlak(s * .70, -1.70, .70, .075, G["led"], C, r), yuvarlak(s * .70, -1.70, .55, .045, G["amb"], C, r), yuvarlak(s * .66, 1.63, .66, .10, G["wht"], C, r, 1), sb(s, .74, .86, .46, .54, .98, 1.08, C, .03, parent=r), tup((s * .5, -2.09, .30), (s * .5, -2.09, .50), .022, C, r)])
    box(-.74, .74, -2.08, -2.0, .34, .42, C, .03, parent=r); box(-.70, .70, 1.92, 1.98, .34, .42, C, .03, parent=r); plate(-2.03, .60, G, r, "48 TS 065"); plate(1.99, .34, G, r, "48 TS 065", True); [lathe([(.022, .16), (.032, .16), (.032, 0)], C, 14, (x, -2.10, .27), "y", r) for x in (-.22, .22)]
    for y in (-.62, -.1, .22): box(-.52, .52, y - .012, y + .012, 1.63, 1.65, C, .004, parent=r); both(lambda s: tup((s * .5, y, 1.50), (s * .5, y, 1.64), .012, C, r))
    for (x0, x1, y0, y1, z0, z1, c) in ((-.46, .12, -.62, .2, 1.66, 1.86, 0x9a5a2c), (.15, .46, -.58, .1, 1.66, 1.80, 0xd8402c), (-.36, .06, -.5, .1, 1.87, 2.0, 0x2f6e8c)):
        box(x0, x1, y0, y1, z0, z1, mat("bavul%x" % c, c, .6), .03, parent=r); [box(x - .018, x + .018, y0 - .008, y1 + .008, z0 - .006, z1 + .006, mat("kayış", 0x3a2416, .7), .004, parent=r) for x in (x0 + .09, x1 - .09)]; box((x0 + x1) / 2 - .05, (x0 + x1) / 2 + .05, y0 - .03, y0, (z0 + z1) / 2 - .012, (z0 + z1) / 2 + .012, K, .006, parent=r)
    both(lambda s: [wheel(s * .87, -1.24, .33, .19, G, r, ("block", "chr", 10)), wheel(s * .85, 1.20, .33, .19, G, r, ("block", "chr", 10), True)]); return r

def pasa(col, G): # kuyruklu, kromlu eski İstanbul dolmuşu
    r = empty(); P = mat("boya", col, .22, metal=.1, coat=1); K = mat("krem", 0xf8efd8, .3, coat=1); C = G["chr"]; A = [(-1.55, .36), (1.62, .36)]
    st = [[-2.72, .42, .88, .60, .96, 1.10, .93, .84], [-2.62, .32, .93, .58, 1.0, 1.15, .95, .90], [-1.55, .22, .95, .56, 1.02, 1.05, .93, .97], [-.6, .2, .95, .56, 1.0, .95, .92, .97], [.6, .2, .95, .56, 1.0, .92, .91, .95], [1.62, .22, .95, .56, 1.0, .90, .90, .93], [2.45, .26, .93, .55, .97, .84, .88, .87], [2.66, .34, .88, .54, .92, .76, .84, .80]]
    def f(x, y, z, u):
        if z < .27 or x > .7 and any(abs(y - q) < .008 for q in (.9, -.25, -1.2)) and z > .3: return 1
        w = .60 + .10 * clampy((-y) / 2.6)
        if x > .8 and abs(z - w) < .012: return 3
        if x > .88 and y > -2.66 and z > w and z < .93 + .1 * clampy((-y - 1) / 1.6): return 2
        return 0
    shell(st, body_prof, A, f, [P, G["sat"], K, C], r, flare=.01, R=.42)
    h = [[-1.75, .74, .97, .70, 1.0], [-1.3, .84, .96, .70, 1.32], [-.8, .87, .95, .70, 1.43], [.1, .865, .94, .70, 1.44], [.5, .84, .93, .71, 1.34], [1.05, .74, .92, .72, .95]]
    shell(h, house_prof, [], lambda x, y, z, u: 2 if u > .57 and -1.25 < y < .22 else 0 if .48 < u <= .57 and y > -1.3 and y < .45 else 3 if u <= .48 and (abs(y + .28) < .03 or abs(y + 1.16) < .03) else 1, [P, G["gls"], K, C], r, ny=240, nk=70)
    both(lambda s: [[yuvarlak(s * .845, -2.72 - d * .0, z, .075 - .01 * i, G["led"], C, r) for i, (z, d) in enumerate(((.96, 0), (.77, 1)))], lathe([(.05, 0), (.03, -.07), (0, -.10)], G["led"], 20, (s * .845, -2.75, .96), "y", r), yuvarlak(s * .60, -2.74, .70, .05, G["wht"], C, r), sb(s, .90, 1.02, -2.60, -1.0, 1.085, 1.10, C, .005, (.045, 0, 0), r) if 0 else None])
    box(-.66, .66, -2.74, -2.68, .60, .80, C, .02, parent=r); [box(-.42, .42, -2.75, -2.73, .62 + i * .032, .632 + i * .032, G["blk"], .002, parent=r) for i in range(5)]; text("P A Ş A", .10, (0, -2.745, .855), (PI2, 0, 0), K, .004, r)
    box(-1.02, 1.02, -2.90, -2.66, .40, .56, C, .07, parent=r); both(lambda s: [sb(s, .78, 1.03, -2.94, -2.7, .36, .62, C, .09, parent=r), lathe([(.075, .05), (.05, -.05), (0, -.08)], C, 20, (s * .34, -2.90, .50), "y", r)]); plate(-2.915, .47, G, r, "34 PŞ 059")
    box(-.96, .96, 2.60, 2.70, .54, .76, C, .03, parent=r); [box(-.52, .52, 2.69, 2.712, .56 + i * .04, .575 + i * .04, G["blk"], .002, parent=r) for i in range(5)]; both(lambda s: [[yuvarlak(s * x, 2.69, .66, .08, G["wht"], C, r, 1) for x in (.84, .64)], sb(s, .96, 1.12, .78, .9, 1.0, 1.1, C, .03, parent=r)]); box(-1.0, 1.0, 2.64, 2.84, .36, .52, C, .06, parent=r); plate(2.85, .44, G, r, "34 PŞ 059", True)
    B = mat("dama", 0xffc81e, .4); [box(*sorted((s * 1.0, s * 1.012)), -.95 + i * .13, -.95 + i * .13 + .065, .46 + (i % 2) * .05, .51 + (i % 2) * .05, B, 0, parent=r) for s in (-1, 1) for i in range(14)]
    T = mat("beyaz yanak", 0xf4f0e6, .6)
    for s in (-1, 1):
        for y in (-1.55, 1.62): wheel(s * .985, y, .36, .24, G, r, ("block", "chr", 14)); lathe([(.345, 0), (.27, 0), (.27, s * .012), (.345, s * .012)], T, 36, (s * .985, y, .36), "x", r)
    return r
def clampy(v): return max(0, min(1, v))

def imbat(col, G): # üstü açık küçük spor
    r = empty(); P = mat("boya", col, .22, coat=1); K = mat("krem", 0xf8f0dc, .35, coat=1); D2 = mat("taba", 0xa8602c, .6); C = G["chr"]; A = [(-1.12, .32), (1.22, .32)]
    st = [[-1.96, .36, .60, .54, .70, .70, .62, .76], [-1.84, .26, .72, .52, .80, .80, .72, .86], [-1.12, .17, .80, .48, .88, .86, .78, .92], [-.5, .15, .80, .46, .83, .78, .78, .84], [.4, .15, .80, .46, .83, .76, .78, .84], [1.22, .17, .80, .46, .87, .78, .74, .85], [1.8, .22, .70, .44, .78, .64, .64, .71], [2.05, .30, .50, .42, .58, .52, .46, .56]]
    def f(x, y, z, u):
        if -.72 < y < .42 and x < .62 and u > .62: return None
        if z < .22 or x > .7 and (abs(y - .44) < .008 or abs(y + .48) < .008) and z > .28: return 1
        return 2 if 0 < x < .15 and z > .5 and (y > .42 or y < -.72) else 0
    shell(st, body_prof, A, f, [P, G["sat"], K], r, flare=.05, R=.385)
    box(-.66, .66, -.76, .46, .22, .30, D2, .01, parent=r); box(-.66, .66, .30, .46, .30, .82, D2, .03, parent=r); both(lambda s: [sb(s, .60, .70, -.74, .42, .3, .80, D2, .02, parent=r), sb(s, .08, .58, -.72, -.50, .30, .96, D2, .07, (-.12, 0, 0), r), sb(s, .10, .56, -.55, .05, .30, .44, D2, .05, parent=r), kure((s * .33, -.92, .87), .22, P, (1, 1.5, .62), r, 24), halka(s * .33, -.78, .92, .135, .155, .03, C, r, "y", 24)]); box(-.66, .66, -.80, -.70, .3, .84, D2, .02, parent=r)
    box(-.62, .62, .46, .48, .84, 1.16, mat("ön cam", 0xf0faff, .02, trans=1), .01, (.35, 0, 0), r); both(lambda s: tup((s * .64, .52, .82), (s * .62, .40, 1.17), .016, C, r)); tup((-.63, .40, 1.17), (.63, .40, 1.17), .016, C, r); halka(-.33, .10, .80, .14, .165, .025, G["blk"], r, "y", 26)
    surucu(-.33, -.38, .78, r, mat("atkı", 0xe83a2c, .7))
    box(-.50, .50, -2.0, -1.90, .50, .62, G["sat"], .02, parent=r) if 0 else None; both(lambda s: [[yuvarlak(s * x, -1.955 + (x - .40) * .22, .655, rr, G[k], C, r) for x, k, rr in ((.655, "amb", .045), (.49, "led", .075))], yuvarlak(s * .58, 1.86, .60, .085, G["wht"], C, r, 1), sb(s, .80, .92, .36, .46, .86, .94, C, .03, parent=r), sb(s, .44, .68, -2.03, -1.92, .40, .48, C, .03, parent=r)])
    plate(-2.01, .53, G, r, "35 İM 1963"); text("İMBAT", .09, (0, -1.975, .665), (PI2, 0, 0), K, .003, r); [lathe([(.035, .16), (.048, .16), (.048, 0), (.04, 0), (.036, .1)], C, 20, (x, -2.06, .28), "y", r) for x in (-.09, .09)]; box(-.26, .26, 1.98, 2.07, .36, .48, G["blk"], .03, parent=r)
    halka(0, -1.52, .895, .07, .10, .03, C, r, "z", 24); both(lambda s: [wheel(s * .88, -1.12, .315, .23, G, r, ("mesh", "chr", 12)), wheel(s * .87, 1.22, .315, .21, G, r, ("mesh", "chr", 12), True)]); return r

def efe(col, G): # yayla yolunun sahibi: yüksek, köşeli dört çeker
    r = empty(); P = mat("boya", col, .45, coat=.6); K = mat("branda", 0xd8c8a0, .9, noise=(0xc4b088, 12, .3)); S = G["sat"]; H = mat("kilim", 0xb82828, .9); H2 = mat("kilim sarı", 0xf0c040, .9); H3 = mat("kilim lacivert", 0x203a70, .9)
    box(-.78, .78, -1.95, .55, .62, 1.18, P, .05, parent=r); box(-.66, .66, .5, 1.85, .62, 1.12, P, .05, parent=r); box(-.60, .60, .55, 1.84, 1.10, 1.17, P, .03, parent=r); box(-.70, .70, -1.9, 1.9, .44, .64, G["blk"], .03, parent=r)
    both(lambda s: [sb(s, .62, .96, .82, 1.86, 1.0, 1.06, P, .025, parent=r), sb(s, .62, .96, .78, .88, .62, 1.06, P, .025, (.35, 0, 0), r), sb(s, .74, .96, -1.84, -.74, 1.02, 1.08, P, .025, parent=r), sb(s, .78, .96, -.72, .74, .50, .56, S, .02, parent=r), sb(s, .775, .79, -.62, .42, .70, 1.14, P, .01, parent=r), sb(s, .785, .80, -.20, -.06, 1.0, 1.03, G["blk"], .005, parent=r)])
    box(-.76, .76, -1.94, .42, 1.18, 1.98, K, .07, parent=r, taper=.94); box(-.50, .50, -1.975, -1.90, 1.42, 1.80, G["gls"], .04, parent=r); both(lambda s: [sb(s, .735, .775, -1.72, -.82, 1.38, 1.80, G["gls"], .03, (0, -s * .05, 0), r), sb(s, .735, .785, -.66, .26, 1.28, 1.82, G["gls"], .03, (0, -s * .05, 0), r)])
    box(-.66, .66, .42, .47, 1.20, 1.84, G["gls"], .03, (.12, 0, 0), r); box(-.74, .74, .39, .47, 1.84, 1.94, P, .02, parent=r)
    for i, m in enumerate((H, H2, H3, H2, H)): box(-.765, .765, -1.962, -1.94, 1.205 + i * .032, 1.235 + i * .032, m, 0, parent=r)
    lathe([(.20, 0), (.40, 0), (.42, -.05), (.42, -.17), (.38, -.20), (.24, -.20), (.20, -.16)], G["rub"], 40, (.16, -1.98, 1.02), "y", r); lathe([(.24, -.17), (.10, -.12), (0, -.12)], G["rim"], 28, (.16, -1.98, 1.02), "y", r); text("EFE", .15, (.16, -2.108, 1.02), (PI2, 0, 0), G["cal"], .004, r)
    box(-.72, -.40, -2.16, -1.96, .78, 1.14, mat("bidon", 0xc83020, .5), .04, parent=r); box(-.62, -.50, -2.12, -2.0, 1.14, 1.19, G["blk"], .01, parent=r)
    both(lambda s: [sb(s, .64, .78, -2.0, -1.94, .70, .92, G["ledd"], .012, parent=r), sb(s, .655, .765, -2.01, -1.97, .81, .90, G["led"], .01, parent=r), sb(s, .655, .765, -2.01, -1.97, .72, .79, G["amb"], .01, parent=r), yuvarlak(s * .46, 1.86, .90, .11, G["wht"], G["chr"], r, 1), sb(s, .80, 1.0, .46, .54, 1.24, 1.48, G["blk"], .03, parent=r)])
    box(-.86, .86, -2.12, -1.96, .46, .62, G["blk"], .03, parent=r); plate(-2.13, .54, G, r, "09 EFE 19"); box(-.9, .9, 1.9, 2.06, .48, .64, G["blk"], .03, parent=r); [box(x - .02, x + .02, 1.845, 1.865, .72, 1.06, G["blk"], .004, parent=r) for x in (-.27, -.18, -.09, 0, .09, .18, .27)]; plate(2.07, .56, G, r, "09 EFE 19", True)
    both(lambda s: tup((s * .66, -1.7, 2.03), (s * .66, .3, 2.03), .018, G["blk"], r)); [tup((-.66, y, 2.03), (.66, y, 2.03), .014, G["blk"], r) for y in (-1.7, -1.2, -.7, -.2, .3)]; [yuvarlak(x, .30, 2.11, .075, G["wht"], G["blk"], r, 1) for x in (-.48, -.16, .16, .48)]; [lathe([(0, -.03), (.09, -.02), (.09, .05), (0, .06)], G["blk"], 20, (x, .24, 2.11), "y", r) for x in (-.48, -.16, .16, .48)]
    for i in range(3): lathe([(0, 0), (.13, 0), (.13, 1.1), (0, 1.1)], (H, H3, H2)[i], 20, (-.55, -1.45 + i * .27, 2.16), "x", r)
    both(lambda s: [wheel(s * .94, -1.28, .44, .30, G, r, ("block", "rim", 5)), wheel(s * .94, 1.34, .44, .30, G, r, ("block", "rim", 5), True)]); return r

def gocebe(col, G): # yuvarlak hatlı karavan minibüs
    r = empty(); P = mat("boya", col, .3, coat=1); K = mat("krem", 0xfaf2de, .35, coat=1); C = G["chr"]; A = [(-1.30, .35), (1.45, .35)]; T = mat("perde", 0xe8503c, .9); T2 = mat("perde açık", 0xfaf0dc, .9)
    st = [[-2.24, .44, .76, .62, .84, 1.06, .82, 1.10], [-2.12, .32, .85, .60, .91, 1.10, .885, 1.14], [-1.3, .26, .87, .60, .92, 1.10, .89, 1.14], [1.5, .26, .87, .60, .92, 1.10, .89, 1.14], [2.05, .30, .84, .60, .89, 1.08, .85, 1.12], [2.26, .42, .70, .60, .76, 1.0, .72, 1.05]]
    shell(st, body_prof, A, lambda x, y, z, u: 2 if z < .30 else 2 if x > .7 and any(abs(y - q) < .008 for q in (1.35, .45, -.55)) and z > .34 else 3 if x > .6 and .985 < z < 1.0 else 1 if z >= 1.0 else 0, [P, K, G["sat"], C], r, flare=.01, R=.42)
    h = [[-2.20, .82, 1.10, .62, 1.70], [-2.0, .87, 1.10, .70, 1.86], [-1.3, .885, 1.10, .73, 1.92], [1.2, .885, 1.10, .73, 1.92], [1.75, .86, 1.10, .70, 1.84], [2.18, .74, 1.08, .64, 1.30]]
    def g(x, y, z, u):
        if y < -2.0: return 1 if x < .56 and 1.28 < z < 1.66 else 0
        if y > 1.62: return 1 if x > .03 and z > 1.22 and z < 1.76 and x < .68 else 0
        return 1 if u <= .44 and 1.24 < z < 1.66 and min(abs(y - q) for q in (1.35, .45, -.55)) > .05 and -1.45 < y < 1.62 else 0
    shell(h, house_prof, [], g, [K, G["gls"]], r, ny=260, nk=90)
    box(-.58, .58, -2.215, -2.10, 1.27, 1.66, G["gls"], .07, (-.22, 0, 0), r); both(lambda s: [sb(s, .30 + i * .06, .36 + i * .06, -2.20, -2.17, 1.30, 1.64, T if i % 2 else T2, .008, (-.22, 0, 0), r) for i in range(4)])
    box(-.62, .62, -2.26, -2.16, .58, .98, P, .06, parent=r); box(-.10, .10, -2.29, -2.24, .90, .93, C, .01, parent=r); text("GÖÇEBE", .10, (0, -2.285, .82), (PI2, 0, 0), K, .004, r)
    both(lambda s: [yuvarlak(s * .74, -2.20, .80, .075, G["led"], C, r), yuvarlak(s * .74, -2.20, .63, .05, G["amb"], C, r), yuvarlak(s * .58, 2.24, .76, .11, G["wht"], C, r, 1), sb(s, .92, 1.10, 1.62, 1.70, 1.25, 1.50, G["blk"], .03, parent=r)]); halka(0, 2.27, .80, .14, .17, .02, C, r)
    box(-.86, .86, -2.38, -2.20, .40, .52, K, .05, parent=r); plate(-2.285, .68, G, r, "07 GB 068"); box(-.84, .84, 2.22, 2.40, .40, .52, K, .05, parent=r); plate(2.41, .46, G, r, "07 GB 068", True); lathe([(.025, .16), (.035, .16), (.035, 0)], C, 14, (-.5, -2.42, .32), "y", r)
    both(lambda s: tup((s * .6, -1.8, 2.02), (s * .6, 1.0, 2.02), .016, C, r)); [(tup((-.6, y, 2.02), (.6, y, 2.02), .014, C, r), both(lambda s: tup((s * .6, y, 1.86), (s * .6, y, 2.02), .014, C, r))) for y in (-1.8, -.9, 0, 1.0)]
    for x, c, c2 in ((-.30, 0x1f9ab0, 0xfff0d0), (.02, 0xffc830, 0xe8503c)): kure((x, -.45, 2.10), 1.0, mat("sörf%x" % c, c, .25, coat=1), (.20, 1.35, .045), r, 24); box(x - .02, x + .02, -1.7, .85, 2.13, 2.15, mat("şer%x" % c2, c2, .4), .004, parent=r)
    box(.26, .56, -1.5, -.7, 2.04, 2.22, mat("bavul", 0x9a5a2c, .6), .03, parent=r); both(lambda s: [wheel(s * .90, -1.30, .345, .22, G, r, ("block", "chr", 10)), wheel(s * .90, 1.45, .345, .22, G, r, ("block", "chr", 10), True)]); return r

def tulpar(col, G): # 80'lerin tek kişilik formulası, siyah ve altın
    r = empty(); P = mat("boya", col, .2, coat=1); Y = mat("altın", 0xe0b04a, .28, metal=.8); S = G["sat"]
    st = [[-1.35, .30, .20, .40, .24, .62, .18, .70], [-.9, .16, .32, .38, .36, .70, .24, .96], [-.35, .12, .36, .36, .40, .66, .32, .84], [.2, .12, .36, .34, .39, .58, .33, .62], [.9, .14, .28, .30, .31, .46, .24, .52], [1.9, .18, .17, .26, .19, .32, .14, .35], [2.35, .20, .12, .25, .13, .28, .10, .30]]
    def f(x, y, z, u):
        if -.34 < y < .30 and x < .24 and u > .72: return None
        return 1 if .30 < u < .36 and y > -.9 else 0
    shell(st, body_prof, [], f, [P, Y], r, flare=0, ny=300, nk=110)
    box(-.30, .30, -.40, .32, .14, .20, G["blk"], .01, parent=r); both(lambda s: [sb(s, .36, .84, -.95, .38, .13, .50, P, .07, parent=r), sb(s, .42, .78, .36, .41, .18, .45, G["blk"], .03, parent=r), sb(s, .835, .85, -.88, .30, .36, .375, Y, .003, parent=r), sb(s, .835, .85, -.88, .30, .20, .21, Y, .003, parent=r), sb(s, .38, .82, -.90, .34, .498, .508, Y, .002, parent=r) if 0 else None])
    box(-.95, .95, -1.1, .4, .08, .12, S, .01, parent=r); surucu(0, -.18, .50, r, None, mat("kask", 0xf4c020, .2, coat=1), .95); box(-.10, .10, -.10, -.06, .83, .88, G["gls"], .01, parent=r)
    lathe([(.10, 0), (.12, -.02), (.10, -.30), (.05, -.5)], P, 24, (0, -.38, .98), "y", r); lathe([(.085, .01), (0, -.06)], G["blk"], 20, (0, -.38, .98), "y", r)
    box(-.34, .34, -1.75, -1.1, .22, .44, G["blk"], .03, parent=r); [tup((x, -1.0, .58), (x * 1.7, -1.86, .50), .035, G["chr"], r) for x in (-.12, .12)]; [lathe([(.06, 0), (.045, 0), (.04, .1)], G["chr"], 20, (x * 1.7, -1.88, .50), "y", r) for x in (-.12, .12)]
    box(-.72, .72, -2.04, -1.62, .98, 1.01, P, .012, (.16, 0, 0), r); box(-.72, .72, -2.12, -1.96, 1.05, 1.075, P, .01, (.5, 0, 0), r); both(lambda s: [sb(s, .71, .735, -2.14, -1.55, .66, 1.14, P, .012, parent=r), sb(s, .735, .742, -2.10, -1.60, 1.08, 1.10, Y, .002, parent=r), sb(s, .735, .742, -2.10, -1.60, .70, .72, Y, .002, parent=r), sb(s, .10, .125, -1.95, -1.6, .44, .99, S, .006, parent=r)])
    box(-.70, .70, -2.10, -2.085, .96, 1.07, P, .004, parent=r); text("T U L P A R", .115, (0, -2.108, 1.012), (PI2, 0, 0), mat("altın yazı", 0xffcc50, .4, emit=.8), .004, r); box(-.05, .05, -1.90, -1.86, .30, .40, G["led"], .01, parent=r); box(-.44, .44, -1.86, -1.5, .12, .30, S, .01, parent=r); [box(x - .008, x + .008, -2.0, -1.5, .10, .30, G["blk"], .003, parent=r) for x in (-.4, -.24, -.08, .08, .24, .4)]; plate(-1.89, .235, G, r, "08 TLP 86") if 0 else None
    box(-.88, .88, 2.05, 2.42, .13, .16, P, .008, (-.1, 0, 0), r); both(lambda s: [sb(s, .87, .89, 2.0, 2.46, .10, .32, P, .008, parent=r), [tup((s * .30, y0, z), (s * .82, y1, z2), .016, S, r) for y0, y1, z, z2 in ((-1.3, -1.5, .5, .42), (-1.6, -1.5, .28, .26), (1.1, 1.35, .42, .40), (1.6, 1.35, .30, .24))]])
    both(lambda s: [wheel(s * 1.04, -1.5, .355, .42, G, r, ("mesh", "gold", 9)), wheel(s * .99, 1.35, .31, .29, G, r, ("mesh", "gold", 9), True)]); return r

def kulhan(col, G): # alevli hot rod, motoru açıkta
    r = empty(); P = mat("boya", col, .15, metal=.35, coat=1); C = G["chr"]; F1 = mat("alev", 0xff8a10, .3, coat=1); F2 = mat("alev sarı", 0xffd83c, .3, coat=1); A = []
    st = [[-1.42, .50, .44, .66, .52, .92, .46, 1.0], [-1.30, .36, .56, .62, .64, 1.0, .60, 1.08], [-.7, .32, .58, .60, .67, 1.02, .645, 1.08], [.35, .32, .52, .60, .60, 1.0, .57, 1.06], [.50, .34, .48, .60, .56, .98, .53, 1.04]]
    shell(st, body_prof, A, lambda x, y, z, u: 1 if x > .4 and (abs(y - .30) < .008 or abs(y + .55) < .008) and z > .36 else 0, [P, G["sat"]], r, flare=0, ny=240, nk=110)
    h = [[-1.28, .58, 1.04, .46, 1.20], [-1.05, .62, 1.05, .50, 1.38], [-.7, .635, 1.05, .525, 1.43], [.05, .60, 1.04, .50, 1.43], [.42, .55, 1.02, .47, 1.34], [.50, .54, 1.02, .47, 1.10]]
    shell(h, house_prof, [], lambda x, y, z, u: (1 if x < .36 and 1.17 < z < 1.33 else 0) if y < -1.0 else 1 if u <= .5 and 1.12 < z < 1.34 and -.50 < y < .30 or y > .43 and 1.1 < z < 1.32 else 0, [P, G["gls"]], r, ny=200, nk=80)
    box(-.34, .34, -1.305, -1.20, 1.16, 1.32, G["gls"], .04, (-.45, 0, 0), r)
    box(-.30, .30, .5, 1.72, .36, .48, G["blk"], .03, parent=r); box(-.24, .24, .58, 1.28, .48, .86, mat("motor", 0x5a5c64, .4, metal=.8), .03, parent=r); both(lambda s: [sb(s, .16, .34, .60, 1.26, .74, .88, C, .03, (0, s * .5, 0), r), [tup((s * .30, .68 + i * .17, .76), (s * .62, .60 + i * .17, .56), .032, C, r) for i in range(4)], tup((s * .66, 1.14, .50), (s * .74, -.75, .40), .058, C, r), lathe([(.075, 0), (.058, .02), (.05, .12)], C, 20, (s * .745, -.80, .40), "y", r)])
    [lathe([(.05, 0), (.075, .10), (.085, .16), (.06, .16)], C, 20, (x, y, .92), "z", r) for x in (-.09, .09) for y in (.72, .92, 1.12)]; box(-.36, .36, 1.50, 1.60, .44, 1.02, C, .05, parent=r); box(-.29, .29, 1.60, 1.625, .50, .96, G["blk"], .02, parent=r); [box(x - .008, x + .008, 1.62, 1.635, .50, .96, C, .002, parent=r) for x in (-.2, -.1, 0, .1, .2)]
    rnd = random.Random(3); V = []; F = []; I = [] # yanlara sürülmüş alevler
    for s in (-1, 1):
        for m, kk in ((0, 1.0), (1, .62)):
            for i in range(6):
                z0 = .50 + i * .085; L = (.95, 1.25, .85, 1.3, 1.0, .75)[i] * kk; n = len(V); N2 = 12; zo = math.sin(i * 2.1) * .03
                for j in range(N2 + 1):
                    t = j / N2; y = .50 - t * L; w = .052 * kk ** .5 * (1 - t) ** .7 * (1 + .25 * math.sin(t * 7 + i)); z = z0 + zo * t + .035 * math.sin(t * 5 + i); b = float(np.interp(y, [-1.42, -1.3, -.7, .35, .5], [.52, .64, .67, .60, .56])); sh = lambda zz: b - abs(zz - .66) * (.08 if zz < .66 else .07)
                    V += [(s * (sh(z - w) + .03 + .006 * m), y, z - w), (s * (sh(z + w) + .03 + .006 * m), y, z + w)]
                for j in range(N2): a = n + j * 2; F.append((a, a + 1, a + 3, a + 2)); I.append(m)
    mesh("alev", V, F, [F1, F2], I, True, r)
    lathe([(0, 0), (.16, 0), (.17, .03), (.17, .93), (.16, .96), (0, .96)], C, 28, (-.48, -1.60, .78), "x", r); both(lambda s: [yuvarlak(s * .36, -1.46, .96, .062, G["led"], C, r), tup((s * .3, -1.3, .56), (s * .3, -1.58, .62), .025, C, r), yuvarlak(s * .48, 1.56, .82, .11, G["wht"], C, r, 1), lathe([(0, -.14), (.08, -.1), (.13, 0)], C, 24, (s * .48, 1.57, .82), "y", r), tup((s * .3, 1.5, .7), (s * .48, 1.5, .76), .02, C, r)])
    plate(-1.56, .53, G, r, "01 KH 1932"); box(-.9, .9, -1.16, -1.04, .34, .46, G["blk"], .03, parent=r); tup((-.8, 1.55, .36), (.8, 1.55, .36), .03, C, r); text("KÜLHAN", .10, (0, -1.775, .78), (PI2, 0, 0), G["ink"], .004, r)
    both(lambda s: [wheel(s * 1.02, -1.10, .45, .40, G, r, ("spoke", "chr", 5)), wheel(s * .90, 1.55, .335, .20, G, r, ("spoke", "chr", 5), True)]); return r

def simsek(col, G): # elektrikli, katlanmış çelik gibi
    r = empty(); P = mat("çelik", col, .32, metal=.7); K = mat("siyah cam", 0x0a0e16, .06, coat=1); S = G["sat"]; R = mat("kırmızı ışık", 0xff1830, .3, emit=4); W = mat("beyaz ışık", 0xd8f4ff, .3, emit=4); E = mat("turkuaz ışık", 0x28e0ff, .3, emit=3.5)
    # yarım kesitler: alt, etek, bel, cam altı, tavan
    Y = [-2.30, -1.95, -.35, .55, 1.55, 2.30]; Q = [[(.72, .46), (.90, .56), (.94, .84), (.80, 1.04), (.64, 1.08)], [(.80, .24), (.98, .52), (.99, .86), (.80, 1.10), (.60, 1.14)], [(.82, .18), (.96, .50), (.97, .84), (.72, 1.16), (.52, 1.34)], [(.82, .18), (.96, .48), (.96, .80), (.74, 1.04), (.50, 1.24)], [(.80, .18), (.97, .46), (.95, .72), (.76, .82), (.56, .86)], [(.62, .28), (.84, .42), (.84, .54), (.66, .60), (.44, .61)]]
    V = []; F = []; I = []; n = 5
    for s in (1, -1): V += [(s * x, y, z) for y, q in zip(Y, Q) for x, z in q]
    b = len(Y) * n
    for i in range(len(Y) - 1):
        for s in (0, 1):
            for k in range(n - 1): a = s * b + i * n + k; f = (a, a + n, a + n + 1, a + 1); F.append(f[::-1] if s else f); I.append(1 if k == 3 and 0 < i < 4 or k == 2 and i in (1, 2) else 2 if k == 0 else 0)
        a = i * n + 4; F.append((a, a + n, a + n + b, a + b)); I.append(1 if 1 <= i <= 3 else 0); a = i * n; F.append((a, a + b, a + n + b, a + n)); I.append(2)
    for i in (0, len(Y) - 1): f = [i * n + k for k in range(n)] + [b + i * n + k for k in range(n - 1, -1, -1)]; F.append(f if i else f[::-1]); I.append(0)
    o = mesh("govde", V, F, [P, K, S], I, False, r); bevel(o, .012, 2)
    box(-.80, .80, -2.325, -2.26, .66, .94, K, .02, parent=r); [box(x0, x1, -2.345, -2.30, z0, z1, R, .004, parent=r) for x0, x1, z0, z1 in ((-.80, .80, .925, .95), (-.80, -.775, .66, .94), (.775, .80, .66, .94), (-.80, -.34, .655, .68), (.34, .80, .655, .68))]
    text("Ş İ M Ş E K", .13, (0, -2.335, .80), (PI2, 0, 0), W, .003, r); plate(-2.365, .37, G, r, "06 ŞM 2027"); box(-.74, .74, -2.34, -1.9, .24, .46, G["blk"], .02, parent=r); [box(x - .01, x + .01, -2.36, -1.9, .22, .44, S, .003, parent=r) for x in (-.5, -.25, 0, .25, .5)]; box(-.5, .5, -2.35, -2.33, .485, .50, E, .003, parent=r)
    box(-.84, .84, 2.27, 2.325, .525, .545, W, .004, parent=r); plate(2.32, .42, G, r, "06 ŞM 2027", True)
    both(lambda s: [sb(s, .955, .985, -1.0, .95, .26, .275, E, .003, parent=r), sb(s, .86, 1.04, .50, .60, .90, .935, S, .01, parent=r), [[lathe([(.44, -s * .06), (.44, s * .035), (.385, s * .035), (.385, -s * .06)], S, 8, (s * .955, y, .37), "x", r)] for y in (-1.42, 1.46)], wheel(s * .99, -1.42, .375, .30, G, r, ("fan", "dkr", 7)), wheel(s * .985, 1.46, .375, .27, G, r, ("fan", "dkr", 7), True), [halka(s * .985, y, .375, .235, .25, s * .012, E, r, "x", 36) for y in (-1.42, 1.46)]]); return r

# ---- Türkiye'nin eski arabaları: tanıdık hatlar, marka amblemi yok
def uchacim(col, G, yb, yf, w, belt, kuyruk, burun, A, cam, tav, ru, kapi, direk, serit=None, R=.385, flare=.012, metal=.15):
    """üç hacimli gövde. cam: arka cam dibi, tavan arkası, tavan önü, ön cam dibi"""
    r = empty(); P = mat("boya", col, .28, metal=metal, coat=1); c0, c1, c2, c3 = cam
    st = [[yb, .40, w - .05, .60, w - .01, kuyruk - .05, w - .03, kuyruk - .015], [yb + .08, .29, w - .02, .57, w + .015, kuyruk - .02, w - .015, kuyruk + .015], [c0 - .05, .2, w, .55, w + .025, (belt + kuyruk) / 2, w - .002, (belt + kuyruk) / 2 + .03], [(c0 + c3) / 2, .18, w, .55, w + .02, belt - .02, w, belt + .01], [c3, .18, w, .55, w + .02, belt - .04, w - .005, belt - .005], [yf - .16, .24, w - .01, .54, w + .01, burun, w - .02, burun + .045], [yf, .32, w - .05, .52, w - .02, burun - .06, w - .06, burun - .015]]
    def f(x, y, z, u):
        if z < .25 or x > .7 and any(abs(y - q) < .008 for q in kapi) and z > .3: return 1
        if x < w - .05 and (abs(y - c3 + .03) < .008 and z > .7 or abs(y - c0 + .07) < .008 and z > .75): return 1
        return serit(x, y, z) if serit and x > .7 else 0
    shell(st, body_prof, A, f, [P, G["sat"], G["chr"], mat("krem", 0xf6ecd4, .35, coat=1)], r, flare=flare, R=R)
    h = [[c0, w - .09, belt + .02, ru + .08, belt + .05], [c1, w - .05, belt + .01, ru + .005, tav - .035], [c1 + .22, w - .045, belt, ru, tav], [c2 - .28, w - .05, belt - .01, ru, tav], [c2, w - .06, belt - .02, ru + .01, tav - .045], [c3, w - .12, belt - .03, ru + .08, belt]]
    g = lambda x, y, z, u: 0 if u > .57 and c1 + .05 < y < c2 - .18 or .48 < u <= .57 else (0 if any(abs(y - q) < .03 for q in direk) or y < c1 - .10 or y > c3 - .22 else 1) if u <= .48 else 1
    shell(h, house_prof, [], g, [P, G["gls"]], r, ny=260, nk=80); return r, P
def ayna(s, w, y, z, m, r): sb(s, w - .02, w + .13, y, y + .11, z, z + .09, m, .025, parent=r)
def egzoz(x, y, z, G, r, rr=.032): lathe([(rr * .75, .14), (rr, .14), (rr, 0), (rr * .8, 0), (rr * .75, .1)], G["chr"], 18, (x, y, z), "y", r)

def sahin(col, G): # mahallenin kralı: basık, filmli, arkası yazılı
    w = .86; r, P = uchacim(col, G, -2.12, 2.10, w, .92, .93, .78, [(-1.28, .33), (1.30, .33)], (-1.42, -1.12, .46, .98), 1.37, .64, (.84, -.16, -1.0), (-.16, -1.02), lambda x, y, z: 1 if .565 < z < .625 else 0)
    B = G["blk"]; box(-.845, .845, -2.165, -2.08, .655, .885, G["sat"], .015, parent=r)
    both(lambda s: [[sb(s, a, b, -2.185, -2.13, .675, .865, G[k], .01, parent=r) for a, b, k in ((.30, .42, "wht" if 0 else "plt"), (.43, .68, "ledd"), (.69, .835, "amb"))], sb(s, .45, .66, -2.192, -2.17, .775, .85, G["led"], .008, parent=r), ayna(s, w, .58, .92, B, r)])
    plate(-2.18, .765, G, r, "08 ŞHN 31"); box(-.88, .88, -2.28, -2.08, .44, .60, B, .03, parent=r); box(-.80, .80, -2.24, -1.9, .22, .44, P, .03, parent=r); [egzoz(x, -2.31, .29, G, r, .045) for x in (.46, .58)]
    box(-.80, .80, -2.16, -1.92, 1.0, 1.025, P, .01, (.16, 0, 0), r); both(lambda s: sb(s, .60, .64, -2.08, -1.98, .93, 1.01, P, .008, parent=r))
    text("ŞAHİN", .15, (0, -1.335, 1.16), (PI2 - .72, 0, 0), mat("yazı beyaz", 0xffffff, .5, emit=.6), .001, r)
    box(-.80, .80, 2.08, 2.135, .53, .76, B, .02, parent=r); both(lambda s: [sb(s, .42, .78, 2.10, 2.155, .56, .74, G["chr"], .015, parent=r), sb(s, .44, .76, 2.13, 2.165, .575, .725, G["wht"], .012, parent=r)]); [box(-.38, .38, 2.13, 2.145, .56 + i * .04, .575 + i * .04, G["sat"], .002, parent=r) for i in range(5)]
    box(-.88, .88, 2.02, 2.24, .36, .51, B, .03, parent=r); plate(2.25, .43, G, r, "08 ŞHN 31", True); box(-.82, .82, 1.95, 2.2, .18, .36, P, .03, parent=r); both(lambda s: sb(s, .82, .89, -.90, .92, .17, .25, P, .02, parent=r))
    both(lambda s: [wheel(s * .90, y, .325, .25, G, r, ("fan", "rim", 9)) for y in (-1.28, 1.30)]); return r

def toros(col, G): # kuyruğu alçalan, yokuşta yolda bırakmayan
    w = .84; r, P = uchacim(col, G, -2.16, 2.12, w, .94, .80, .70, [(-1.22, .34), (1.34, .34)], (-1.42, -1.04, .46, 1.0), 1.41, .625, (.82, -.20, -.98), (-.20, -.98), lambda x, y, z: 2 if .70 < z < .716 else 0)
    B = G["blk"]; box(-.80, .80, -2.195, -2.12, .57, .765, G["sat"], .015, parent=r)
    both(lambda s: [[sb(s, a, b, -2.212, -2.16, .585, .75, G[k], .01, parent=r) for a, b, k in ((.34, .62, "ledd"), (.63, .79, "amb"))], sb(s, .36, .60, -2.218, -2.20, .675, .735, G["led"], .008, parent=r), ayna(s, w, .58, .94, G["chr"], r)])
    plate(-2.21, .665, G, r, "08 TRS 12"); box(-.87, .87, -2.31, -2.12, .40, .54, B, .03, parent=r); box(-.875, .875, -2.318, -2.30, .46, .48, G["chr"], .004, parent=r); box(-.74, .74, -2.25, -1.9, .24, .40, B, .02, parent=r); egzoz(-.5, -2.33, .30, G, r)
    # tavanda halı ve çuvalla köy yükü
    both(lambda s: tup((s * .52, -.82, 1.455), (s * .52, .18, 1.455), .014, G["chr"], r)); [tup((-.56, y, 1.455), (.56, y, 1.455), .013, G["chr"], r) for y in (-.78, -.32, .14)]
    for j, (y, z, rr, L) in enumerate(((-.60, 1.585, .12, .50), (-.34, 1.575, .11, .46), (-.47, 1.765, .095, .42))): # rulo kilimler
        n = 15
        for i in range(n): c = ((0xa82a2a, 0xf0c860, 0xa82a2a, 0x203a70, 0xf4ecd8), (0x26406e, 0xf4ecd8, 0x26406e, 0xc8402c, 0xf0c860), (0x2c6a4a, 0xf0c860, 0xf4ecd8, 0x2c6a4a, 0xa82a2a))[j][i % 5]; q = 2 * L / n; lathe([(rr, 0), (rr, q)], mat("kilim%x" % c, c, .95), 22, (-L + i * q, y, z), "x", r)
        both(lambda s: [lathe([(rr, 0), (rr * .2, s * .004), (0, s * .004)], mat("kilim içi", 0xd8c8a0, .95), 22, (s * L, y, z), "x", r), sb(s, .30, .33, y - rr - .006, y + rr + .006, z - .02, z + .02, G["blk"], .004, parent=r)])
    box(-.42, .42, -.14, .20, 1.47, 1.72, mat("tahta bavul", 0x8a5a30, .7), .02, parent=r); [box(x - .02, x + .02, -.15, .21, 1.465, 1.726, G["chr"], .004, parent=r) for x in (-.3, .3)]
    box(-.78, .78, 2.095, 2.15, .49, .68, B, .02, parent=r); both(lambda s: [sb(s, .44, .76, 2.13, 2.17, .505, .665, G["chr"], .02, parent=r), sb(s, .455, .745, 2.15, 2.18, .52, .65, G["wht"], .015, parent=r)]); [box(-.40, .40, 2.145, 2.158, .505 + i * .045, .52 + i * .045, G["chr"], .002, parent=r) for i in range(4)]
    box(-.86, .86, 2.04, 2.27, .33, .46, B, .03, parent=r); plate(2.28, .40, G, r, "08 TRS 12", True); both(lambda s: [wheel(s * .87, y, .335, .22, G, r, ("block", "rim", 8)) for y in (-1.22, 1.34)]); return r

def anadol(col, G): # fiber gövdeli, iki kapılı; öküz ısırığı efsanesiyle
    w = .83; r, P = uchacim(col, G, -2.06, 2.02, w, .93, .92, .84, [(-1.22, .34), (1.26, .34)], (-1.30, -1.06, .36, .84), 1.42, .63, (.74, -.46), (-.50,), lambda x, y, z: 3 if z > .79 and z < .90 else 2 if .775 < z < .79 else 0, metal=0)
    C = G["chr"]; K = mat("krem", 0xf6ecd4, .35, coat=1); box(-.60, .60, -1.02, .12, 1.415, 1.445, K, .02, parent=r)
    both(lambda s: [sb(s, .60, .80, -2.095, -2.02, .58, .88, C, .03, parent=r), sb(s, .615, .785, -2.11, -2.06, .73, .865, G["led"], .03, parent=r), sb(s, .615, .785, -2.11, -2.06, .655, .72, G["amb"], .02, parent=r), sb(s, .615, .785, -2.11, -2.06, .595, .645, G["wht"], .02, parent=r), ayna(s, w, .50, .93, C, r), sb(s, .77, .83, -2.05, -1.35, .935, .975, P, .018, (.03, 0, 0), r)])
    box(-.52, .52, -2.085, -2.05, .82, .845, C, .006, parent=r); text("ANADOLU", .095, (0, -2.10, .765), (PI2, 0, 0), K, .004, r); plate(-2.085, .655, G, r, "26 AN 1966"); box(-.86, .86, -2.20, -2.06, .42, .54, C, .045, parent=r); both(lambda s: sb(s, .32, .38, -2.24, -2.1, .38, .60, C, .02, parent=r)); box(-.72, .72, -2.12, -1.9, .25, .42, G["blk"], .02, parent=r); egzoz(.5, -2.24, .30, G, r)
    box(-.76, .76, 2.0, 2.05, .55, .80, G["blk"], .03, parent=r); [box(-.46, .46, 2.04, 2.056, .58 + i * .04, .595 + i * .04, C, .002, parent=r) for i in range(5)]; both(lambda s: [yuvarlak(s * .62, 2.04, .68, .098, G["wht"], C, r, 1), sb(s, .28, .34, 2.02, 2.20, .36, .58, C, .02, parent=r)]); box(-.85, .85, 2.02, 2.16, .38, .50, C, .045, parent=r); plate(2.215, .44, G, r, "26 AN 1966", True)
    Q = mat("fiber", 0xe8dcc0, .9); [kure((.818, 1.66 + d, .80 + e), .05, Q, (.4, 1, 1), r, 14) for d, e in ((0, 0), (.07, .015), (.14, 0), (.035, -.05), (.105, -.05))] # ısırık
    both(lambda s: [wheel(s * .855, y, .33, .20, G, r, ("block", "chr", 12)) for y in (-1.22, 1.26)]); return r

def broadway(col, G): # 90'ların memur arabası, bordo metalik
    w = .85; r, P = uchacim(col, G, -2.06, 2.06, w, .93, .95, .76, [(-1.20, .335), (1.28, .335)], (-1.42, -1.10, .46, .99), 1.40, .64, (.80, -.18, -.96), (-.18, -.98), lambda x, y, z: 1 if .52 < z < .60 else 0, metal=.45)
    B = G["blk"]; both(lambda s: [[sb(s, a, b, -2.10, -2.02, .66, .885, G[k], .015, parent=r) for a, b, k in ((.42, .66, "ledd"), (.665, .83, "amb"))], [sb(s, .43, .65, -2.108, -2.09, .69 + i * .065, .73 + i * .065, G["led"], .006, parent=r) for i in range(3)], ayna(s, w, .58, .93, P, r)])
    box(-.41, .41, -2.085, -2.03, .665, .88, G["sat"], .012, parent=r); plate(-2.10, .735, G, r, "06 BRD 93"); text("BULVAR", .075, (0, -2.095, .838), (PI2, 0, 0), G["plt"], .003, r)
    box(-.88, .88, -2.22, -2.03, .40, .61, B, .04, parent=r); box(-.885, .885, -2.228, -2.21, .50, .515, P, .003, parent=r); box(-.74, .74, -2.15, -1.9, .24, .40, B, .02, parent=r); egzoz(-.52, -2.25, .30, G, r)
    box(-.70, .70, -2.10, -1.93, .985, 1.01, B, .01, (.12, 0, 0), r); [tup((.5, -.9, 1.40), (.62, -1.5, 1.95), .008, B, r)]; box(-.20, .20, -1.20, -1.17, 1.06, 1.075, G["led"], .003, parent=r)
    box(-.80, .80, 2.045, 2.095, .55, .74, B, .02, parent=r); both(lambda s: [sb(s, .46, .80, 2.07, 2.115, .56, .73, G["wht"], .02, parent=r), sb(s, .78, .86, 1.90, 2.10, .57, .72, G["amb"], .015, parent=r)]); [box(-.43, .43, 2.09, 2.104, .565 + i * .055, .59 + i * .055, G["sat"], .003, parent=r) for i in range(3)]
    box(-.88, .88, 2.0, 2.20, .32, .53, B, .05, parent=r); plate(2.21, .43, G, r, "06 BRD 93", True); both(lambda s: [wheel(s * .88, y, .33, .22, G, r, ("fan", "rim", 12)) for y in (-1.20, 1.28)]); return r

def murat(col, G): # Hacı Murat: kromlu, köşeli, arka camda yastık
    w = .83; r, P = uchacim(col, G, -2.04, 2.02, w, .92, .90, .84, [(-1.20, .33), (1.26, .33)], (-1.32, -1.10, .42, .86), 1.41, .645, (.76, -.18, -.96), (-.18, -.96), lambda x, y, z: 2 if .60 < z < .618 else 0, metal=0)
    C = G["chr"]; box(-.80, .80, -2.065, -2.02, .83, .845, C, .004, parent=r)
    both(lambda s: [sb(s, .50, .80, -2.08, -2.0, .60, .80, C, .02, parent=r), sb(s, .515, .65, -2.095, -2.05, .615, .785, G["led"], .015, parent=r), sb(s, .66, .785, -2.095, -2.05, .615, .785, G["amb"], .015, parent=r), ayna(s, w, .50, .92, C, r)])
    plate(-2.07, .69, G, r, "34 HM 124"); text("HACI MURAT", .08, (0, -2.09, .795), (PI2, 0, 0), G["ink"], .004, r); box(-.86, .86, -2.19, -2.05, .42, .53, C, .04, parent=r); both(lambda s: [sb(s, .34, .40, -2.23, -2.1, .38, .60, G["blk"], .02, parent=r)]); box(-.72, .72, -2.12, -1.9, .25, .42, G["blk"], .02, parent=r); egzoz(-.5, -2.22, .30, G, r)
    N = mat("dantel", 0xffffff, .9); [kure((x, -1.30, 1.06), .12, mat("kırlent%x" % c, c, .9), (1.5, .6, .8), r, 16) for x, c in ((-.34, 0xd83a4a), (.34, 0xd83a4a), (0, 0xf0c040))]; text("MAŞALLAH", .105, (0, -1.225, 1.215), (PI2 - .5, 0, 0), N, .001, r); kure((0, .46, 1.16), .03, mat("nazar", 0x1c4ab0, .2), (1, 1, 1), r)
    box(-.76, .76, 2.0, 2.05, .55, .79, G["blk"], .02, parent=r); [box(-.47, .47, 2.04, 2.056, .57 + i * .035, .583 + i * .035, C, .002, parent=r) for i in range(6)]; both(lambda s: yuvarlak(s * .61, 2.045, .67, .10, G["wht"], C, r, 1)); box(-.85, .85, 2.02, 2.16, .38, .49, C, .04, parent=r); plate(2.17, .435, G, r, "34 HM 124", True)
    both(lambda s: tup((s * .5, -.86, 1.47), (s * .5, .10, 1.47), .014, C, r)); [tup((-.55, y, 1.47), (.55, y, 1.47), .012, C, r) for y in (-.8, -.5, -.2, .1)]
    both(lambda s: [wheel(s * .855, y, .325, .20, G, r, ("block", "chr", 10)) for y in (-1.20, 1.26)]); return r

def dolmus_y(col, G): # yarışçı dolmuş
    r = dolmus(col, G); T = mat("püskül", 0xf0c030, .8); T2 = mat("perde", 0xb01c30, .9); W = mat("yazı beyaz", 0xffffff, .5, emit=.5)
    both(lambda s: [[sb(s, .50 + i * .05, .55 + i * .05, -2.815, -2.79, 1.36 - i * .0, 1.86, T2 if i % 2 else T, .01, parent=r) for i in range(5)], sb(s, 1.0, 1.02, -2.5, 2.0, .62, .70, T, .004, parent=r)]); [kure((-.72 + i * .144, -2.82, 1.845), .035, T, (1, .6, 1.4), r, 10) for i in range(11)]
    text("KAPTAN", .22, (0, -2.815, 1.46), (PI2, 0, 0), W, .002, r); box(-.92, .92, -2.95, -2.62, 2.26, 2.30, mat("boya", col, .35, coat=1), .015, (.12, 0, 0), r); both(lambda s: [sb(s, .78, .82, -2.85, -2.7, 2.1, 2.27, G["sat"], .01, parent=r), egzoz(s * .5, -2.92, .40, G, r, .05), tup((s * .3, 1.6, 2.24), (s * .3, 2.0, 2.24), .035, G["chr"], r), lathe([(.035, 0), (.10, .18)], G["chr"], 20, (s * .3, 2.0, 2.24), "y", r)])
    r.scale = (.86,) * 3; return r
def kamyon_y(col, G): # boyalı kasa, branda, ışıklı
    r = kamyon(col, G)
    for o in list(D.objects):
        if o.name.startswith(("cay", "yuk")): D.objects.remove(o)
    K = mat("branda", 0x2c6a4a, .85, noise=(0x265c40, 8, .3)); N = 14; V = [(1.12 * math.cos(a), y, 1.90 + .92 * math.sin(a)) for y in np.linspace(-3.3, 1.2, 10) for a in np.linspace(0, math.pi, N)]; mesh("branda", V, [(i * N + k, i * N + k + 1, (i + 1) * N + k + 1, (i + 1) * N + k) for i in range(9) for k in range(N - 1)] + [tuple(range(N)), tuple(9 * N + k for k in range(N - 1, -1, -1))], K, None, True, r)
    Y = mat("yazı sarı", 0xffd040, .5, emit=.5); text("YAVAŞ GİDERİM", .195, (0, -3.33, 2.42), (PI2, 0, 0), Y, .002, r); text("GÖNÜL ALIRIM", .195, (0, -3.33, 2.17), (PI2, 0, 0), Y, .002, r)
    for i in range(15): a = math.pi * i / 14; kure((1.13 * math.cos(a), -3.33, 1.92 + .92 * math.sin(a)), .035, (G["led"], G["amb"], mat("yeşil ışık", 0x30ff70, .3, emit=2), mat("mavi ışık", 0x40a0ff, .3, emit=2))[i % 4], (1, 1, 1), r, 10)
    both(lambda s: [lathe([(.03, 0), (.04, .35), (.10, .55)], G["chr"], 20, (s * .5, 1.9, 2.84), "y", r), tup((s * 1.0, 1.25, .8), (s * 1.0, 1.25, 2.75), .06, G["chr"], r)]); r.scale = (.74,) * 3; return r

ADAY = dict(sahin=(sahin, 0xf0f0ec), toros=(toros, 0xc8b48c), anadol=(anadol, 0xc43c24), broadway=(broadway, 0x6a1830), murat=(murat, 0xa4bc7c), dolmus=(dolmus_y, 0x1aa6a0), kamyon=(kamyon_y, 0xc8281e), sahbaz=(sahbaz, 0x7a1024), tosba=(tosba, 0x7cc8b0), pasa=(pasa, 0x1f9aa8), imbat=(imbat, 0x5aaee0), efe=(efe, 0x66763a), gocebe=(gocebe, 0xe8702c), tulpar=(tulpar, 0x0e0e12), kulhan=(kulhan, 0x5a2490), simsek=(simsek, 0xc4ccd6))
if __name__ == "__main__":
    mode, out, *names = sys.argv[1:]; os.makedirs(out, exist_ok=True); t = mode == "test"
    if mode == "oyun": # oyun kareleri: 13 açı, uzun arabalarda geniş kadraj
        for n in names or ADAY:
            if all(os.path.exists(f"{out}/{n}_{i:02d}.png") for i in range(13)): continue
            reset(); G = dict(M(), gls=mat("mat cam", 0x0c1420, .28, spec=.35)); r = ADAY[n][0](ADAY[n][1], G); studio(); wm = {"pasa": 6.6, "kamyon": 6.0, "dolmus": 6.0, "gocebe": 5.8}.get(n, 5.4); setup(round(wm * 72), 302, 20); camera((0, -7.2, CAMH), None, lens=36 * 7.2 / wm, shift=(0, (4.2 / 2 - 1.35 - CAMH) / wm))
            for i in range(-6, 7): r.rotation_euler = (0, 0, -i * .1); render(f"{out}/{n}_{i + 6:02d}.png")
        sys.exit()
    if mode == "kucuk": # eski yarışçıların seçim resmi
        for n in names:
            reset(); G = M(); r = CARS[n][0](CARS[n][1], G); studio(); setup(480, 300, 24); camera((0, -9.5, 2.9), (0, 0, .70), lens=36 * 9.5 / 5.7); r.rotation_euler = (0, 0, -.62); render(f"{out}/{n}_arka.png")
        sys.exit()
    for n in names or ADAY:
        reset(); G = dict(M(), gls=mat('mat cam', 0x0c1420, .28, spec=.35)); r = ADAY[n][0](ADAY[n][1], G); studio(); setup(480 if t else 800, 300 if t else 500, 16 if t else 24)
        uz = {"pasa": 6.5, "kamyon": 6.6, "dolmus": 6.3}.get(n, 5.7); yk = {"efe": .95, "gocebe": .95, "tosba": .95, "dolmus": .98, "kamyon": 1.05}.get(n, .70); yan = {"pasa": 6.3, "kamyon": 6.0, "dolmus": 5.8}.get(n, 5.2)
        for ad, yaw in (("arka", -.62), ("on", math.pi - .6), ("sag", -PI2), ("sol", PI2)): # üç çeyrek arka ve ön, sağ ve sol yan
            if os.path.exists(f"{out}/{n}_{ad}.png") and not t: continue
            y = ad in ("sag", "sol"); setup(*((420, 200) if t else (760, 360)) if y else ((480, 300) if t else (800, 500)), 12 if t else 20 if y else 24); camera((0, -9.5, 1.5 if y else 2.9), (0, 0, yk if not y else .62 if yk < .8 else .82), lens=36 * 9.5 / (yan if y else uz)); r.rotation_euler = (0, 0, yaw); render(f"{out}/{n}_{ad}.png")
        if os.path.exists(f"{out}/{n}_oyun.png") and not t: continue
        ppm = 72; setup(389, 302, 16 if t else 20); camera((0, -7.2, CAMH), None, lens=36 * 7.2 / 5.4, shift=(0, (4.2 / 2 - 1.35 - CAMH) / 5.4)); r.rotation_euler = (0, 0, 0); render(f"{out}/{n}_oyun.png")
