// Tam ekran telefon sürümü: menü, dokunmatik tuşlar, radyo
"use strict";
(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], B = document.body.classList, { secim, RENK } = OYUN;
  const AD = { atmaca: ["Atmaca", "Düzlükte en hızlısı"], boga: ["Boğa", "Kalkışta öne fırlar"], horon: ["Horon", "Virajda en az savrulan"], lodos: ["Lodos", "Her işi iyi yapar"] };
  const A = { pist: "bogaz", kisi: 1, a: ["kirmizi", "turkuaz"], kontrol: "dugme", surus: "kolay" }; try { Object.assign(A, JSON.parse(localStorage.getItem("viraj-mobil") || "{}")); } catch {} if (!SCENES[A.pist]) A.pist = "bogaz";
  const sakla = () => { try { localStorage.setItem("viraj-mobil", JSON.stringify(A)); } catch {} };
  for (const n of ["touchmove", "gesturestart", "contextmenu", "dblclick", "selectstart"]) document.addEventListener(n, e => { if (n !== "touchmove" || !e.target.closest(".panel")) e.preventDefault(); }, { passive: false });

  await OYUN.yukle(n => { $("#yuk").value = n; });
  const cv = $("#ekran"), E = new OYUN.Screen(cv, { cars: [A.a[0]], ustte: true, logo: { 1: logo(1), 2: logo(1.7) }, tur: 2 }); let durdu = false, yeni = 0;
  const dik = () => innerHeight >= innerWidth;
  const yerles = () => { B.toggle("dik", dik()); B.toggle("yatay", !dik()); B.toggle("tek", A.kisi === 1); B.toggle("iki", A.kisi === 2); B.toggle("kaydir", A.kontrol === "kaydir"); E.duzen = dik() ? "karsi" : "yan"; E.W = 0; sigdir(); };
  addEventListener("resize", yerles);

  // ---- menü
  const panel = ad => { for (const p of $$(".panel")) p.hidden = p.id !== ad; sigdir(); };
  // görüntü, panelin boş bıraktığı yere sığar
  const sigdir = () => { const p = $(".panel:not([hidden])"), s = $("#sahne").style, r = p && p.getBoundingClientRect(); s.right = r && !dik() ? r.width + "px" : ""; s.bottom = r && dik() ? Math.min(r.height, innerHeight - 90) + "px" : ""; if (E.S) { E.size(); E.draw(); } };
  let geri = "menu"; for (const b of $$("[data-ac]")) b.onclick = () => { geri = b.closest(".panel").id; panel(b.dataset.ac); }; for (const b of $$("[data-kapat]")) b.onclick = () => panel(geri);
  const gez = async () => { const k = ++yeni; E.mod = "gezi"; E.cars = [A.a[0]]; E.a = { kanyon: 170, arhavi: 66, coruh: 84, yedigoller: 60, bogaz: 60, kopru: 20, galata: 70, izmir: 100, kas: 48, kapadokya: 4, ankara: 30, eymir: 60 }[A.pist]; E.b = E.a + 130; E.gezdi = false; E.kur(); if (await E.use(A.pist) && k === yeni) { E.size(); E.draw(); } };
  const pistler = $$("#pistler button"), tazele = kaydir => {
    for (const b of pistler) { const s = b.dataset.p === A.pist; b.setAttribute("aria-pressed", s); if (s && kaydir) $("#pistler").scrollLeft = b.offsetLeft - 18; }
    for (const b of $$("#kisi button")) b.setAttribute("aria-pressed", +b.dataset.v === A.kisi); $(".arabalar").classList.toggle("cift", A.kisi === 2); $(".araba[data-k='1']").hidden = A.kisi < 2;
    $$(".araba").forEach((e, k) => { const [ad, ne] = AD[CARS[A.a[k]]]; $("b", e).textContent = A.kisi === 2 ? (k + 1) + ". " + ad : ad; $("span", e).textContent = ne; });
    for (const g of $$("[data-ayar]")) for (const b of $$("button", g)) b.setAttribute("aria-pressed", b.dataset.v === A[g.dataset.ayar]); secim.kolay = A.surus === "kolay"; sakla();
  };
  for (const b of pistler) b.onclick = () => { if (A.pist === b.dataset.p) return; A.pist = b.dataset.p; tazele(); SES.pist(A.pist); gez(); };
  for (const b of $$("#kisi button")) b.onclick = () => { A.kisi = +b.dataset.v; tazele(); yerles(); };
  $$(".araba").forEach((e, k) => { for (const b of $$("button", e)) b.onclick = () => { let i = RENK.indexOf(A.a[k]); do i = (i + +b.dataset.d + 8) % 8; while (A.kisi === 2 && RENK[i] === A.a[1 - k]); A.a[k] = RENK[i]; if (!k) { E.cars = [A.a[0]]; E.P[0].car = A.a[0]; } tazele(); }; });
  for (const g of $$("[data-ayar]")) for (const b of $$("button", g)) b.onclick = () => { A[g.dataset.ayar] = b.dataset.v; tazele(); yerles(); };
  // araba önizlemesi: oyundaki açılar arasında döner
  const vit = $$(".araba canvas").map(c => ({ g: c.getContext("2d"), son: "" })); let aci = 0;
  const vitrin = dt => { aci += dt; const i = Math.round(6 + 5.4 * Math.sin(aci * .7)); vit.forEach((v, k) => { const id = A.a[k], S = CARSPR[id].f[i]; if (v.son === id + i || k && A.kisi < 2) return; v.son = id + i; v.g.clearRect(0, 0, 389, 200); v.g.putImageData(new ImageData(new Uint8ClampedArray(S.d.buffer, S.d.byteOffset, S.w * S.h * 4), S.w, S.h), 0, -36); }); };

  // ---- yarış
  const basla = async () => { if (A.kisi === 2 && A.a[0] === A.a[1]) A.a[1] = RENK[(RENK.indexOf(A.a[0]) + 1) % 8]; ++yeni; SES.baslat(); SES.pist(A.pist); panel(""); B.remove("menude", "molada"); B.add("oyunda"); parmak.clear(); tuslar.clear(); E.mod = "yaris"; E.cars = A.a.slice(0, A.kisi); E.a = 1; E.kur(); yerles(); await E.use(A.pist); durdu = false; E.size(); cv.focus({ preventScroll: true }); };
  const mola = (bas, son = "") => { durdu = true; SES.sus(); $("#db").textContent = bas; $("#sonuc").textContent = son; $("#sonuc").hidden = !son; $("#devam").hidden = !!son; $("#tekrar").classList.toggle("ana", !!son); $("#tekrar").textContent = son ? "Tekrar yarış" : "Baştan başla"; B.add("molada"); B.remove("oyunda"); yerles(); panel("durak"); };
  $("#basla").onclick = basla; $("#tekrar").onclick = basla; $("#dur").onclick = () => mola("Mola"); $("#devam").onclick = () => { panel(""); B.remove("molada"); B.add("oyunda"); yerles(); SES.devam(); durdu = false; cv.focus({ preventScroll: true }); };
  $("#siradaki").onclick = () => { A.pist = TUR[(TUR.indexOf(A.pist) + 1) % TUR.length]; tazele(true); basla(); };
  $("#menuye").onclick = () => { B.remove("oyunda", "molada"); B.add("menude"); durdu = false; panel("menu"); yerles(); tazele(true); gez(); };
  E.sonra = () => E.restart(); E.ses = (ad, g, a, b) => { if (E.P.includes(a) || E.P.includes(b)) SES.efekt(ad, g); };
  E.bitince = () => { SES.efekt("bitti"); const P = E.P, sn = p => p.done.toFixed(1).replace(".", ",") + " sn"; setTimeout(() => { if (E.mod === "yaris" && E.son && !durdu) mola(P.length > 1 ? (P[0].done < P[1].done ? "1. oyuncu kazandı" : "2. oyuncu kazandı") : P[0].yer === 1 ? "Kazandın!" : P[0].yer + ". oldun", P.length > 1 ? `1. oyuncu ${sn(P[0])}, 2. oyuncu ${sn(P[1])}` : "Süren " + sn(P[0])); }, 2600); };

  // ---- dokunmatik: parmak tuşlar arasında kayabilir, son basılan yön geçerli
  const OK = { "-1": "M16 3 5 12l11 9z", 1: "M8 3l11 9-11 9z" }; for (const d of $$(".deste")) d.innerHTML = [-1, 0, 1].map(t => `<div class="t${t ? "" : " fren"}" data-t="${t}" role="button" aria-label="${t < 0 ? "Sola" : t ? "Sağa" : "Fren"}">${t ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${OK[t]}"/></svg>` : "FREN"}</div>`).join("");
  const parmak = new Map(), tuslar = new Map(); let sira = 0;
  const uygula = () => {
    const S = E.P.map(() => ({ in: 0, brake: false, n: -1 })), koy = (o, t, n) => { const s = S[o]; if (!s) return; if (t === 0) s.brake = true; else if (n > s.n) { s.in = t; s.n = n; } };
    for (const f of parmak.values()) if (f.tus) koy(f.o, f.t, f.n); else if (f.kay && S[f.o]) S[f.o].in = f.in; for (const [k, n] of tuslar) { const [o, t] = TUS[k]; koy(E.P.length > 1 ? o : 0, t, n); }
    E.P.forEach((p, i) => { p.in = S[i].in; p.brake = S[i].brake; }); const bas = new Set([...parmak.values()].map(f => f.tus)); for (const t of $$(".t")) t.classList.toggle("bas", bas.has(t));
  };
  const oyuncu = d => E.P.length > 1 ? +d.dataset.o : 0, sahne = $("#sahne");
  const bul = (f, e) => { const el = document.elementFromPoint(e.clientX, e.clientY), t = el && el.closest(".t"); if (t && getComputedStyle(t).visibility !== "hidden") { if (f.tus !== t) { f.tus = t; f.t = +t.dataset.t; f.o = oyuncu(t.parentNode); f.n = ++sira; } } else if (!el || !el.closest(".deste")) f.tus = f.kay ? null : f.tus; };
  sahne.addEventListener("pointerdown", e => { SES.ac(); if (!B.contains("oyunda") || e.target.closest("#ara")) return; e.preventDefault(); const r = cv.getBoundingClientRect(), iki = E.P.length > 1, ilk = E.duzen === "karsi" ? e.clientY < r.top + r.height / 2 : e.clientX < r.left + r.width / 2, o = iki ? (ilk ? 0 : 1) : 0, f = { o, tus: null, in: 0, x: e.clientX, ters: iki && E.duzen === "karsi" && ilk ? -1 : 1, kay: A.kontrol === "kaydir" && !e.target.closest(".t.fren") }; bul(f, e); parmak.set(e.pointerId, f); uygula(); });
  addEventListener("pointermove", e => { const f = parmak.get(e.pointerId); if (!f) return; if (f.kay) { const m = 64; let d = e.clientX - f.x; if (Math.abs(d) > m) { f.x = e.clientX - Math.sign(d) * m; d = Math.sign(d) * m; } f.in = clamp(d / (m * .8), -1, 1) * f.ters; } else bul(f, e); uygula(); });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, e => { if (parmak.delete(e.pointerId)) uygula(); });
  const TUS = { KeyA: [0, -1], KeyD: [0, 1], KeyS: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0] };
  addEventListener("keydown", e => { if (!B.contains("oyunda")) return; if (e.key === "Escape") return mola("Mola"); if (TUS[e.code]) { e.preventDefault(); if (!tuslar.has(e.code)) tuslar.set(e.code, ++sira); uygula(); } }); addEventListener("keyup", e => { if (tuslar.delete(e.code)) uygula(); }); addEventListener("blur", () => { tuslar.clear(); parmak.clear(); uygula(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { if (B.contains("oyunda") && !E.son) mola("Mola"); SES.dur(); } else SES.devam(); });

  // ---- radyo ve ayarlar
  const ist = $("#istasyonlar"), RL = [["oto", "Otomatik", "Pistin yöresine göre"], ...SES.PARCA.map(p => [p.id, p.ad, p.tur]), ["kapali", "Kapalı", ""]];
  ist.append(...RL.map(([id, ad, tur]) => { const b = document.createElement("button"), s = document.createElement("small"); b.type = "button"; b.dataset.i = id; b.append(ad, s); s.textContent = tur; b.onclick = () => SES.istasyon(id); return b; }));
  SES.dinle(p => { for (const b of $$("button", ist)) b.setAttribute("aria-pressed", b.dataset.i === SES.D.istasyon); $("#kanal span").textContent = p ? p.ad : "Kapalı"; }); $("#kanal").onclick = () => SES.ileri(1);
  for (const [i, k] of [["#sMuzik", "muzik"], ["#sMotor", "motor"]]) { $(i).value = SES.D[k]; $(i).oninput = e => { SES.ac(); SES.ses(k, +e.target.value); }; }
  const tam = $("#tam"); if (document.fullscreenEnabled) { tam.hidden = false; tam.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { tam.hidden = true; }); }

  // ---- döngü: yavaş telefonda çözünürlük kendiliğinden düşer
  let once = 0, ort = 10, bek = 0, tekk = 0; const kare = t => { requestAnimationFrame(kare); if (ort > 24 && (tekk ^= 1)) return; const dt = (t - once) / 1000; once = t; if (!$("#menu").hidden) vitrin(Math.min(.05, dt)); SES.izle(E, B.contains("oyunda") && !durdu); if (!E.S || durdu || document.hidden) return; const t0 = performance.now(); E.size(); E.step(dt); E.draw(); const u = performance.now() - t0; ort += (u - ort) * .05; if (++bek > 80 && ort > 14 && secim.kalite > .55) { secim.kalite -= .15; bek = 0; ort = 10; } };
  SES.pist(A.pist); tazele(); yerles(); await gez(); $("#yukleniyor").remove(); panel("menu"); tazele(true); requestAnimationFrame(kare); globalThis.__m = { E, A, SES, ort: () => [ort, secim.kalite] };
})();
