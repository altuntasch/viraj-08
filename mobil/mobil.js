// Tam ekran telefon sürümü: menü, dokunmatik tuşlar, radyo
"use strict";
(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], B = document.body.classList, { secim, RENK } = OYUN;
  const AD = { atmaca: ["Atmaca", "Düzlükte en hızlısı"], boga: ["Boğa", "Kalkışta öne fırlar"], horon: ["Horon", "Virajda en az savrulan"], lodos: ["Lodos", "Her işi iyi yapar"] };
  const A = { pist: "bogaz", kisi: 1, a: ["kirmizi", "turkuaz"], surus: "kolay" }; try { Object.assign(A, JSON.parse(localStorage.getItem("viraj-mobil") || "{}")); } catch {} if (!SCENES[A.pist]) A.pist = "bogaz";
  const sakla = () => { try { localStorage.setItem("viraj-mobil", JSON.stringify(A)); } catch {} };
  for (const n of ["touchmove", "gesturestart", "contextmenu", "dblclick", "selectstart"]) document.addEventListener(n, e => { if (n !== "touchmove" || !e.target.closest(".panel")) e.preventDefault(); }, { passive: false });

  await OYUN.yukle(n => { $("#yuk").value = n; });
  const cv = $("#ekran"), E = new OYUN.Screen(cv, { cars: [A.a[0]], ustte: true, logo: { 1: logo(1), 2: logo(1.7) }, tur: 3 }); let durdu = false, yeni = 0;
  const en = () => document.body.clientWidth, boy = () => document.body.clientHeight, dik = () => boy() >= en();
  const yerles = () => { B.toggle("dik", dik()); B.toggle("yatay", !dik()); B.toggle("tek", A.kisi === 1); B.toggle("iki", A.kisi === 2); E.duzen = dik() ? "karsi" : "yan"; E.W = 0; sigdir(); };
  addEventListener("resize", () => { document.documentElement.style.removeProperty("--kes"); yerles(); });
  // sayfayı gösteren uygulama altını kesiyorsa her şey görünen yere çekilir
  new IntersectionObserver(([e]) => { const k = Math.round(e.boundingClientRect.bottom - e.intersectionRect.bottom); if (e.isIntersecting && k > 8 && k < innerHeight * .5) { document.documentElement.style.setProperty("--kes", k + (parseFloat(document.documentElement.style.getPropertyValue("--kes")) || 0) + "px"); yerles(); } }, { threshold: [...Array(41)].map((_, i) => i / 40) }).observe(document.body);

  // ---- menü
  const panel = ad => { for (const p of $$(".panel")) p.hidden = p.id !== ad; sigdir(); };
  // görüntü, panelin boş bıraktığı yere sığar
  const sigdir = () => { const p = $(".panel:not([hidden])"), s = $("#sahne").style, r = p && p.getBoundingClientRect(); s.right = r && !dik() ? r.width + "px" : ""; s.bottom = r && dik() ? Math.min(r.height, boy() - 90) + "px" : ""; if (E.S) { E.size(); E.draw(); } };
  let geri = "menu"; for (const b of $$("[data-ac]")) b.onclick = () => { geri = b.closest(".panel").id; panel(b.dataset.ac); }; for (const b of $$("[data-kapat]")) b.onclick = () => geri === "yaris" ? don() : panel(geri);
  const gez = async () => { const k = ++yeni; E.mod = "gezi"; E.cars = [A.a[0]]; E.a = { kanyon: 170, arhavi: 66, coruh: 84, yedigoller: 60, bogaz: 60, kopru: 20, galata: 70, izmir: 100, kas: 48, kapadokya: 4, ankara: 30, eymir: 60 }[A.pist]; E.b = E.a + 130; E.gezdi = false; E.kur(); if (await E.use(A.pist) && k === yeni) { E.size(); E.draw(); } };
  const pistler = $$("#pistler button"), tazele = kaydir => {
    for (const b of pistler) { const s = b.dataset.p === A.pist; b.setAttribute("aria-pressed", s); if (s && kaydir) $("#pistler").scrollLeft = b.offsetLeft - 18; }
    for (const b of $$("#kisi button")) b.setAttribute("aria-pressed", +b.dataset.v === A.kisi); $(".arabalar").classList.toggle("cift", A.kisi === 2); $(".araba[data-k='1']").hidden = A.kisi < 2;
    $$(".araba").forEach((e, k) => { const [ad, ne] = AD[CARS[A.a[k]]]; $("b", e).textContent = A.kisi === 2 ? (k + 1) + ". " + ad : ad; $("span", e).textContent = ne; });
    for (const g of $$("[data-ayar]")) for (const b of $$("button", g)) b.setAttribute("aria-pressed", b.dataset.v === A[g.dataset.ayar]); secim.kolay = A.surus === "kolay"; $("#tura span").textContent = SEZON.baslik(Object.fromEntries(pistler.map(b => [b.dataset.p, $("span", b).textContent]))); sakla();
  };
  for (const b of pistler) b.onclick = () => { if (A.pist === b.dataset.p) return; A.pist = b.dataset.p; tazele(); SES.pist(A.pist); gez(); };
  for (const b of $$("#kisi button")) b.onclick = () => { A.kisi = +b.dataset.v; tazele(); yerles(); };
  $$(".araba").forEach((e, k) => { for (const b of $$("button", e)) b.onclick = () => { let i = RENK.indexOf(A.a[k]); do i = (i + +b.dataset.d + 8) % 8; while (A.kisi === 2 && RENK[i] === A.a[1 - k]); A.a[k] = RENK[i]; if (!k) { E.cars = [A.a[0]]; E.P[0].car = A.a[0]; } tazele(); }; });
  for (const g of $$("[data-ayar]")) for (const b of $$("button", g)) b.onclick = () => { A[g.dataset.ayar] = b.dataset.v; tazele(); yerles(); };
  // araba önizlemesi: oyundaki açılar arasında döner
  const vit = $$(".araba canvas").map(c => ({ g: c.getContext("2d"), son: "" })); let aci = 0;
  const vitrin = dt => { aci += dt; const i = Math.round(6 + 5.4 * Math.sin(aci * .7)); vit.forEach((v, k) => { const id = A.a[k], S = CARSPR[id].f[i]; if (v.son === id + i || k && A.kisi < 2) return; v.son = id + i; v.g.clearRect(0, 0, 389, 200); v.g.putImageData(new ImageData(new Uint8ClampedArray(S.d.buffer, S.d.byteOffset, S.w * S.h * 4), S.w, S.h), 0, -36); }); };

  // ---- yarış
  let turda = false; const PAD = Object.fromEntries(pistler.map(b => [b.dataset.p, $("span", b).textContent]));
  const basla = async () => { if (turda) { E.rak = SEZON.D.rak; } else E.rak = null; const kisi = turda ? 1 : A.kisi, pist = turda ? SEZON.pist : A.pist; if (!turda && A.kisi === 2 && A.a[0] === A.a[1]) A.a[1] = RENK[(RENK.indexOf(A.a[0]) + 1) % 8]; ++yeni; SES.baslat(); SES.pist(pist); panel(""); B.remove("menude", "molada"); B.add("oyunda"); clearTimeout(sayan); $("#say").hidden = true; E.mod = "yaris"; E.cars = turda ? [SEZON.D.ben] : A.a.slice(0, kisi); E.a = 1; E.kur(); yerles(); await E.use(pist); durdu = false; E.size(); K.birak(); ogret(); cv.focus({ preventScroll: true }); };
  const dur = () => { durdu = true; clearTimeout(sayan); $("#say").hidden = true; K.birak(); SES.sus(); B.add("molada"); B.remove("oyunda"); };
  // yarışa üçten geri sayarak dönülür
  let sayan = 0; const don = () => { panel(""); B.remove("molada"); B.add("oyunda"); yerles(); SES.devam(); cv.focus({ preventScroll: true }); const s = $("#say"); let n = E.time < 3.6 || E.son ? 0 : 3; const say = () => { s.hidden = !n; if (!n) { durdu = false; return; } s.textContent = n--; SES.efekt("say"); sayan = setTimeout(say, 480); }; say(); };
  // ilk direksiyon hareketine kadar nasıl sürüleceği ekranda durur
  const sn = v => v.toFixed(1).replace(".", ",") + " sn"; let ogrendi = false; const ogret = () => { const f = !ogrendi; B.toggle("ogren", f); $("#ipucu").hidden = !f || A.kisi > 1; $("#ipucu").textContent = matchMedia("(pointer: coarse)").matches ? "Oklara bas ya da parmağını sağa sola çek" : "Sol ve sağ ok tuşlarıyla sür, boşluk nitro, E eşya, aşağı ok fren"; };
  let nitroGordu = false, nitroT = 0, esyaGordu = false, esyaT = 0; const esyaOgret = () => { if (esyaGordu || A.kisi > 1 || E.mod !== "yaris") return; const p = E.P[0], i = $("#ipucu"); if (esyaT && !p.esya || esyaT && E.time > esyaT + 6) { esyaGordu = true; i.hidden = true; } else if (!esyaT && p.esya && !p.mola) { esyaT = E.time; const e = ATMA.BUL[p.esya]; i.textContent = e.ad.toLocaleLowerCase("tr").replace(/^./, c => c.toLocaleUpperCase("tr")) + ": " + e.ne.toLocaleLowerCase("tr") + (matchMedia("(pointer: coarse)").matches ? ". AT düğmesine bas" : ". E tuşuna bas"); i.hidden = false; } }; const nitroOgret = () => { if (nitroGordu || !ogrendi || A.kisi > 1 || E.mod !== "yaris") return; const p = E.P[0], i = $("#ipucu"); if (p.yak > 0 || nitroT && E.time > nitroT + 6) { nitroGordu = true; i.hidden = true; } else if (!nitroT && E.time > 9 && p.nit >= 1 && !(esyaT && !esyaGordu)) { nitroT = E.time; i.textContent = matchMedia("(pointer: coarse)").matches ? "Nitro hazır, sağdaki düğmeye bas" : "Nitro hazır, boşluğa bas"; i.hidden = false; } };
  const mola = (bas, son = "", T = null) => { dur(); $("#tablo").hidden = !T; if (T) $("#tablo").replaceChildren(...T.map(o => { const l = document.createElement("li"), [y, r, a, s] = ["span", "i", "span", "span"].map(n => l.appendChild(document.createElement(n))), ilk = T[0].sure; l.className = o.ben ? "ben" : ""; y.textContent = o.yer; r.style.background = o.renk; a.textContent = o.ad; s.textContent = !o.sure ? "yolda" : o.yer === 1 ? sn(o.sure) : "+" + sn(o.sure - ilk); return l; })); $("#db").textContent = bas; $("#sonuc").textContent = son; $("#sonuc").hidden = !son; $("#devam").hidden = !!son; $("#tekrar").classList.toggle("ana", !!son); $("#tekrar").hidden = turda && !!son; $("#siradaki").hidden = turda && !son; $("#siradaki").classList.toggle("ana", turda && !!son); $("#siradaki").textContent = turda ? "Puan durumu" : "Sonraki pist"; $("#tekrar").textContent = son ? "Tekrar yarış" : "Baştan başla"; yerles(); panel("durak"); };
  $("#basla").onclick = () => { turda = false; basla(); }; $("#tekrar").onclick = basla; $("#dur").onclick = () => mola("Mola"); $("#devam").onclick = don; $("#kanal").onclick = () => { dur(); geri = "yaris"; yerles(); panel("radyo"); };
  const turne = () => { const d = SEZON.D, b = SEZON.bitti; $("#tne").textContent = !d ? "Ardanuç'tan Eymir'e 12 yarış. Puanlar 10, 7, 5, 3, 2, 1. Araban ve beş rakibin tur boyunca aynı kalır. Kaldığın yer saklanır." : SEZON.baslik(PAD); $("#puanlar").hidden = !d; if (d) SEZON.ciz($("#puanlar")); $("#tcik").textContent = !d ? AD[CARS[A.a[0]]][0] + " ile başla" : b ? "Yeni tura başla" : "Yarışa çık"; $("#tbas").hidden = !d || b || !d.i; panel("turne"); };
  $("#tura").onclick = turne; $("#tmenu").onclick = () => $("#menuye").onclick(); $("#tcik").onclick = () => { if (!SEZON.D || SEZON.bitti) SEZON.basla(A.a[0]); turda = true; basla(); };
  let emin = 0; $("#tbas").onclick = e => { if (!emin) { emin = 1; e.target.textContent = "Puanlar silinecek, emin misin?"; setTimeout(() => { emin = 0; e.target.textContent = "Turu baştan başlat"; }, 3000); return; } emin = 0; e.target.textContent = "Turu baştan başlat"; SEZON.basla(A.a[0]); turne(); };
  $("#siradaki").onclick = () => { if (turda) { B.remove("oyunda"); return turne(); } A.pist = TUR[(TUR.indexOf(A.pist) + 1) % TUR.length]; tazele(true); basla(); };
  $("#menuye").onclick = () => { turda = false; E.rak = null; SES.pist(A.pist); B.remove("oyunda", "molada"); B.add("menude"); durdu = false; panel("menu"); yerles(); tazele(true); gez(); };
  E.sonra = () => E.restart(); E.ses = (ad, g, a, b) => { if (E.P.includes(a) || E.P.includes(b)) SES.efekt(ad, g); };
  E.bitince = () => { SES.efekt("bitti"); const P = E.P, R = P.length > 1 ? {} : OYUN.rekor(E.name, P[0].done), et = turda && SEZON.yaz(E.sirala().map(o => o.car)); setTimeout(() => { if (E.mod === "yaris" && E.son && !durdu) mola(P.length > 1 ? (P[0].done < P[1].done ? "1. oyuncu kazandı" : "2. oyuncu kazandı") : P[0].yer === 1 ? "Kazandın!" : P[0].yer + ". oldun", P.length > 1 ? `1. oyuncu ${sn(P[0].done)}, 2. oyuncu ${sn(P[1].done)}` : R.yeni ? R.eski ? "Yeni rekor, eskisi " + sn(R.eski) : "Bu pistte ilk derecen " + sn(P[0].done) : "Derecen " + sn(P[0].done) + ", rekorun " + sn(R.eski), E.tablo()); if (et && !$("#durak").hidden) $("#sonuc").textContent = `Bu yarıştan ${et[P[0].car]} puan. ` + $("#sonuc").textContent; }, 2600); };

  // ---- kumanda
  $$(".deste").forEach(OYUN.deste); const K = OYUN.kumanda($("#sahne"), cv, E, () => B.contains("oyunda"), () => { if (!ogrendi && E.time > 3.6) { ogrendi = true; ogret(); } }); $("#sahne").addEventListener("pointerdown", () => SES.ac());
  addEventListener("keydown", e => { if (!B.contains("oyunda")) return; if (e.key === "Escape") return mola("Mola"); if (e.code === "KeyC") return kam(OYUN.kamera() === "ic" ? "arka" : "ic"); if (K.tus(e.code, true)) e.preventDefault(); }); addEventListener("keyup", e => K.tus(e.code, false)); addEventListener("blur", K.birak);
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (B.contains("oyunda") && !E.son) mola("Mola"); SES.dur(); } else SES.devam(); });

  // ---- radyo ve ayarlar
  let ort = 10, bek = 0;
  const ist = $("#istasyonlar"), RL = [["oto", "Otomatik"], ...SES.PARCA.map(p => [p.id, p.ad, p.tur]), ["kapali", "Kapalı", ""]];
  ist.append(...RL.map(([id, ad]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.i = id; b.textContent = ad; b.onclick = () => SES.istasyon(id); return b; }));
  SES.dinle(p => { for (const b of $$("button", ist)) b.setAttribute("aria-pressed", b.dataset.i === SES.D.istasyon); $("#calan").textContent = p ? p.ad + ", " + p.tur : "Radyo kapalı"; });
  for (const [i, k] of [["#sMuzik", "muzik"], ["#sMotor", "motor"]]) { $(i).value = SES.D[k]; $(i).oninput = e => { SES.ac(); SES.ses(k, +e.target.value); }; }
  // görünüm: seçince arkadaki sahne hemen değişir
  const gl = $("#gorunum"), gor = id => { const s = OYUN.gorunum(id), g = GORUNUM.L.find(g => g.id === s); for (const b of $$("button", gl)) { const e = b.dataset.g === s; b.setAttribute("aria-pressed", e); if (e) b.scrollIntoView({ block: "nearest", inline: "nearest" }); } $("#gne").textContent = g.ne; ort = 10; bek = 0; if (E.S) { E.size(); E.draw(); } };
  gl.append(...GORUNUM.L.map(g => { const b = document.createElement("button"), i = new Image(320, 180), s = document.createElement("span"); b.type = "button"; b.dataset.g = g.id; i.src = `kare/g_${g.id}.webp`; i.alt = ""; s.textContent = g.ad; b.append(i, s); b.onclick = () => gor(g.id); return b; }));
  const kam = v => { OYUN.kamera(v); for (const b of $$("#kamera button")) b.setAttribute("aria-pressed", b.dataset.v === OYUN.kamera()); if (E.S && durdu) E.draw(); }; for (const b of $$("#kamera button")) b.onclick = () => kam(b.dataset.v); kam();
  const tam = $("#tam"); if (document.fullscreenEnabled) { tam.hidden = false; tam.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { tam.hidden = true; }); }

  // ---- döngü: yavaş telefonda çözünürlük kendiliğinden düşer
  let once = 0, tekk = 0; const kare = t => { requestAnimationFrame(kare); if (ort > 24 && (tekk ^= 1)) return; const dt = (t - once) / 1000; once = t; if (!$("#menu").hidden) vitrin(Math.min(.05, dt)); SES.izle(E, B.contains("oyunda") && !durdu); if (!durdu) { K.tazele(); nitroOgret(); esyaOgret(); } if (!E.S || durdu || document.hidden) return; const t0 = performance.now(); E.size(); E.step(dt); E.draw(); const u = performance.now() - t0; ort += (u - ort) * .05; if (++bek > 80 && ort > (GORUNUM.simdi.but || 14) && secim.kalite > (GORUNUM.simdi.but ? .7 : .55)) { secim.kalite -= .15; bek = 0; ort = 10; } };
  SES.pist(A.pist); tazele(); yerles(); gor(); await gez(); $("#yukleniyor").remove(); panel("menu"); tazele(true); requestAnimationFrame(kare); globalThis.__m = { E, A, SES, ort: () => [ort, secim.kalite] };
})();
