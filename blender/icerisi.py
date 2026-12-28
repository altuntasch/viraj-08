# Araba içi: ön konsol ve direksiyon. python icerisi.py <çıktı>
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
def limb(p, q, r0, r1, m): d = Vector(q) - Vector(p); o = lathe([(r0, 0), (r1, d.length)], m, 14, p); o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
def isik(): world(0x8ab8e8, 0xfff0dc, 0x3a3440, .8); sun((-.5, .5, 1.1), 2.6, 0xffe4c0, .08); area((0, -2, 1.2), (0, 0, 0), 2, 30, 0xffe8d0)
# konsol: sürücü x=0'da oturur, konsol sağa uzanır (metre)
reset(); isik(); V = mat("konsol", 0x3a333c, .75, noise=(0x2c262e, 40)); K = mat("siyah", 0x121016, .5); A = mat("ahşap", 0x7a4424, .3, coat=1, noise=(0x4a2612, 5)); M = mat("krom", 0xd8dae2, .2, metal=1); W = mat("dantel", 0xfffaf0, .9)
pr = [(-.30, -.34), (-.32, -.05), (-.26, .02), (.0, .05), (.35, .055), (.62, .02)] # y, z kesiti
xs = np.linspace(-1.05, 1.6, 40); VV = [(x, y - .04 * math.cos((x - .3) * 1.6), z) for x in xs for y, z in pr]; n = len(pr); mesh("konsol", VV, [(i * n + k, (i + 1) * n + k, (i + 1) * n + k + 1, i * n + k + 1) for i in range(len(xs) - 1) for k in range(n - 1)], V)
box(-.95, 1.5, -.375, -.34, -.16, -.10, A, .008)
# gösterge siperi
H = [(.27 * math.cos(a), .15 * math.sin(a) ** .7 if math.sin(a) > 0 else 0) for a in np.linspace(0, math.pi, 26)]; v = []
for y in (-.40, -.02): v += [(x * 1.02, y, .015 + z * 1.08) for x, z in H]
mesh("siper", v, [(i, i + 1, 27 + i - 0, 26 + i) for i in range(25)], V); mesh("yüz", [(x * .97, -.33, .01 + z) for x, z in H], [tuple(range(26))], K, None, False)
[lathe([(r - .006, -.004), (r, -.008), (r + .006, 0)], M, 40, (x, -.335, z), "y") for x, z, r in ((-.105, .055, .066), (.075, .055, .066), (.195, .04, .032))]
# orta konsol: radyo ve havalandırma
box(.42, .80, -.41, -.33, -.09, .035, K, .01); box(.45, .77, -.418, -.405, -.035, .015, mat("ekran", 0x5a3408, .3, emit=1.2), .003); [lathe([(0, -.03), (.018, -.03), (.02, 0)], M, 20, (x, -.41, -.065), "y") for x in (.47, .75)]; [box(.52 + i * .042, .55 + i * .042, -.42, -.405, -.075, -.055, V, .003) for i in range(5)]
for x in (.98, 1.26, -.62): box(x - .11, x + .11, -.39, -.33, -.07, .03, K, .01); [box(x - .1, x + .1, -.40, -.385, -.06 + i * .02, -.052 + i * .02, V, .002) for i in range(5)]
# dantel, kolonya, nazar boncuğu
for i in range(15):
    for j in range(5): x = .46 + i * .036; y = -.1 + j * .055; lathe([(.010, .0), (.016, .002), (.010, .004)], W, 12, (x + (j % 2) * .018, y, .062 + .001 * j)) 
[lathe([(.016, .0), (.024, .003), (.016, .005)], W, 14, (.45 + i * .037, -.155, .054)) for i in range(16)]
G = mat("kolonya", 0xe8c83c, .08, coat=1, emit=.12); lathe([(0, 0), (.030, 0), (.032, .01), (.032, .09), (.012, .115), (.012, .13)], G, 26, (.90, .02, .058)); lathe([(.016, .13), (.016, .155), (0, .157)], mat("kapak", 0xd8202c, .4), 18, (.90, .02, .058)); box(.872, .928, -.0165, -.012, .08, .125, W, .001)
for r, c, d in ((.030, 0x1c3ca8, 0), (.021, 0xffffff, .004), (.014, 0x58b0f0, .007), (.007, 0x101018, .010)): lathe([(0, -d - .004), (r, -d - .003), (r, 0)], mat(f"nazar{c:x}", c, .1, coat=1), 30, (.33, -.36, -.005), "y")
setup(1040, 330, 40); camera((.0, -1.05, .30), (.0, .0, .015), lens=30); c = bpy.context.scene.camera; c.data.sensor_width = 36; c.data.shift_x = .16; c.data.lens = 21; c.data.shift_y = -.045; render(f"{out}/konsol.png")
# direksiyon: dümdüz karşıdan, oyunda döndürülür
reset(); isik(); area((-1, -2, 2), (0, 0, 0), 1, 60); D_ = mat("deri", 0x1c181e, .5, noise=(0x2c262e, 60)); M = mat("krom", 0xd8dae2, .22, metal=1); R = mat("kırmızı", 0xd8202c, .4, coat=1)
lathe([(1 + .085 * math.cos(a), .085 * math.sin(a)) for a in np.linspace(0, 6.2832, 20)], D_, 96, (0, 0, 0), "y"); [box(s * .5 - .5, s * .5 + .5, -.05, .05, -.10, .07, M, .03) for s in (-1, 1)]; limb((0, 0, -.1), (0, 0, -.98), .10, .08, M)
for s in (-1, 1): [lathe([(0, -.07), (.028, -.07), (.028, .02)], D_, 16, (s * (.42 + i * .2), 0, -.015), "y") for i in range(3)]
lathe([(0, -.13), (.16, -.125), (.24, -.09), (.27, 0)], D_, 48, (0, 0, 0), "y"); lathe([(0, -.145), (.13, -.14), (.14, -.12)], R, 36, (0, 0, 0), "y"); text("08", .15, (0, -.155, 0), (math.pi / 2, 0, 0), mat("beyaz", 0xfffaf0, .4), .004)
box(-.05, .05, -.1, .1, .93, 1.07, R, .02); setup(300, 300, 40); camera((0, -10, 0), (0, 0, 0), ortho=2.3); render(f"{out}/direksiyon.png")
