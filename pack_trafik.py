"""Trafik araçlarını paketler: python pack_trafik.py <kare klasörü>  (pack.py'den sonra çalışır)
trafik.js her pistte açılır; trafik2.js'teki yerli araçlar pistine göre çözülür, yalnız yolda görünen 9 açı taşınır"""
import sys, os, io, json, base64
from PIL import Image, ImageEnhance
D = os.path.dirname(os.path.abspath(__file__)); od = sys.argv[1]
def uri(im, q): b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6, alpha_quality=88); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def canli(im): a = im.getchannel('A'); r = ImageEnhance.Color(im.convert('RGB')).enhance(1.18).point([min(255, max(0, round((v / 255) ** 1.14 * 268))) for v in range(256)] * 3); r.putalpha(a); return r
M = json.load(open(D + "/dev/sprites.json")); raw = open(D + "/dev/sprites.raw", "ab")
for dosya, ad, a, L in (("trafik", "V_CAR3", 0, "sedan sedan2 sedan3 otobus tir traktor karpuz moto"), ("trafik2", "V_CAR4", 2, "modifiye dugun gurbetci tupcu koyunlu servis patpat saman mikser")):
    J = {}
    for n in L.split():
        I = [canli(Image.open(f"{od}/{n}_{i:02d}.png").convert("RGBA")) for i in range(13)]; w, h = I[0].size; o = raw.tell(); [raw.write(i.tobytes()) for i in I]; b = .85 if h > 300 else 1.35; M["c"][n] = [o, w, h, 72, b]
        K = I[a:13 - a]; S = Image.new("RGBA", (w, h * len(K))); [S.paste(i, (0, k * h)) for k, i in enumerate(K)]; J[n] = [72, b, uri(S, 78)] + ([a] if a else [])
    s = f"const {ad}=" + json.dumps(J, separators=(",", ":")) + ";\n"; open(f"{D}/{dosya}.js", "w").write(s); print(dosya, len(J), round(len(s) / 1e6, 2), "MB")
json.dump(M, open(D + "/dev/sprites.json", "w"))
