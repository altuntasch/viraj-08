"""Trafik araçlarını paketler: python pack_trafik.py <kare klasörü>  (pack.py'den sonra çalışır)"""
import sys, os, io, json, base64
from PIL import Image, ImageEnhance
D = os.path.dirname(os.path.abspath(__file__)); od = sys.argv[1]
def uri(im, q): b = io.BytesIO(); im.save(b, "WEBP", quality=q, method=6, alpha_quality=88); return "data:image/webp;base64," + base64.b64encode(b.getvalue()).decode()
def canli(im): a = im.getchannel('A'); r = ImageEnhance.Color(im.convert('RGB')).enhance(1.18).point([min(255, max(0, round((v / 255) ** 1.14 * 268))) for v in range(256)] * 3); r.putalpha(a); return r
M = json.load(open(D + "/dev/sprites.json")); raw = open(D + "/dev/sprites.raw", "ab"); J = {}
for n in "sedan sedan2 sedan3 otobus tir traktor karpuz moto".split():
    I = [canli(Image.open(f"{od}/{n}_{i:02d}.png").convert("RGBA")) for i in range(13)]; w, h = I[0].size; o = raw.tell(); [raw.write(i.tobytes()) for i in I]; b = .85 if n in ("otobus", "tir", "traktor") else 1.35; M["c"][n] = [o, w, h, 72, b]
    S = Image.new("RGBA", (w, h * 13)); [S.paste(i, (0, k * h)) for k, i in enumerate(I)]; J[n] = [72, b, uri(S, 78)]
json.dump(M, open(D + "/dev/sprites.json", "w")); s = "const V_CAR3=" + json.dumps(J, separators=(",", ":")) + ";\n"; open(D + "/trafik.js", "w").write(s); print("trafik", len(J), round(len(s) / 1e6, 2), "MB")
