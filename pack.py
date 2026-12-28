"""Render'ları oyuna paketler.  python pack.py <props> <oyun> <garaj>
dev/sprites.raw+json : node denemeleri için ham piksel ·  spr.js, araba.js, pano.js_ : sayfa için WebP data-URI"""
import sys, os, io, json, base64, glob
from PIL import Image, ImageEnhance, ImageChops
D = os.path.dirname(os.path.abspath(__file__)); pd, od, gd = sys.argv[1:4]
sys.path.insert(0, D + "/blender"); sys.argv = ["x"]; import props
raw = open(D + "/dev/sprites.raw", "wb"); M = {"p": {}, "c": {}}; JP = {}; JC = {}; JG = {}; JB = {}
def uri(im, q): b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6, alpha_quality=88); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def canli(im): a = im.getchannel('A'); r = ImageEnhance.Color(ImageEnhance.Contrast(im.convert('RGB')).enhance(1.0)).enhance(1.18).point([min(255, max(0, round((v / 255) ** 1.14 * 268))) for v in range(256)] * 3); r.putalpha(a); return r
def kenar(im): # gölge tabanındaki belli belirsiz alfayı siler, gölgeyi kadraj kenarında eritir
    w, h = im.size; a = im.getchannel("A"); m = Image.new("L", (w, h)); m.putdata([int(255 * min(1, x / 26, (w - 1 - x) / 26, (h - 1 - y) / 12)) for y in range(h) for x in range(w)])
    q = ImageChops.multiply(a.point([max(0, round((v - 22) * 255 / 233)) for v in range(256)]), m); im.putalpha(ImageChops.composite(a, q, a.point([255 if v > 235 else 0 for v in range(256)]))) if hasattr(ImageChops, "composite") else im.putalpha(Image.composite(a, q, a.point([255 if v > 235 else 0 for v in range(256)]))); return im
def add(im): o = raw.tell(); raw.write(im.tobytes()); return o
def boy(f): c = dict(zip(f.__code__.co_freevars, (x.cell_contents for x in f.__closure__ or ()))); return c["meta"][:3] if "meta" in c else (c["w"], c["h"], c["ppm"])
for n, d in props.P.items():
    d = boy(d)
    f = f"{pd}/{n}.png"
    if not os.path.exists(f): continue
    im = Image.open(f).convert("RGBA"); M["p"][n] = [add(im), *im.size, d[0], d[1]]; JP[n] = [d[0], d[1], uri(im, 80)]
for n in ("ic_konsol", "ic_direksiyon"): # araba içi (blender/icerisi.py)
    im = Image.open(f"{pd}/{n}.png").convert("RGBA"); M["p"][n] = [add(im), *im.size, *im.size]; JP[n] = [*im.size, uri(im, 80)]
CARS = "kirmizi turkuaz sari lacivert beyaz turuncu gumus yesil taksi dolmus kamyon".split()
for n in CARS:
    fr = [f"{od}/{n}_{i:02d}.png" for i in range(13)]
    if not all(map(os.path.exists, fr)): print("eksik araba", n); continue
    I = [canli(Image.open(f).convert("RGBA")) for f in fr]; w, h = I[0].size; off = [add(i) for i in I][0]; b = .85 if n in ("dolmus", "kamyon") else 1.35; M["c"][n] = [off, w, h, 72, b]
    S = Image.new("RGBA", (w, h * 13)); [S.paste(i, (0, k * h)) for k, i in enumerate(I)]; JC[n] = [72, b, uri(S, 80)]
for n in CARS:
    fr = sorted(glob.glob(f"{gd}/{n}_*.png"))
    if len(fr) < 36: continue
    I = [canli(Image.open(f).convert("RGBA")) for f in fr]; I = [kenar(i) for i in I]; w, h = I[0].size; S = Image.new("RGBA", (w * 6, h * 6)); [S.paste(i, (k % 6 * w, k // 6 * h)) for k, i in enumerate(I)]; JG[n] = [w, h, uri(S, 66)]
for f in sorted(glob.glob(D + "/dev/*_g.png")): n = os.path.basename(f)[:-6]; JB[n] = [uri(Image.open(f).convert("RGB"), 84), uri(Image.open(f"{D}/dev/{n}_d.png").convert("RGBA"), 80)]
DK = json.load(open(D + "/dev/doku.json")); JT = {k: [v[2], v[3], uri(Image.open(f"{D}/dev/t_{k}.png").convert("RGB"), 72)] for k, v in DK.items()}
json.dump(M, open(D + "/dev/sprites.json", "w"))
for f, v, o in (("spr", "V_SPR", JP), ("araba", "V_CAR", {k: v for k, v in JC.items() if k in CARS[:4]}), ("araba2", "V_CAR2", {k: v for k, v in JC.items() if k not in CARS[:4]}), ("garaj", "V_GAR", JG), ("panolar", "V_PAN", JB), ("dokular", "V_TEX", JT)):
    s = f"const {v}=" + json.dumps(o, separators=(",", ":")) + ";\n"; open(f"{D}/{f}.js", "w").write(s); print(f, len(o), round(len(s) / 1e6, 2), "MB")
