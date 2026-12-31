"""index.html'i durak listesinden üretir"""
TR = open(__import__("os").path.dirname(__import__("os").path.abspath(__file__)) + "/blender/turkiye.txt").read()
D = [ # id, ad, yer, gerçekte, pistte, düğme adı
 ("kanyon", "Cehennem Deresi Kanyonu", "Ardanuç, Artvin", "İlçeye yaklaşık 7 km. Haberlere göre 2,5 km uzunluğunda, 200 m yüksekliğinde.", "Duvarlar yolu sıkıştırır, virajın arkası görünmez. Sonra kanyon açılır ve kayanın üstünde Gevhernik Kalesi çıkar.", "Ardanuç"),
 ("arhavi", "Çifte Köprü", "Arhavi, Artvin", "İki derenin buluştuğu yerde birbirine dik duran, tek kemerli iki taş köprü.", "Yağmur, ıslak asfalt, çay terasları ve kısa, sık virajlar. Köprü düzlüğün sonunda ödül gibi belirir.", "Arhavi"),
 ("coruh", "Çoruh ve Deriner Barajı", "Artvin", "249 m yüksekliğinde, çift eğrilikli bir kemer baraj.", "Bir yan kaya, öbür yan boşluk. Baraja nehirden gelir, tünele girer, göl tarafından çıkarsın.", "Çoruh"),
 ("yedigoller", "Yedigöller", "Bolu", "Ormanın içinde yedi göl. Renkler kasımda en parlak halini alıyor.", "Kayın yaprakları arasında dar bir orman yolu. Işık ağaçların arasından asfalta düşer.", "Yedigöller"),
 ("bogaz", "Boğaz sahil yolu", "Ortaköy, Rumeli Hisarı", "Nisan sonunda erguvanlar yamacı pembeye boyar.", "Sağda deniz, vapurlar ve karşı kıyının yalıları. Ortaköy Camii'nin önünden geçip Rumeli Hisarı'nın dibine varırsın.", "Boğaz sahili"),
 ("kopru", "Boğaz Köprüsü", "Avrupa'dan Asya'ya", "1973'te açıldı. İki kulesinin arası 1.074 m.", "Gün batımında köprü yarışa kapatılır. En hızlı pist bu: uzun düzlük, sonra Asya yakasında üç viraj.", "Boğaz Köprüsü"),
 ("galata", "Galata ve Tarihi Yarımada", "İstanbul", "Galata Kulesi 1348'den kalma, yaklaşık 63 m.", "Gece şehir turu. Kulenin yanından iner, Haliç'i geçer, Sultanahmet ile Ayasofya'nın arasından çıkarsın.", "Galata"),
 ("izmir", "Kordon'dan Alaçatı'ya", "İzmir", "Konak'taki Saat Kulesi 1901'de yapıldı, 25 m.", "Palmiyeli Kordon düzlüğü, Saat Kulesi, sonra taş duvarlı yoldan yel değirmenlerine tırmanış.", "İzmir"),
 ("kas", "Kaş, Kaputaş yolu", "Antalya, D400", "Kaputaş Plajı'na yoldan 187 basamakla iniliyor.", "Falez kenarında art arda keskin virajlar. Aşağıda turkuaz koy ve guletler, yolun sonunda begonvilli evler.", "Kaş"),
 ("kapadokya", "Peribacaları", "Göreme, Nevşehir", "Tüf kayanın üstünde sert taş kalınca bu şekiller ortaya çıkıyor.", "Şafakta geniş ve hızlı kavisler. Havada balonlar, tekerlekten kalkan toz.", "Kapadokya"),
 ("ankara", "Ankara yolları kapalı", "Atakule, Anıtkabir, Ankara Kalesi", "Atakule 125 m, 1989'da açıldı.", "Şehir yarış için trafiğe kapanır. Atakule'nin altından, Anıtkabir'in önünden, en son kalenin eteğinden geçilir.", "Ankara"),
 ("eymir", "Eymir Gölü", "Gölbaşı, Ankara", "ODTÜ arazisinde. Çevresindeki yol 10-11 km.", "Akşamüstü göl kenarı. Kavaklar, iskeleler ve yol kenarından giden bisikletliler.", "Eymir"),
]
PIN = [("kanyon arhavi coruh", "Artvin", 652, 63, 0, -16, "middle"), ("yedigoller", "Yedigöller", 253, 75, 0, -16, "middle"), ("bogaz kopru galata", "İstanbul", 146, 70, 6, -18, "end"), ("izmir", "İzmir", 71, 204, 16, 6, "start"), ("kas", "Kaş", 169, 316, 16, 14, "start"), ("kapadokya", "Kapadokya", 376, 193, 0, 30, "middle"), ("ankara eymir", "Ankara", 297, 128, 16, 6, "start")]
rota = "M" + "L".join(f"{p[2]} {p[3]}" for p in PIN)
opt = lambda L, s: "".join(f'<option value="{a}"{" selected" if a == s else ""}>{b}</option>' for a, b in L)
CARS = [("kirmizi", "Atmaca, kırmızı"), ("turkuaz", "Atmaca, turkuaz"), ("sari", "Boğa, sarı"), ("lacivert", "Boğa, lacivert"), ("beyaz", "Horon, beyaz"), ("turuncu", "Horon, turuncu"), ("gumus", "Lodos, gümüş"), ("yesil", "Lodos, yeşil")]
SIRA = [l[2:].strip().split(": ", 1) for l in open("DURAKLAR.md") if l.startswith("- ")]
html = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>Viraj 08</title>
<meta name="claude:search" content="Viraj 08: Türkiye'yi gezdiren retro araba yarışı. 12 pist: Ardanuç kanyonu, Arhavi Çifte Köprü, Çoruh Deriner Barajı, Yedigöller, İstanbul Boğaz sahili, Boğaz Köprüsü, Galata, İzmir, Kaş Kaputaş, Kapadokya, Ankara, Eymir. Bir veya iki kişilik bölünmüş ekran yarış oynanabilir; motor sesi ve yöresel ve arabesk parçalı 14 şarkılık radyo, rakibe atılan karpuz, çay ve tesbih, benzin ve çay molası, radar, yağmur, araba içi kamera, 12 yarışlık Türkiye Turu ve yarışsız chill modu var. Lotus Turbo Challenge tarzı, Blender ile render alınmış araba sprite'ları.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<!--gh--><meta name="description" content="Türkiye yollarında retro araba yarışı. 12 pist, tek ya da iki kişi, tarayıcıda oynanır.">
<meta property="og:title" content="Viraj 08"><meta property="og:description" content="Türkiye yollarında retro araba yarışı. Tarayıcıda oynanır."><meta property="og:type" content="website"><meta property="og:url" content="https://altuntasch.github.io/viraj-08/"><meta property="og:image" content="https://altuntasch.github.io/viraj-08/kare/paylas.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="kare/simge192.png">
<script>/* telefon doğrudan tam ekran sürüme gider; ?sayfa eklenirse bu sayfada kalır */
if (matchMedia("(pointer: coarse) and (hover: none)").matches && Math.min(screen.width, screen.height) < 600 && !/sayfa/.test(location.search)) location.replace("mobil/");</script><!--/gh-->
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="hero">
  <h1 class="sr">Viraj 08</h1>
  <canvas data-scr="tur" role="img" aria-label="Oyundan canlı görüntü: araba seçili durakta kendi kendine ilerliyor"></canvas>
  <div id="yukleniyor"><label for="yuk">Arabalar ve yollar yükleniyor</label><progress id="yuk" max="14" value="0"></progress></div>
</header>
<main>
<nav id="duraklar" aria-label="Duraklar">
{"".join(f'<button type="button" data-p="{d[0]}" aria-current="{"true" if i == 0 else "false"}"><img src="kare/{d[0]}.webp" alt="" width="320" height="180"><span>{d[5]}</span></button>' for i, d in enumerate(D))}
</nav>
<section class="tur">
  <div id="kartlar">
{"".join(f'''    <article data-p="{d[0]}"{"" if i == 0 else " hidden"}><h2 class="levha">{d[1]}<small>{d[2]}</small></h2><p>{d[4]}</p><p class="ger"><b>Gerçekte:</b> {d[3]}</p><button type="button" data-yaris="{d[0]}">Bu pistte yarış</button></article>
''' for i, d in enumerate(D))}
    <div class="gec"><button id="geri" type="button" disabled>Önceki durak</button><button id="ileri" type="button" disabled>Sonraki durak</button><button id="hareket" type="button" disabled>Hareketi durdur</button></div>
  </div>
  <svg class="harita" viewBox="0 0 792 350" role="group" aria-label="Türkiye haritasında tur rotası"><path class="tr" d="{TR}"/><path class="rota" d="{rota}"/>
{"".join(f'<g class="pin{" on" if i == 0 else ""}" data-p="{p[0]}" tabindex="0" role="button" aria-label="{p[1]}"><circle class="dok" cx="{p[2]}" cy="{p[3]}" r="30"/><circle class="nok" cx="{p[2]}" cy="{p[3]}" r="9"/><text x="{p[2] + p[4]}" y="{p[3] + p[5]}" text-anchor="{p[6]}">{p[1]}</text></g>' for i, p in enumerate(PIN))}</svg>
</section>

<section class="yaris" id="yaris">
  <div class="band head"><h2>Yarış</h2>
    <p>Üç tur, beş rakip, yolda da trafik. Üstünde numara olan yarışçı, olmayan trafik. Depo üç tura yetmez: yeşil levhayı görünce sağdaki cebe gir, araba kendi durur. Çay ocağında sağ ve solla yemeğini seç, nitroyla onayla. Yoldaki kırmızı bohçalardan rakibe atılacak eşya çıkar.</p>
    <div class="ayar">
      <label>Mod<select id="mod"><option value="yaris">Yarış</option><option value="chill">Chill</option></select></label>
      <label>Pist<select id="pist">{opt([(d[0], d[5]) for d in D], "kopru")}</select></label>
      <label>Oyuncu<select id="kisi"><option value="1">Tek kişi</option><option value="2" selected>İki kişi</option></select></label>
      <label>1. araba<select id="a1">{opt(CARS, "kirmizi")}</select></label>
      <label>2. araba<select id="a2">{opt(CARS, "turkuaz")}</select></label>
      <label>Sürüş<select id="surus"><option value="kolay">Kolay</option><option value="normal">Normal</option></select></label>
      <label>Görünüm<select id="gorunum"></select></label>
      <label>Kamera<select id="kamera"><option value="arka">Arkadan</option><option value="ic">Araba içi</option></select></label>
      <button id="basla" type="button" disabled>Yarışı başlat</button>
    </div>
    <details class="turne" id="turne"><summary>Türkiye Turu<span id="tne"></span></summary><div><p>Ardanuç'tan Eymir'e 12 yarış, tek kişi. Puanlar 10, 7, 5, 3, 2, 1. Araban ve rakiplerin tur boyunca aynı kalır, kaldığın yer bu tarayıcıda saklanır.</p><ol id="puanlar" class="tablo" hidden></ol><p class="dugme"><button type="button" id="tcik" disabled>Tura başla</button><button type="button" id="tbas" hidden>Turu baştan başlat</button></p></div></details>
  </div>
  <div id="alan"><canvas data-scr="yaris" tabindex="0" aria-label="Yarış ekranı. Birinci oyuncu A, D ve S; ikinci oyuncu sol, sağ ve aşağı ok tuşlarıyla sürer."></canvas><div class="deste" data-o="0"></div></div>
  <div class="band radyo"><button id="rgeri" type="button">Önceki</button><p><b id="calan">Radyo</b><span id="calan2"></span></p><button id="rileri" type="button">Sonraki</button>
    <details><summary>Radyo ayarı</summary><div><label>Parça<select id="istasyon"></select></label><label>Müzik<input type="range" id="sMuzik" min="0" max="1" step=".05"></label><label>Motor<input type="range" id="sMotor" min="0" max="1" step=".05"></label></div></details></div>
  <div class="band keys"><p id="tus1" hidden><kbd>←</kbd> <kbd>→</kbd> veya <kbd>A</kbd> <kbd>D</kbd> direksiyon, <kbd>↓</kbd> fren, <kbd>boşluk</kbd> nitro, <kbd>E</kbd> veya <kbd>Enter</kbd> eşyayı at</p><p id="tusc" hidden><b>Chill:</b> yarış, benzin ve ceza yok. Tuşa basmazsan araba kendi gider, her turdan sonra sıradaki durağa geçilir. Nitro tuşu tempoyu değiştirir, eşya tuşu korna çalar. Çay ocağında durmak için sağdaki cebe gir.</p><p id="tusa"><b>1. oyuncu</b> <kbd>A</kbd> <kbd>D</kbd> direksiyon, <kbd>S</kbd> fren, <kbd>W</kbd> nitro, <kbd>E</kbd> eşya</p><p id="tus2"><b>2. oyuncu</b> <kbd>←</kbd> <kbd>→</kbd> direksiyon, <kbd>↓</kbd> fren, <kbd>↑</kbd> nitro, <kbd>Enter</kbd> eşya</p><p class="yrs">Gaz otomatik. Nitro zamanla dolar; rakibin arkasında kalmak ve araçları kıl payı geçmek daha çabuk doldurur, ama nitro benzini de yakar. <kbd>C</kbd> kamerayı değiştirir.</p><p class="yrs"><b>Bohçadan çıkanlar:</b> sıcak çay arkandakinin camını kapatır, karpuz ve tesbih arkana düşer, zurna öndekileri kenara kaçırır, kolonya üstündekini temizleyip nitro verir, nazar boncuğu sana gelen ilk şeyi atana geri yollar.</p><p> Telefondaysan <a href="mobil/">Viraj 08 Mobil</a> daha rahat, oyun bütün ekranı kaplıyor.</p><button id="tam" type="button" hidden>Tam ekran</button><p id="durum" role="status"></p></div>
</section>

<section class="garaj band">
  <h2>Garaj</h2>
  <p>80'lerin köşeli hatları, bugünün detayı. Gerçek marka yok, hepsi bize özgü. Tutup döndürebilirsin.</p>
  <div class="cars">
    <figure><canvas data-car="kirmizi" data-a=".6"></canvas><figcaption><b>Atmaca</b>Alçak, kama burunlu, koca kanatlı. Adı Arhavi'nin atmacacılık geleneğinden. Düzlükte en hızlısı.</figcaption></figure>
    <figure><canvas data-car="sari" data-a="3.6"></canvas><figcaption><b>Boğa</b>Köşeli, geniş, çift şeritli. Adı Kafkasör boğalarından. Kalkışta öne fırlar.</figcaption></figure>
    <figure><canvas data-car="beyaz" data-a="2.5"></canvas><figcaption><b>Horon</b>Küçük ralli arabası. Son sürati düşük ama virajda en az savrulan o.</figcaption></figure>
    <figure><canvas data-car="gumus" data-a="5.4"></canvas><figcaption><b>Lodos</b>Boydan boya tek ışık şeridi olan yeni GT. Her işi iyi yapar, hiçbirinde uç değil.</figcaption></figure>
  </div>
  <h3>Yoldaki trafik</h3>
  <div class="cars uc">
    <figure><canvas data-car="dolmus" data-a=".6"></canvas><figcaption><b>Dolmuş</b></figcaption></figure>
    <figure><canvas data-car="taksi" data-a="2.6"></canvas><figcaption><b>Taksi</b></figcaption></figure>
    <figure><canvas data-car="kamyon" data-a="5.6"></canvas><figcaption><b>Çay kamyonu</b></figcaption></figure>
  </div>
</section>
<section class="sirada band"><h2>Sıradaki duraklar</h2>
  <dl>{"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in SIRA)}</dl>
</section>
</main>
<footer class="band"><p>Mekânlar tanınsın diye çizildi; ölçekleri, sıraları ve aralarındaki mesafe yarışa göre değişti.</p>
<p>Bilgilerin kaynakları: <a href="https://www.milliyet.com.tr/galeri/cehennem-deresi-kanyonu-59444">Milliyet</a>, <a href="https://en.wikipedia.org/wiki/Double_Bridge">Double Bridge</a>, <a href="https://www.wikiwand.com/en/articles/Deriner_Dam">Deriner Dam</a>, <a href="https://www.haberturk.com/yedigoller-e-sonbahar-geldi-3823787">Habertürk Yedigöller</a>, <a href="https://www.kgm.gov.tr/SiteCollectionDocuments/KGMdocuments/Bolgeler/1Bolge/BogaziciKoprusuProjeBilgileri.pdf">KGM Boğaziçi Köprüsü</a>, <a href="https://istanbul.ktb.gov.tr/EN-307578/galata-kulesi.html">Galata Kulesi</a>, <a href="https://izmir.ktb.gov.tr/EN-239241/clock-tower.html">İzmir Saat Kulesi</a>, <a href="https://www.ntv.com.tr/n-life/gezi/galeri-kaputas-plajindan-kis-manzaralari,_fIXZr62HEKpZW6zVpCJog">NTV Kaputaş</a>, <a href="https://kureansiklopedi.com/tr/detay/atakule-b3f59">KÜRE Atakule</a>, <a href="https://www.yeniankara.com.tr/ankara/ankarada-bisikletle-ulasimin-en-kolay-oldugu-bolgeler-181751">Yeni Ankara Eymir</a>. Harita çizgisi Natural Earth.</p>
<p>Radyodaki ezgiler bu oyun için yazıldı; yörelerin havasını andırır, var olan türküler değildir.</p></footer>
<script src="engine.js"></script><script src="cars.js"></script><script src="tex.js"></script><script src="yazi.js"></script><script src="scenes.js"></script><script src="gorunum.js"></script><script src="mola.js"></script><script src="kokpit.js"></script><script src="atma.js"></script><script src="chill.js"></script><script src="oyun.js"></script><script src="sezon.js"></script><script src="ses.js"></script><script src="main.js"></script>
</body>
</html>
'''
open("index.html", "w").write(html)
