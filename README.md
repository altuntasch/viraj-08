# Viraj 08

Türkiye'nin yollarında geçen, 90'ların bölünmüş ekran yarışlarını andıran retro araba oyunu. 12 pist, üç turluk yarışlar, tek veya iki kişi, nitro, Şahin'den Toros'a, dolmuştan formulaya 19 araba, yerli araçlarla dolu trafik, rakibe atılan karpuz, çay ve tesbih, benzin ve çay molası, radar, yağmur, araba içi kamera, 12 yarışlık Türkiye Turu, yarışsız chill modu ve yöresine göre çalan radyo. Kütüphane yok, düz JavaScript; görüntü piksel piksel tarayıcıda çiziliyor.

## Oynamak

GitHub Pages açıkken: https://altuntasch.github.io/viraj-08/ (telefon kendiliğinden `mobil/` sürümüne gider; `?sayfa` eklenirse ana sayfada kalır).

Pages'i açmak: depo ayarlarında **Pages**, kaynak **Deploy from a branch**, dal **main**, klasör **/ (root)**.

Bilgisayarda çalıştırmak:

```
sh mobil/topla.sh                                        # sayfaları üretir
python3 -m http.server 8123                              # ana sayfa: http://localhost:8123, mobil: http://localhost:8123/mobil/
python3 -m http.server 8124 -d yayin/mobil               # testlerin kullandığı tek klasörlük mobil
```

Klavye: tek kişide ok tuşları (veya A, D), aşağı ok fren, boşluk nitro. İki kişide birinci oyuncu A, D, S, W; ikinci oyuncu ok tuşları. C kamerayı değiştirir. Eşya: E (birinci oyuncu), Enter (ikinci oyuncu). Chill modunda nitro tuşu tempoyu değiştirir, eşya tuşu korna çalar.

## Dosyalar

| Dosya | Ne yapar |
|---|---|
| `engine.js` | Yol ve sprite çizimi |
| `scenes.js`, `tex.js` | 12 pist ve dokular |
| `gorunum.js` | Görünümler: Piksel, Pastel, Gerçekçi, 1990, Çizgi roman |
| `cars.js` | Araba çizimi, araç listesi |
| `oto.js`, `oto/` | Seçilebilir arabaların adı, huyu; yeni 15 arabanın resimleri seçilince yüklenir |
| `oyun.js` | Sürüş, çarpışma, nitro, rakipler, trafik, gösterge, kumanda |
| `ses.js` | Motor sesi, efektler, 14 parçalık radyo |
| `mola.js` | Benzin, çay ocağı ve yemekler, radar, yağmur |
| `atma.js` | Bohçalar, atılan eşyalar ve etkileri |
| `chill.js` | Chill modu: kendi giden araba, tempo, korna, duraktan durağa geçiş |
| `kokpit.js` | Araba içi kamera: konsol, direksiyon, ayna, tesbih |
| `sezon.js` | Türkiye Turu puan serisi |
| `main.js`, `style.css`, `sayfa.py` | Ana sayfa. `index.html` elle değiştirilmez, `python3 sayfa.py` üretir |
| `mobil/` | Mobil sürüm. `mobil/index.html` dosyasını `mobil/uret.py` üretir |
| `spr.js`, `dokular.js`, `panolar.js`, `araba.js`, `araba2.js`, `trafik.js`, `trafik2.js`, `garaj.js` | Paketlenmiş görseller, elle değiştirilmez |
| `blender/` | Araba, trafik ve yapı modelleri; `blender/render/` çekilmiş kareler |
| `DURAKLAR.md` | Sırada bekleyen duraklar |
| `eski/` | Önceki sürümler |

## Görselleri yeniden paketlemek

Python'da `bpy`, `pillow` ve `numpy` gerekir.

```
node doku.js
python pack.py blender/render/props blender/render/oyun blender/render/garaj
python pack_trafik.py blender/render/trafik              # pack.py'den sonra
python blender/aday.py oyun <klasör>                     # seçilebilir yeni arabalar, 13 açı
python blender/aday.py kart <klasör2>                    # seçim listesinin resimleri
python pack_oto.py <klasör> <klasör2>
```

Bu adım `dev/*.raw` dosyalarını da üretir; ekransız testler onları kullanır.

## Testler

```
node test/denet.js bogaz ankara      # üç ustalıkta yapay sürücü (ZOR=1 ile Normal ayar)
node test/titre.js kas kopru         # titreme ve iç içe geçme ölçümü
node test/hiz.js kas                 # yarış boyunca hız dökümü
node test/yol.js mola                # tarayıcıda yeni haller: mola, sezon, kamera, iki, sayfa, atma, yatay, cift, klavye
node test/chill.js gez               # chill modu: gez, sur, mola, iki, yatay, sayfa
node test/chillsim.js kanyon kas     # chill modunda kendi giden araba çarpıyor mu
node test/pages.js                   # GitHub Pages düzeni; adres verilirse canlı siteyi dener
node test/oto.js dik efe             # araba seçimi: dik, iki, yatay, sayfa, hepsi
node test/otolar.js iyi bogaz,kas    # arabaların dengesi: iyi, orta, acemi
node test/filo.js izmir dugun tupcu modifiye   # araçları yolda yakından dizer
node test/g1.js a bogaz 12           # mobil görüntü ve nitro (Playwright, 8124 açıkken)
node test/m2.js dik                  # dokunma ve kontroller: dik, yatay, iki, yan, kesik, klavye
node test/uyku.js uyku               # ses uyuyunca geri geliyor mu: uyku, tutuk, donuk, sessiz, saat, gizle, sayfa
node test/gorunum.js dik pastel       # görünümü ayarlardan seçip yarıştırır: dik, yatay, iki, sayfa; piksel, pastel, gercek, amiga, cizgi
```
