// Sayfa: tur ekranı, yarış, radyo, garaj
"use strict";
(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], { Screen, js, img, secim } = OYUN;
  let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  await OYUN.yukle(n => { $("#yuk").value = n; });

  // ---- tur
  const GEZ = { kanyon: [170, 256], arhavi: [66, 172], coruh: [84, 262], yedigoller: [14, 126], bogaz: [52, 246], kopru: [12, 300], galata: [70, 300], izmir: [100, 306], kas: [48, 174], kapadokya: [4, 130], ankara: [5, 205], eymir: [30, 170] };
  const gc = $("[data-scr=tur]"), gez = new Screen(gc, { cars: ["kirmizi"], logo: { 1: logo(1), 2: logo(1.7) } }), renk = { kanyon: "kirmizi", arhavi: "beyaz", coruh: "sari", yedigoller: "turkuaz", bogaz: "kirmizi", kopru: "gumus", galata: "lacivert", izmir: "beyaz", kas: "turuncu", kapadokya: "sari", ankara: "turkuaz", eymir: "yesil" };
  const dur = $$("#duraklar button"), kart = $$("#kartlar article"), pin = $$(".pin"); let su = "";
  const git = async (n, kay) => {
    const [a, b] = GEZ[n]; for (const e of dur) e.setAttribute("aria-current", e.dataset.p === n); for (const e of kart) e.hidden = e.dataset.p !== n; for (const e of pin) e.classList.toggle("on", e.dataset.p.split(" ").includes(n));
    const e = dur.find(e => e.dataset.p === n), L = $("#duraklar"); L.scrollTo({ left: e.offsetLeft - (L.clientWidth - e.clientWidth) / 2, behavior: moving ? "smooth" : "auto" }); if (kay) gc.scrollIntoView({ block: "start", behavior: moving ? "smooth" : "auto" });
    if (su) gez.gezdi = true; su = n; gez.a = a; gez.b = b; gez.cars = [renk[n]]; const eski = gez.sira; if (eski !== n || kay) { gez.gec = true; await gez.use(n) && (gez.P[0].car = renk[n], gez.gec = false, gez.size(), gez.draw()); }
  };
  const yan = d => git(TUR[(TUR.indexOf(su) + d + TUR.length) % TUR.length], 0); gez.sonra = () => { if (!gez.gec) { gez.gec = true; yan(1); } };
  for (const e of dur) e.onclick = () => git(e.dataset.p, 0); for (const e of pin) { const f = () => { const L = e.dataset.p.split(" "); git(L[(L.indexOf(su) + 1) % L.length], 1); }; e.onclick = f; e.onkeydown = v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); f(); } }; }
  $("#geri").onclick = () => yan(-1); $("#ileri").onclick = () => yan(1);

  // araba listeleri tek yerden dolar
  const RAD = { kirmizi: "kırmızı", turkuaz: "turkuaz", sari: "sarı", lacivert: "lacivert", beyaz: "beyaz", turuncu: "turuncu", gumus: "gümüş", yesil: "yeşil" };
  for (const [s, ilk] of [["#a1", "kirmizi"], ["#a2", "turkuaz"]]) { $(s).append(...OTO_GRUP.map(([g, L]) => { const o = document.createElement("optgroup"); o.label = g; o.append(...L.map(id => new Option(OTO[id].ad + (RAD[id] ? ", " + RAD[id] : ""), id))); return o; })); $(s).value = ilk; }
  // ---- yarış
  const tc = $("[data-scr=yaris]"), two = new Screen(tc, { cars: ["kirmizi", "turkuaz"], mod: "bekle", tur: 3, a: 1 }), basla = $("#basla"), durum = $("#durum");
  let turda = false; const PAD = Object.fromEntries([...$("#pist").options].map(o => [o.value, o.textContent]));
  const ayar = async mod => { two.mod = mod; if (turda) $("#mod").value = "yaris"; const ch = two.chill = $("#mod").value === "chill"; CHILL.sifir(two); two.rak = turda ? SEZON.D.rak : null; if (turda) { $("#kisi").value = "1"; $("#a1").value = SEZON.D.ben; $("#pist").value = SEZON.pist; } two.cars = $("#kisi").value === "2" ? [$("#a1").value, $("#a2").value] : [$("#a1").value]; const iki = two.cars.length > 1; secim.kolay = $("#surus").value === "kolay"; $("#a2").closest("label").hidden = !iki; $("#tus2").hidden = $("#tusa").hidden = !iki; $("#tus1").hidden = iki; $("#tusc").hidden = !ch; for (const e of $$(".yrs")) e.hidden = ch; two.bekleYazi = ch ? "YOLA ÇIKMAK İÇİN TIKLA" : ""; if (mod === "bekle") basla.textContent = ch ? "Yola çık" : "Yarışı başlat"; $("#alan .deste").hidden = iki; two.kur(); SES.pist($("#pist").value); if (!await two.use($("#pist").value)) return; two.size(); two.draw(); };
  basla.disabled = false; basla.onclick = async () => { basla.disabled = true; moving = true; lab(); SES.baslat(); await ayar("yaris"); basla.disabled = false; basla.textContent = "Yeniden başlat"; tc.classList.add("yarista"); tc.focus({ preventScroll: true }); const al = $("#alan"), r = al.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) al.scrollIntoView({ block: "center", behavior: "smooth" }); durum.textContent = ""; };
  two.durakta = n => { $("#pist").value = n; SES.pist(n); };
  two.ses = (ad, g, a, b) => { if (two.P.includes(a) || two.P.includes(b)) SES.efekt(ad, g); };
  const turne = () => { const d = SEZON.D, b = SEZON.bitti; $("#tne").textContent = SEZON.baslik(PAD); $("#puanlar").hidden = !d; if (d) SEZON.ciz($("#puanlar")); $("#tcik").disabled = false; $("#tcik").textContent = !d ? "1. arabayla tura başla" : b ? "Yeni tura başla" : `${PAD[SEZON.pist]} yarışına çık`; $("#tbas").hidden = !d || b || !d.i; };
  $("#tcik").onclick = () => { if (!SEZON.D || SEZON.bitti) SEZON.basla($("#a1").value); turda = true; turne(); basla.onclick(); };
  let emin = 0; $("#tbas").onclick = e => { const t = e.target; if (!emin) { emin = 1; t.textContent = "Puanlar silinecek, emin misin?"; setTimeout(() => { emin = 0; t.textContent = "Turu baştan başlat"; }, 3000); return; } emin = 0; SEZON.basla($("#a1").value); turda = false; turne(); };
  turne();
  two.bitince = () => { SES.efekt("bitti"); if (turda) { SEZON.yaz(two.sirala().map(o => o.car)); turda = false; two.rak = null; $("#turne").open = true; turne(); } tc.classList.remove("yarista"); durum.textContent = "Yarış bitti. " + two.P.map((p, i) => `${i + 1}. oyuncu ${p.yer}. sırada, ${p.done.toFixed(1).replace(".", ",")} saniye`).join(". ") + "."; };
  const gs = $("#gorunum"); for (const g of GORUNUM.L) gs.add(new Option(g.ad, g.id)); gs.value = OYUN.gorunum(); gs.onchange = () => { OYUN.gorunum(gs.value); for (const s of [gez, two]) if (s.S) { s.size(); s.draw(); } };
  const kam = v => { OYUN.kamera(v); $("#kamera").value = OYUN.kamera(); if (two.S) { two.size(); two.draw(); } }; $("#kamera").onchange = e => kam(e.target.value); $("#kamera").value = OYUN.kamera();
  for (const s of ["#mod", "#pist", "#kisi", "#a1", "#a2", "#surus"]) $(s).onchange = () => { turda = false; durum.textContent = ""; tc.classList.remove("yarista"); ayar("bekle"); };
  $$("[data-yaris]").forEach(b => b.onclick = () => { $("#pist").value = b.dataset.yaris; ayar("bekle"); $("#yaris").scrollIntoView({ behavior: moving ? "smooth" : "auto" }); });
  $("#otolar").append(...OTOLAR.slice(0, 15).map(id => {
    const f = document.createElement("figure"), i = new Image(480, 300), c = document.createElement("figcaption"), a = document.createElement("b"), b = document.createElement("button"); i.src = `kare/o_${id}.webp`; i.alt = ""; i.loading = "lazy"; a.textContent = OTO[id].ad; b.type = "button"; b.textContent = "Bu arabayla yarış"; b.setAttribute("aria-label", OTO[id].ad + " ile yarış");
    b.onclick = () => { if ($("#a2").value === id) $("#a2").value = $("#a1").value; $("#a1").value = id; $("#a1").onchange(); $("#yaris").scrollIntoView({ behavior: moving ? "smooth" : "auto" }); }; c.append(a, OTO[id].ne); f.append(i, c, b); return f;
  }));
  $$("#alan .deste").forEach(OYUN.deste); const K = OYUN.kumanda($("#alan"), tc, two, () => two.mod === "yaris");
  tc.addEventListener("keydown", e => { if (e.key === "Escape") return tc.blur(); if (e.code === "KeyC") return kam(OYUN.kamera() === "ic" ? "arka" : "ic"); if (two.mod === "bekle" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return basla.click(); } if (K.tus(e.code, true)) e.preventDefault(); });
  tc.addEventListener("keyup", e => K.tus(e.code, false)); tc.addEventListener("blur", K.birak); if (matchMedia("(pointer: coarse)").matches) $("#kisi").value = "1";
  tc.addEventListener("click", () => { if (two.mod === "bekle") basla.click(); });
  const tam = $("#tam"); if (document.fullscreenEnabled) { tam.hidden = false; tam.onclick = () => tc.requestFullscreen().then(() => tc.focus()).catch(() => { tam.hidden = true; }); }

  // ---- radyo
  const ist = $("#istasyon"); for (const [v, t] of [["oto", "Otomatik, pistin yöresine göre"], ...SES.PARCA.map(p => [p.id, p.ad + ", " + p.tur]), ["kapali", "Kapalı"]]) ist.add(new Option(t, v));
  SES.dinle(p => { ist.value = SES.D.istasyon; $("#calan").textContent = p ? p.ad : "Kapalı"; $("#calan2").textContent = p ? p.tur : ""; }); ist.onchange = () => SES.istasyon(ist.value); $("#rgeri").onclick = () => SES.ileri(-1); $("#rileri").onclick = () => SES.ileri(1);
  for (const [i, k] of [["#sMuzik", "muzik"], ["#sMotor", "motor"]]) { $(i).value = SES.D[k]; $(i).oninput = e => { SES.ac(); SES.ses(k, +e.target.value); }; }
  document.addEventListener("visibilitychange", () => document.hidden ? SES.dur() : SES.devam());

  // ---- döngü
  const ekran = [gez, two], io = new IntersectionObserver(es => { for (const e of es) { const s = ekran.find(s => s.cv === e.target); s.seen = e.isIntersecting; if (s === two && s.seen && !s.sira) ayar("bekle"); } }, { rootMargin: "200px" }); io.observe(gc); io.observe(tc);
  const mv = $("#hareket"), lab = () => { mv.textContent = moving ? "Hareketi durdur" : "Hareketi başlat"; }; mv.onclick = () => { moving = !moving; lab(); }; lab(); mv.disabled = $("#geri").disabled = $("#ileri").disabled = false;
  let prev = 0, ort = 12, odd = 0, bek = 0, spin = () => {};
  const frame = now => {
    requestAnimationFrame(frame); if (ort > 24 && (odd ^= 1)) return; const dt = Math.min(.1, (now - prev) / 1000); prev = now; let u = 0, gorunur = false;
    if (moving) for (const s of ekran) if (s.S && !s.gec && s.seen) { const r = s.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; if (s === two) gorunur = true; const t0 = performance.now(); s.size(); if (s.mod !== "bekle") { s.step(dt); s.draw(); } u += performance.now() - t0; }
    SES.izle(two, gorunur); K.tazele(); if (moving) spin(Math.min(.05, dt)); if (u) { ort += (u - ort) * .05; if (++bek > 90 && ort > (GORUNUM.simdi.but || 15) && secim.kalite > (GORUNUM.simdi.but ? .75 : .6)) { secim.kalite -= .2; bek = 0; ort = 12; } }
  };
  addEventListener("resize", () => { for (const s of ekran) if (s.S) { s.size(); s.draw(); } });
  SES.pist("kopru"); await git("kanyon", 0); $("#yukleniyor").remove(); requestAnimationFrame(frame); globalThis.__viraj = { gez, two, ort: () => [ort, secim.kalite] };

  // ---- garaj: Blender'da basılmış 36 açılı dönen sprite'lar
  await js("garaj.js"); const cars = [];
  for (const c of $$("canvas[data-car]")) { const [w, h, u] = V_GAR[c.dataset.car], i = await img(u); c.width = w; c.height = h; const o = { c, w, h, i, g: c.getContext("2d"), a: +c.dataset.a || 0, n: -1, seen: false, hold: false }; cars.push(o); ciz(o); let x = 0; c.addEventListener("pointerdown", e => { o.hold = true; x = e.clientX; c.setPointerCapture(e.pointerId); }); c.addEventListener("pointermove", e => { if (o.hold) { o.a += (e.clientX - x) * .012; x = e.clientX; ciz(o); } }); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { o.hold = false; }); }
  function ciz(o) { const n = ((Math.round(o.a / Math.PI * 18) % 36) + 36) % 36; if (n === o.n) return; o.n = n; o.g.clearRect(0, 0, o.w, o.h); o.g.drawImage(o.i, n % 6 * o.w, (n / 6 | 0) * o.h, o.w, o.h, 0, 0, o.w, o.h); }
  const cio = new IntersectionObserver(es => { for (const e of es) cars.find(o => o.c === e.target).seen = e.isIntersecting; }); for (const o of cars) cio.observe(o.c); spin = dt => { for (const o of cars) if (o.seen && !o.hold) { o.a += dt * .7; ciz(o); } };
})();
