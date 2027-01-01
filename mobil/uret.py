"""mobil/index.html üretir (durak listesi sayfa.py ile aynı)"""
import re, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + "/..")
D = re.findall(r'^ \("(\w+)", .*"([^"]+)"\),$', open("sayfa.py").read(), re.M)
M = dict(re.findall(r'(\w+): \["(Sakin|Akıcı|Kalabalık)"', open("oyun.js").read()))
ok = lambda y: f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{"M16 3 5 12l11 9z" if y == "sol" else "M8 3l11 9-11 9z"}"/></svg>'
html = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<!--gh--><base href="../"><!--/gh-->
<title>Viraj 08 Mobil</title>
<meta name="claude:search" content="Viraj 08'in telefonda tam ekran oynanan sürümü. Türkiye'de 12 pistte retro araba yarışı: Artvin, Boğaz, Galata, Ankara, İzmir, Kaş, Kapadokya. Dokunmatik tuşlar veya parmakla çekerek sürüş, dolan nitro, karpuz ve çay atan rakipler, benzin ve çay molası, radar, 19 farklı araba, Şahin, Toros ve dolmuş dahil, 12 yarışlık Türkiye Turu, yarışsız chill modu, araba içi kamera, tek kişi veya aynı telefonda karşılıklı iki kişi, motor sesi, yöresel ve arabesk parçalı radyo. Piksel, pastel, gerçekçi, 1990 ve çizgi roman görünümü.">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<!--gh--><meta name="description" content="Türkiye yollarında retro araba yarışı. 12 pist, tek ya da iki kişi, tarayıcıda oynanır.">
<meta property="og:title" content="Viraj 08"><meta property="og:description" content="Türkiye yollarında retro araba yarışı. Tarayıcıda oynanır."><meta property="og:type" content="website"><meta property="og:url" content="https://altuntasch.github.io/viraj-08/"><meta property="og:image" content="https://altuntasch.github.io/viraj-08/kare/paylas.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="mobil/uygulama.json"><link rel="icon" href="kare/simge192.png"><link rel="apple-touch-icon" href="kare/simge192.png"><meta name="theme-color" content="#0b0a10"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Viraj 08"><meta name="apple-mobile-web-app-status-bar-style" content="black"><!--/gh-->
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="mobil/mobil.css">
</head>
<body class="menude">
<h1 class="sr">Viraj 08</h1>
<div id="sahne">
  <div class="deste ust" data-o="0"></div>
  <canvas id="ekran" tabindex="0" aria-label="Oyun ekranı. Klavyede birinci oyuncu A, D, S; ikinci oyuncu ok tuşları."></canvas>
  <div class="deste alt" data-o="1"></div>
  <div id="ara"><button id="dur" type="button" aria-label="Duraklat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg></button><button id="kanal" type="button" aria-label="Radyo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 2 8 4.5v10.3A3.8 3.8 0 1 0 10.400 18V8.600l6.200-1.400v5.500A3.800 3.800 0 1 0 19 16z"/></svg></button></div>
  <p id="ipucu" hidden></p><b id="say" hidden></b>
</div>
<div id="yukleniyor"><img src="kare/hero.webp" alt=""><div><label for="yuk">Arabalar ve yollar yükleniyor</label><progress id="yuk" max="14" value="0"></progress></div></div>

<section class="panel" id="menu" aria-label="Yarış ayarları" hidden>
  <div class="ic">
    <div class="pistler" id="pistler" role="group" aria-label="Pist seç">{"".join(f'<button type="button" data-p="{a}" aria-pressed="false"><img src="kare/{a}.webp" alt="" width="320" height="180"><span>{b}</span><small>{M[a]}</small></button>' for a, b in D)}</div>
    <div class="ikili" id="kisi" role="group" aria-label="Oyuncu sayısı"><button type="button" data-v="1" aria-pressed="true">Tek kişi</button><button type="button" data-v="2" aria-pressed="false">İki kişi</button></div>
    <div class="arabalar">{"".join(f'<div class="araba" data-k="{k}"{" hidden" if k else ""}><button type="button" data-d="-1" aria-label="Önceki araba">{ok("sol")}</button><canvas width="389" height="200" role="button" tabindex="0" aria-label="Araba listesini aç"></canvas><button type="button" data-d="1" aria-label="Sonraki araba">{ok("sag")}</button><p><b></b><span></span></p><button type="button" class="hepsi">Bütün arabalar</button></div>' for k in (0, 1))}</div>
    <div class="ikili" data-ayar="mod" role="group" aria-label="Mod"><button type="button" data-v="yaris">Yarış</button><button type="button" data-v="chill">Chill</button></div>
    <p id="modne" hidden>Rakip, benzin, ceza yok. Araba kendi gider, durak durak Türkiye'yi gezersin.</p>
    <button id="basla" class="ana" type="button">Yarışı başlat</button>
    <button id="tura" type="button"><b>Türkiye Turu</b><span></span></button>
    <div class="ikili"><button type="button" data-ac="radyo">Radyo</button><button type="button" data-ac="ayar">Ayarlar</button></div>
  </div>
</section>

<section class="panel" id="garaj" aria-labelledby="gb" hidden><div class="ic">
  <div class="ust-sira"><h2 id="gb">Araba seç</h2><button type="button" class="ana" data-kapat>Tamam</button></div>
  <div id="otolar"></div>
</div></section>

<section class="panel" id="radyo" aria-labelledby="rb" hidden><div class="ic">
  <div class="ust-sira"><h2 id="rb">Radyo</h2><button type="button" class="ana" data-kapat>Tamam</button></div>
  <p id="calan" role="status"></p>
  <div id="istasyonlar" role="group" aria-label="Parça seç"></div>
  <label class="kay">Müzik<input type="range" id="sMuzik" min="0" max="1" step=".05"></label>
</div></section>

<section class="panel" id="ayar" aria-labelledby="ab" hidden><div class="ic">
  <div class="ust-sira"><h2 id="ab">Ayarlar</h2><button type="button" class="ana" data-kapat>Tamam</button></div>
  <h3>Görünüm</h3><div class="pistler" id="gorunum" role="group" aria-label="Görünüm seç"></div><p id="gne" role="status"></p>
  <h3>Kamera</h3><div class="ikili" id="kamera"><button type="button" data-v="arka">Arkadan</button><button type="button" data-v="ic">Araba içi</button></div>
  <h3>Sürüş</h3><div class="ikili" data-ayar="surus"><button type="button" data-v="kolay">Kolay</button><button type="button" data-v="normal">Normal</button></div>
  <p>Kolayda araba virajda az savrulur, rakipler son düzlükte biraz yavaşlar, radara ilk yakalanış uyarıyla geçer.</p>
  <label class="kay">Motor ve efekt<input type="range" id="sMotor" min="0" max="1" step=".05"></label>
  <button type="button" id="tam" hidden>Tam ekran</button>
</div></section>

<section class="panel" id="turne" aria-labelledby="tb" hidden><div class="ic">
  <h2 id="tb">Türkiye Turu</h2><p id="tne" role="status"></p>
  <ol id="puanlar" class="tablo" hidden></ol>
  <button type="button" class="ana" id="tcik">Yarışa çık</button>
  <button type="button" id="tbas">Turu baştan başlat</button>
  <button type="button" id="tmenu">Menüye dön</button>
</div></section>

<section class="panel kucuk" id="durak" aria-labelledby="db" hidden><div class="ic">
  <h2 id="db">Mola</h2><p id="sonuc" role="status"></p><ol id="tablo" class="tablo" hidden></ol>
  <button type="button" class="ana" id="devam">Devam et</button>
  <button type="button" id="tekrar">Baştan başla</button>
  <button type="button" id="siradaki">Sonraki pist</button>
  <div class="ikili"><button type="button" data-ac="radyo">Radyo</button><button type="button" data-ac="ayar">Ayarlar</button></div>
  <button type="button" id="menuye">Menüye dön</button>
</div></section>
<script src="engine.js"></script><script src="cars.js"></script><script src="oto.js"></script><script src="tex.js"></script><script src="yazi.js"></script><script src="scenes.js"></script><script src="gorunum.js"></script><script src="mola.js"></script><script src="kokpit.js"></script><script src="atma.js"></script><script src="chill.js"></script><script src="oyun.js"></script><script src="sezon.js"></script><script src="ses.js"></script><script src="mobil/mobil.js"></script>
</body>
</html>
'''
open("mobil/index.html", "w").write(html); print(len(D), "pist")
