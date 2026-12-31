# Yerli trafik: modifiyeli, düğün arabası, gurbetçi, tüpçü, koyun kamyoneti, okul servisi, patpat, saman römorku, beton mikseri.  python trafik2.py <test|oyun> <çıktı> [ad...]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from trafik import *
def kure(p, r, m, s=(1, 1, 1), par=None, seg=16):
    o = lathe([(r * math.cos(t), r * math.sin(t)) for t in np.linspace(-PI2, PI2, 10)], m, seg, p, "z", par); o.scale = s; return o
def modifiye(col, G): # basık, spoylerli, arka camı yazılı
    G = dict(G, rim=mat("altın", 0xd8a83c, .25, metal=1)); r = sedan(col, G, "06 DLK 06"); W = G["wht"]; K = mat("neon", 0x38e0ff, .3, emit=5); R = mat("kırmızı şerit", 0xe02030, .4, emit=.4)
    for o in list(r.children):
        if o.type == "FONT" and o.data.body == "MAŞALLAH": o.data.body = "BASMAYIN KIRARIM"; o.data.size = .115
    both(lambda s: sb(s, .56, .62, -1.98, -1.86, .92, 1.18, G["blk"], .01, parent=r)); box(-.82, .82, -2.10, -1.82, 1.17, 1.215, G["blk"], .02, parent=r); both(lambda s: sb(s, .80, .83, -2.14, -1.80, 1.10, 1.27, G["blk"], .01, parent=r)); box(-.3, .3, -2.105, -2.09, 1.18, 1.205, G["led"], .003, parent=r)
    box(-.80, .80, -2.235, -2.19, .20, .235, K, .005, parent=r); both(lambda s: [sb(s, .80, .83, -1.0, 1.0, .18, .205, K, .005, parent=r), sb(s, .835, .86, -1.95, 1.9, .60, .66, R, .002, parent=r)])
    both(lambda s: [lathe([(.075, .0), (.085, .0), (.085, .22), (.065, .22), (.06, .05), (0, .05)], G["chr"], 24, (s * x, -2.34, .30), "y", r) for x in (.42, .60)]); return r
def dugun(col, G): # gelin arabası
    r = sedan(col, G, "EVLENİYORUZ"); K = mat("kurdele", 0xe01830, .35, coat=.5); B = mat("beyaz tül", 0xfff8f4, .6); P = mat("pembe", 0xff8ab0, .6); Y = mat("yaprak", 0x2f7a34, .7); rnd = random.Random(3)
    for o in list(r.children):
        if o.type == "FONT": 
            if o.data.body == "EVLENİYORUZ": o.data.size = .062
            else: o.data.body = "MUTLULUKLAR"; o.data.size = .098
    both(lambda s: [box(*sorted((s * .02, s * .74)), -2.10, -2.03, .955, .985, K, .01, parent=r), box(-.045, .045, -1.12, .2, 1.375, 1.40, K, .008, parent=r)])
    for s in (-1, 1): # koca fiyonk
        o = kure((s * .21, -1.92, 1.09), .17, K, (1.25, .6, .8), r); o.rotation_euler = (0, s * .35, 0); o = box(-.05, .05, -.02, .02, -.12, 0, K, .01, parent=r); o.location = (s * .16, -2.17, .92); o.rotation_euler = (0, s * -.35, 0)
    kure((0, -1.98, 1.08), .085, K, par=r)
    for i in range(46):
        a = rnd.uniform(0, 6.28); d = rnd.uniform(0, 1) ** .5; kure((math.cos(a) * d * .44, -.55 + math.sin(a) * d * .30, 1.40 + (1 - d) * .13), rnd.uniform(.055, .085), rnd.choice((K, B, B, P, Y)), par=r, seg=10)
    for i in range(5): x = -.5 + i * .25; o = lathe([(.05, 0), (.055, .13), (0, .13)], G["chr"], 16, (x, -2.42 - (i % 2) * .16, .10), "y", r); box(x - .006, x + .006, -2.44, -2.2, .12, .13, B, 0, parent=r) # teneke kutular
    both(lambda s: [box(*sorted((s * .79, s * .90)), y - .05, y + .05, .86, .96, K, .03, parent=r) for y in (.1, -.9)]); return r
def gurbetci(col, G): # tavanı yüklü gurbetçi
    r = sedan(col, G, "K LN 061"); ilk = set(r.children); rnd = random.Random(12); C = [mat("valiz", 0x6a3a1c, .6), mat("valiz2", 0x24406a, .5), mat("valiz3", 0x8c1c24, .5), mat("karton", 0xb8895a, .8)]; H = mat("hasır", 0xe8e0d0, .8); M = mat("mavi çul", 0x2a6ac0, .6); Kr = mat("kırmızı çul", 0xd03038, .6); I = mat("ip", 0xf0d060, .7)
    for o in list(r.children):
        if o.type == "FONT" and o.data.body == "MAŞALLAH": o.data.body = "SILA YOLU"; o.data.size = .13
    for y in (-1.02, -.4, .2): box(-.66, .66, y - .02, y + .02, 1.40, 1.44, G["chr"], .01, parent=r)
    both(lambda s: sb(s, .64, .68, -1.08, .26, 1.40, 1.45, G["chr"], .01, parent=r))
    for x0, x1, y0, y1, z0, z1, m in ((-.64, -.06, -1.05, -.3, 1.45, 1.78, C[0]), (.0, .62, -1.08, -.35, 1.45, 1.70, C[1]), (-.6, .05, -.25, .22, 1.45, 1.80, C[3]), (.1, .6, -.3, .2, 1.45, 1.86, C[2]), (.06, .58, -1.0, -.42, 1.70, 1.96, C[3])): box(x0, x1, y0, y1, z0, z1, m, .04, parent=r); box((x0 + x1) / 2 - .02, (x0 + x1) / 2 + .02, y0 - .01, y1 + .01, z0, z1 + .01, I, .005, parent=r)
    box(-.62, .0, -1.0, -.25, 1.79, 2.0, H, .09, parent=r) # çizgili hurç
    for i in range(5): box(-.625, .005, -1.005 + i * .15, -.95 + i * .15, 1.785, 2.006, M if i % 2 else Kr, .05, parent=r)
    o = lathe([(0, 0), (.11, 0), (.11, 1.15), (0, 1.15)], Kr, 20, (-.58, -.7, 2.1), "x", r); lathe([(.112, .2), (.112, .3)], H, 20, (-.58, -.7, 2.1), "x", r); lathe([(.112, .85), (.112, .95)], H, 20, (-.58, -.7, 2.1), "x", r) # halı rulosu
    for o in r.children:
        if o.location.z > 1.5 and o.type == 'MESH' and o not in ilk: o.location.z = 1.44 + (o.location.z - 1.44) * .72; o.scale.z = .72
    return r
def kasali(col, G, pl, yazi, kafes=True): # kamyonet gövdesi, yükü çağıran koyar
    r = empty(); P = mat("boya", col, .4, coat=.7); A = [(-1.5, .36), (1.55, .36)]; K = G["chr"]
    box(-.84, .84, -2.10, .55, .46, .80, P, .04, parent=r); box(-.86, .86, -2.16, -2.06, .50, 1.05, P, .03, parent=r); both(lambda s: sb(s, .82, .90, -2.1, .55, .50, 1.05, P, .03, parent=r))
    if kafes:
        for z in (1.22, 1.44, 1.66): box(-.88, .88, -2.13, -2.09, z, z + .05, K, .01, parent=r); both(lambda s: sb(s, .84, .88, -2.1, .55, z, z + .05, K, .01, parent=r))
        both(lambda s: [sb(s, .83, .89, -2.14, -2.08, 1.0, 1.74, K, .01, parent=r), sb(s, .28, .32, -2.13, -2.09, 1.05, 1.70, K, .01, parent=r)]); both(lambda s: [sb(s, .84, .88, y, y + .05, 1.0, 1.72, K, .01, parent=r) for y in (-1.2, -.3, .5)])
    st = [[.55, .3, .86, .6, .90, 1.02, .88, 1.05], [1.5, .3, .86, .6, .90, 1.0, .88, 1.03], [2.2, .34, .84, .58, .87, .86, .83, .90], [2.4, .40, .78, .56, .82, .78, .76, .82]]
    shell(st, body_prof, A, lambda x, y, z, u: 1 if z < .38 else 0, [P, G["sat"]], r, flare=.02, R=.43, ny=160, nk=100); h = [[.55, .84, 1.02, .70, 1.62], [.75, .85, 1.02, .70, 1.66], [1.25, .84, 1.0, .70, 1.62], [1.85, .78, .98, .72, 1.0]]
    shell(h, house_prof, [], lambda x, y, z, u: 0 if u > .57 and y < 1.3 or .48 < u <= .57 or y > .70 and u <= .48 and y < .74 else 1, [P, G["gls"]], r, ny=120, nk=60)
    text(yazi, .19, (0, -2.168, .80), (PI2, 0, 0), G["ink"] if col > 0xd00000 else G["plt"], .003, r); both(lambda s: [sb(s, .70, .85, -2.19, -2.12, .56, .98, G["ledd"], .015, parent=r), sb(s, .71, .84, -2.2, -2.17, .80, .96, G["led"], .005, parent=r), sb(s, .71, .84, -2.2, -2.17, .60, .74, G["amb"], .005, parent=r)]); box(-.84, .84, -2.26, -2.1, .36, .50, G["blk"], .03, parent=r); plate(-2.27, .43, G, r, pl)
    both(lambda s: [wheel(s * .90, -1.4, .36, .24, G, r, ("block", "rim", 6)), wheel(s * .90, 1.55, .36, .24, G, r, ("block", "rim", 6), True)]); return r
def tupcu(col, G):
    r = kasali(col, G, "35 TÜP 24", "TÜPÇÜ"); T = [mat("tüp mavi", 0x2868c8, .35, coat=.5), mat("tüp gri", 0xb8bcc4, .35, coat=.4), mat("tüp sarı", 0xf0b020, .35, coat=.5)]; V = G["chr"]
    for i in range(5):
        for j in range(8):
            x, y = -.66 + i * .33, -1.92 + j * .32; m = T[(i * 2 + j) % 3]; lathe([(0, 0), (.12, .01), (.145, .06), (.15, .12), (.15, .52), (.13, .60), (.06, .65), (0, .66)], m, 20, (x, y, .82), "z", r); lathe([(.09, .62), (.10, .74), (.085, .74), (.08, .62)], V, 16, (x, y, .82), "z", r)
    H = mat("hoparlör", 0xd8d8d0, .5); lathe([(.05, 0), (.06, -.12), (.17, -.30), (.16, -.30), (0, -.1)], H, 24, (0, .72, 1.80), "y", r); box(-.04, .04, .66, .78, 1.64, 1.78, V, .01, parent=r); return r
def koyunlu(col, G):
    r = kasali(col, G, "25 KY 025", "SÜRÜ VAR"); Y = mat("yün", 0xf2ead8, .95, noise=(0xcfc2a8, 7), bump=.8); K = mat("koyun yüz", 0x2a2220, .8); T = mat("pembe burun", 0xc89080, .7); W = mat("göz", 0xffffff, .3); rnd = random.Random(6)
    for x, y, z, yon in ((-.52, -1.75, 1.18, -1), (.02, -1.80, 1.20, -1), (.54, -1.74, 1.16, -1), (-.3, -1.05, 1.2, 1), (.32, -1.0, 1.24, 1), (-.5, -.3, 1.2, 1), (.1, -.25, 1.22, -1), (.55, -.3, 1.2, 1)):
        for i in range(26): kure((x + rnd.gauss(0, .10), y + .22 + rnd.gauss(0, .17), z + rnd.gauss(0, .11)), rnd.uniform(.09, .13), Y, par=r, seg=10)
        if yon < 0:
            kure((x, y - .13, z + .20), .13, K, (.85, 1.15, 1.25), r); kure((x, y - .06, z + .36), .11, Y, (1.1, 1, .8), r); kure((x, y - .27, z + .13), .055, T, (1, .6, .7), r)
            both(lambda s: [kure((x + s * .06, y - .25, z + .25), .026, W, par=r, seg=8), kure((x + s * .17, y - .09, z + .24), .06, K, (1.4, .6, .6), r)])
    return r
def servis(col, G): # okul servisi
    r = dolmus(col, G); S = mat("lacivert", 0x182a5c, .5); K = mat("dur", 0xe02028, .35, emit=.3)
    for o in list(r.children):
        if o.type != "FONT": continue
        if o.data.body == "ARDANUÇ": o.data.body = "OKUL TAŞITI"
        elif o.data.body.startswith("08"): o.data.body = "34 S 1923"
        elif o.data.body == "MAŞALLAH" or len(o.data.body) > 6: o.data.body = "TAŞIT DUR İŞARETİ"
    lathe([(0, 0), (.20, 0), (.20, -.02), (0, -.025)], K, 8, (-.40, -2.81, 1.06), "y", r); text("DUR", .13, (-.40, -2.845, 1.06), (PI2, 0, 0), G["wht"], .002, r); text("OKUL", .16, (.36, -2.762, 1.06), (PI2, 0, 0), S, .003, r); T = [mat("ten", 0xd8a07a, .7), mat("saç", 0x2a1a12, .8), mat("saç2", 0x7a4a20, .8)]
    for x, m in ((-.46, 1), (.02, 2), (.46, 1)): kure((x, -2.80, 1.48), .115, T[0], (1, .4, 1.15), r); kure((x, -2.795, 1.55), .125, T[m], (1, .4, .8), r) # arka camdan bakan çocuklar
    both(lambda s: [lathe([(0, 0), (.07, 0), (.07, .08), (0, .09)], G["amb"], 16, (s * .7, -2.4, 2.2), "z", r)]); return r
def patpat(col, G): # pancar motorlu köy arabası
    r = empty(); P = mat("boya", col, .5, coat=.3, noise=(0x9a5a20, 3, .2)); K = mat("tahta", 0x9a6a3a, .8, noise=(0x6a4422, 6)); S = mat("şapka", 0xd8b878, .9); T = mat("ten", 0xc08860, .7); W = mat("yelek", 0x3a4a5a, .8); B = mat("gömlek", 0xf0e8dc, .8); Y = mat("ot", 0x4a9a34, .8); K2 = mat("kasa", 0x2a6ad0, .5); D = mat("domates", 0xd83020, .4); rnd = random.Random(4)
    box(-.72, .72, -2.0, .35, .62, .70, P, .02, parent=r)
    for z in (.72, .88, 1.04): box(-.74, .74, -2.04, -1.99, z, z + .12, K, .01, parent=r); both(lambda s: sb(s, .70, .75, -2.0, .35, z, z + .12, K, .01, parent=r))
    both(lambda s: sb(s, .60, .68, -2.07, -2.02, .60, 1.2, P, .01, parent=r)); text("PATPAT 47", .16, (0, -2.05, .94), (PI2, 0, 0), G["plt"], .002, r)
    for i in range(3): # sebze kasaları
        x = -.45 + i * .45; box(x - .2, x + .2, -1.85, -1.3, .74, 1.12, K2, .02, parent=r)
        for k in range(16): kure((x + rnd.uniform(-.15, .15), rnd.uniform(-1.8, -1.35), 1.14 + rnd.uniform(0, .05)), .07, D if i != 1 else Y, par=r, seg=8)
    box(-.32, .32, .1, .4, .72, .98, G["blk"], .03, parent=r); box(-.2, .2, .02, .34, .95, 1.46, W, .10, parent=r); both(lambda s: sb(s, .18, .32, .10, .72, 1.20, 1.32, B, .05, parent=r, rot=(-.2, 0, 0))); kure((0, .18, 1.60), .13, T, (1, 1, 1.15), r); lathe([(.26, 0), (.27, .015), (.14, .05), (.12, .15), (0, .17)], S, 28, (0, .18, 1.66), "z", r)
    box(-.03, .03, .4, 1.9, .55, .64, P, .01, parent=r); box(-.2, .2, 1.3, 1.95, .55, 1.0, mat("motor", 0x2a8a3a, .4), .05, parent=r); lathe([(.05, 0), (.06, .55), (.045, .55)], G["blk"], 14, (.2, 1.5, .95), "z", r); both(lambda s: [sb(s, .22, .27, .55, 1.4, 1.12, 1.16, G["blk"], .01, parent=r, rot=(-.15, 0, 0))])
    both(lambda s: [sb(s, .50, .64, -2.09, -2.04, .60, .70, G["led"], .01, parent=r), wheel(s * .82, -1.15, .36, .2, G, r, ("block", "rim", 6)), wheel(s * .42, 1.7, .32, .16, G, r, ("block", "rim", 6), True)]); plate(-2.08, .55, G, r, "47 PP 47"); return r
def saman(col, G): # saman balyalı römork, önünde traktör
    r = empty(); P = mat("boya", col, .45, coat=.5); B = mat("balya", 0xd8b04a, .95, noise=(0xa87a28, 9), bump=1); I = mat("ip", 0xf04a30, .6); K = mat("tahta", 0x8a5a30, .8); R = mat("reflektör", 0xffd23c, .3, emit=.5); Q = mat("kırmızı r", 0xe02028, .4, emit=.3); rnd = random.Random(9)
    box(-1.15, 1.15, -3.0, 1.2, .78, .92, P, .02, parent=r); box(-1.17, 1.17, -3.05, -2.99, .72, 1.02, P, .02, parent=r); both(lambda s: sb(s, .0, .9, -3.06, -3.03, .80, .94, K, .01, parent=r)) if 0 else None
    for i in range(10): a = -1.1 + i * .22; box(a, a + .22, -3.075, -3.045, .74, .82, R if i % 2 else Q, 0, parent=r)
    for kat in range(4):
        n = 3 if kat < 3 else 2
        for i in range(n):
            for j in range(4):
                w = .77; x = (i - (n - 1) / 2) * w; y = -2.45 + j * 1.05; z = .94 + kat * .47; box(x - w / 2 + .015, x + w / 2 - .015, y - .51, y + .51, z, z + .46, B, .05, parent=r, rot=(0, rnd.uniform(-.03, .03), rnd.uniform(-.05, .05)))
                if j == 0: [box(x + k - .012, x + k + .012, y - .54, y + .5, z - .004, z + .472, I, .004, parent=r) for k in (-.18, .18)]
    V = []; F = []; q = .05
    for i in range(1500): # dağınık saplar
        x = rnd.uniform(-1.15, 1.15); z = rnd.uniform(.95, 2.8); y = -2.99 - rnd.uniform(0, .05); x *= .66 if z > 2.33 else 1; a = rnd.uniform(0, 3.14); u = Vector((math.cos(a), rnd.uniform(-.3, .1), math.sin(a))) * rnd.uniform(.03, .08); v = Vector((-math.sin(a), 0, math.cos(a))) * .006; c = Vector((x, y, z)); n = len(V); V += [c - u - v, c - u + v, c + u + v, c + u - v]; F.append((n, n + 1, n + 2, n + 3))
    mesh("sap", V, F, mat("sap", 0xf0d070, .9), None, False, r)
    both(lambda s: [sb(s, .80, 1.10, -3.09, -3.03, .52, .68, G["ledd"], .02, parent=r), sb(s, .82, .95, -3.10, -3.07, .54, .66, G["led"], .01, parent=r), sb(s, .97, 1.09, -3.10, -3.07, .54, .66, G["amb"], .01, parent=r), wheel(s * 1.02, -1.4, .44, .28, G, r, ("block", "rim", 6))]); plate(-3.08, .60, G, r, "50 SMN 50"); return r
def mikser(col, G): # beton mikseri
    r = empty(); P = mat("boya", col, .4, coat=.6); W = mat("beyaz", 0xf0ece0, .4, coat=.4); D = mat("gri", 0x9a9aa0, .5); R = mat("reflektör", 0xffd23c, .3, emit=.5); Q = mat("kırmızı r", 0xe02028, .4, emit=.3)
    box(-1.1, 1.1, -3.0, 4.0, .85, 1.0, G["blk"], .02, parent=r); e = empty(); e.parent = r; e.location = (0, -2.45, 2.42); e.rotation_euler = (-PI2 - .20, 0, 0) # kazan: ağzı arkada ve yukarıda
    pr = [(.42, 0), (.50, .02), (.95, 1.0), (1.18, 1.9), (1.18, 2.9), (.85, 4.0), (0, 4.1)]; lathe(pr, W, 56, parent=e); lathe([(.42, 0), (.40, .25), (0, .3)], G["blk"], 40, parent=e); lathe([(.43, -.02), (.52, -.02), (.53, .06), (.50, .07)], D, 40, parent=e)
    for k in range(3): # sarmal şeritler
        V = []; F = []; n = 70
        for i in range(n):
            t = i / (n - 1); z = .15 + t * 3.0; q = float(np.interp(z, [p[1] for p in pr[1:]], [p[0] for p in pr[1:]])) + .012; a = k * math.tau / 3 + t * 5.2
            for d in (-.17, .17): V.append((q * math.cos(a + d * .9 / q), q * math.sin(a + d * .9 / q), z))
        F = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)]; o = mesh("serit", V, F, P, None, True, e); m = o.modifiers.new("s", "SOLIDIFY"); m.thickness = .02
    both(lambda s: [sb(s, .55, .66, -2.95, -2.75, 1.0, 2.3, P, .02, parent=r), sb(s, .95, 1.1, 4.0, 4.1, 1.0, 1.5, D, .02, parent=r)]); box(-.42, .42, -3.0, -2.75, 1.72, 1.80, P, .02, parent=r)
    o = box(-.24, .24, -.05, .05, -.95, 0, D, .02, parent=r); o.location = (0, -2.98, 1.45); o.rotation_euler = (.10, 0, 0) # oluk
    both(lambda s: [sb(s, .22, .27, -3.08, -2.92, 1.0, 1.9, P, .01, parent=r)]); text("DÖKÜLÜR", .19, (0, -3.022, .915), (PI2, 0, 0), G["plt"], .002, r); box(-1.12, 1.12, -3.015, -2.96, .82, 1.03, P, .01, parent=r)
    for i in range(12): a = -1.14 + i * .19; box(a, a + .19, -3.03, -2.99, .70, .80, R if i % 2 else Q, 0, parent=r)
    box(-1.1, 1.1, 3.6, 5.2, .9, 2.55, P, .10, parent=r); both(lambda s: [sb(s, .74, 1.1, -3.05, -2.98, .48, .66, G["ledd"], .02, parent=r), sb(s, .76, .91, -3.06, -3.03, .50, .64, G["led"], .01, parent=r), sb(s, .94, 1.08, -3.06, -3.03, .50, .64, G["amb"], .01, parent=r)]); plate(-3.03, .56, G, r, "14 BTN 14")
    for y in (-2.1, -1.0, 3.6): both(lambda s: wheel(s * 1.10, y, .48, .42, G, r, ("block", "rim", 6)))
    return r
T = dict(modifiye=(modifiye, 0x16161c), dugun=(dugun, 0xfaf8f4), gurbetci=(gurbetci, 0x2c6a58), tupcu=(tupcu, 0xe8e4da), koyunlu=(koyunlu, 0x4a7a3a), servis=(servis, 0xf0b418), patpat=(patpat, 0xd8641c), saman=(saman, 0x2a5cae), mikser=(mikser, 0xf07818)); BUYUK = ("servis", "saman", "mikser")
if __name__ == "__main__":
    mode, out, *names = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    for n in names or T:
        reset(); G = M(); r = T[n][0](T[n][1], G); studio(); wm, hm, base, d = (6.4, 4.4, .85, 14) if n in BUYUK else (5.4, 3.35, 1.35, 7.2); ppm = 72; setup(round(wm * ppm), round(hm * ppm), 24)
        camera((0, -d, CAMH), None, lens=36 * d / wm, shift=(0, (hm / 2 - base - CAMH) / wm))
        for i in ((-4, 0) if mode == "test" else range(-6, 7)): r.rotation_euler = (0, 0, -i * .1); render(f"{out}/{n}_{i + 6:02d}.png")
