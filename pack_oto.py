"""Seçilebilir yeni arabaları paketler: python pack_oto.py <oyun kareleri> <kart kareleri>
oto/<id>.js: 13 açı, seçilince yüklenir. kare/o_<id>.webp: seçim listesindeki küçük resim"""
import sys, os, io, base64
from PIL import Image, ImageEnhance
D = os.path.dirname(os.path.abspath(__file__)); od, kd = sys.argv[1:3]
ID = {"dolmus": "dolmus2", "kamyon": "kamyon2"}
YENI = "sahin toros anadol broadway murat dolmus kamyon pasa tosba imbat efe gocebe tulpar kulhan simsek".split()
ESKI = "kirmizi turkuaz sari lacivert beyaz turuncu gumus yesil".split()
def canli(im):
    a = im.getchannel("A"); r = ImageEnhance.Color(im.convert("RGB")).enhance(1.18).point([min(255, max(0, round((v / 255) ** 1.14 * 268))) for v in range(256)] * 3); r.putalpha(a); return r
os.makedirs(D + "/oto", exist_ok=True); top = 0
for n in YENI:
    fr = [f"{od}/{n}_{i:02d}.png" for i in range(13)]
    if not all(map(os.path.exists, fr)): print("eksik", n); continue
    I = [canli(Image.open(f).convert("RGBA")) for f in fr]; w, h = I[0].size
    ust = max(0, min(i.getchannel("A").point(lambda v: 255 if v > 20 else 0).getbbox()[1] for i in I) - 2); I = [i.crop((0, ust, w, h)) for i in I]; h -= ust
    S = Image.new("RGBA", (w, h * 13)); [S.paste(i, (0, k * h)) for k, i in enumerate(I)]; b = io.BytesIO(); S.save(b, "WEBP", quality=80, method=6, alpha_quality=88)
    i = ID.get(n, n); s = f'V_OTO.{i}=[72,1.35,"data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}"];\n'; open(f"{D}/oto/{i}.js", "w").write(s); top += len(s); print(i, w, h, round(len(s) / 1024), "KB")
for n in YENI + ESKI:
    f = next((p for p in (f"{kd}/{n}_arka.png", f"{od}/{n}_arka.png") if os.path.exists(p)), None)
    if not f: print("resim yok", n); continue
    im = canli(Image.open(f).convert("RGBA").resize((480, 300), Image.LANCZOS)); im.save(f"{D}/kare/o_{ID.get(n, n)}.webp", quality=80, method=6)
print("toplam", round(top / 1e6, 2), "MB")
