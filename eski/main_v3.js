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

  // ---- yarış
  const tc = $("[data-scr=yaris]"), two = new Screen(tc, { cars: ["kirmizi", "turkuaz"], mod: "bekle", tur: 2, a: 1 }), basla = $("#basla"), durum = $("#durum");
  const ayar = async mod => { two.mod = mod; two.cars = $("#kisi").value === "2" ? [$("#a1").value, $("#a2").value] : [$("#a1").value]; const iki = two.cars.length > 1; secim.kolay = $("#surus").value === "kolay"; $("#a2").closest("label").hidden = !iki; $("#tus2").hidden = $("#tusa").hidden = !iki; $("#tus1").hidden = iki; two.kur(); SES.pist($("#pist").value); if (!await two.use($("#pist").value)) return; two.size(); two.draw(); };
  basla.disabled = false; basla.onclick = async () => { basla.disabled = true; moving = true; lab(); SES.baslat(); await ayar("yaris"); basla.disabled = false; basla.textContent = "Yeniden başlat"; tc.classList.add("yarista"); tc.focus({ preventScroll: true }); const r = tc.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) tc.scrollIntoView({ block: "center", behavior: "smooth" }); durum.textContent = ""; };
  two.ses = (ad, g, a, b) => { if (two.P.includes(a) || two.P.includes(b)) SES.efekt(ad, g); };
  two.bitince = () => { SES.efekt("bitti"); tc.classList.remove("yarista"); durum.textContent = "Yarış bitti. " + two.P.map((p, i) => `${i + 1}. oyuncu ${p.yer}. sırada, ${p.done.toFixed(1).replace(".", ",")} saniye`).join(". ") + "."; };
  for (const s of ["#pist", "#kisi", "#a1", "#a2", "#surus"]) $(s).onchange = () => { basla.textContent = "Yarışı başlat"; durum.textContent = ""; tc.classList.remove("yarista"); ayar("bekle"); };
  $$("[data-yaris]").forEach(b => b.onclick = () => { $("#pist").value = b.dataset.yaris; ayar("bekle"); $("#yaris").scrollIntoView({ behavior: moving ? "smooth" : "auto" }); });
  const keyP = { KeyA: [0, -1], KeyD: [0, 1], KeyS: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0] }, down = new Set();
  const apply = () => two.P.forEach((p, k) => { const ks = [...down].filter(c => two.P.length < 2 || keyP[c][0] === k); p.in = clamp(ks.reduce((a, c) => a + keyP[c][1], 0), -1, 1); p.brake = ks.some(c => keyP[c][1] === 0); });
  tc.addEventListener("keydown", e => { if (e.key === "Escape") return tc.blur(); if (two.mod === "bekle" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return basla.click(); } if (!keyP[e.code]) return; e.preventDefault(); down.add(e.code); apply(); });
  tc.addEventListener("keyup", e => { if (keyP[e.code]) { down.delete(e.code); apply(); } }); tc.addEventListener("blur", () => { down.clear(); apply(); });
  // dokunma: parmağın bastığı yerden sağa sola kaydırma
  const ptr = new Map(); tc.addEventListener("pointerdown", e => { if (two.mod === "bekle") return; const r = tc.getBoundingClientRect(); tc.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { k: two.P.length > 1 && e.clientY - r.top > r.height / 2 ? 1 : 0, x: e.clientX }); });
  tc.addEventListener("pointermove", e => { const f = ptr.get(e.pointerId); if (f && two.P[f.k]) two.P[f.k].in = clamp((e.clientX - f.x) / 50, -1, 1); }); for (const n of ["pointerup", "pointercancel"]) tc.addEventListener(n, e => { const f = ptr.get(e.pointerId); if (f) { if (two.P[f.k]) two.P[f.k].in = 0; ptr.delete(e.pointerId); } });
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
    SES.izle(two, gorunur); if (moving) spin(Math.min(.05, dt)); if (u) { ort += (u - ort) * .05; if (++bek > 90 && ort > 15 && secim.kalite > .6) { secim.kalite -= .2; bek = 0; ort = 12; } }
  };
  addEventListener("resize", () => { for (const s of ekran) if (s.S) { s.size(); s.draw(); } });
  SES.pist("kopru"); await git("kanyon", 0); $("#yukleniyor").remove(); requestAnimationFrame(frame); globalThis.__viraj = { gez, two, ort: () => [ort, secim.kalite] };

  // ---- garaj: Blender'da basılmış 36 açılı dönen sprite'lar
  await js("garaj.js"); const cars = [];
  for (const c of $$("canvas[data-car]")) { const [w, h, u] = V_GAR[c.dataset.car], i = await img(u); c.width = w; c.height = h; const o = { c, w, h, i, g: c.getContext("2d"), a: +c.dataset.a || 0, n: -1, seen: false, hold: false }; cars.push(o); ciz(o); let x = 0; c.addEventListener("pointerdown", e => { o.hold = true; x = e.clientX; c.setPointerCapture(e.pointerId); }); c.addEventListener("pointermove", e => { if (o.hold) { o.a += (e.clientX - x) * .012; x = e.clientX; ciz(o); } }); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { o.hold = false; }); }
  function ciz(o) { const n = ((Math.round(o.a / Math.PI * 18) % 36) + 36) % 36; if (n === o.n) return; o.n = n; o.g.clearRect(0, 0, o.w, o.h); o.g.drawImage(o.i, n % 6 * o.w, (n / 6 | 0) * o.h, o.w, o.h, 0, 0, o.w, o.h); }
  const cio = new IntersectionObserver(es => { for (const e of es) cars.find(o => o.c === e.target).seen = e.isIntersecting; }); for (const o of cars) cio.observe(o.c); spin = dt => { for (const o of cars) if (o.seen && !o.hold) { o.a += dt * .7; ciz(o); } };
})();
