// Oyunun çekirdeği: yükleme, sürüş, çarpışma, yarış, gösterge. Sayfa (main.js) ve mobil (mobil.js) bunu kullanır.
"use strict";
const OYUN = (() => {
  const YEL = hex(0xffd23c), WHT = hex(0xfff6e6), BLACK = hex(0x0b0a10), RED = hex(0xd8202c), TUR2 = hex(0x5fd8cc);
  const RENK = ["kirmizi", "turkuaz", "sari", "lacivert", "beyaz", "turuncu", "gumus", "yesil"];
  const HUY = { atmaca: [64, 15, 1.05], boga: [61.5, 18, 1], horon: [59.5, 17, .75], lodos: [62.5, 16, .92] }; // son sürat, hızlanma, savrulma
  const GOVDE = { atmaca: [.95, 2.15, 1], boga: [.95, 2.15, 1.3], horon: [.86, 2.1, .9], lodos: [.95, 2.15, 1.1], taksi: [.9, 2.2, 1.1], dolmus: [1.12, 3, 2.4], kamyon: [1.2, 3.3, 4], sedan: [.86, 2.15, 1], otobus: [1.22, 3.3, 4.5], tir: [1.22, 3.3, 5], traktor: [1.3, 3, 2.6], karpuz: [.9, 2.15, 1.3], moto: [.42, 2, .35], tupcu: [.9, 2.15, 1.5], servis: [1, 2.9, 2.2], patpat: [.86, 2.1, 1], saman: [1.2, 3.1, 3], mikser: [1.2, 3.3, 5] }; // yarı en, yarı boy, ağırlık
  const RENKH = { kirmizi: 0xe0202c, turkuaz: 0x18b8ac, sari: 0xffb020, lacivert: 0x3a6cf0, beyaz: 0xf4eee0, turuncu: 0xff7a1c, gumus: 0xa8b2c0, yesil: 0x2a9a68 };
  const ISIM = { kirmizi: "ALEV", turkuaz: "DERYA", sari: "SARP", lacivert: "LEVENT", beyaz: "BEYZA", turuncu: "TURAN", gumus: "SİNAN", yesil: "YAVUZ" };
  const OZ = {}; for (const k in OTO) { const o = OTO[k]; OZ[k] = o.oz || {}; if (!o.huy) continue; HUY[k] = o.huy; GOVDE[k] = o.gov; RENKH[k] = o.renk; ISIM[k] = o.ad.toLocaleUpperCase("tr"); }
  // trafik: araç hızı (m/sn) ve pist başına hava, araç sayısı, araç karışımı
  const HUYLAR = { kirmizi: .95, turkuaz: .35, sari: .8, lacivert: .55, beyaz: .3, turuncu: .75, gumus: .45, yesil: .6 }; // rakibin sertliği: omuz atma ve yol kesme
  const HIZ = { taksi: 36, dolmus: 28, kamyon: 25, tir: 26, otobus: 25, traktor: 16, karpuz: 28, moto: 38, sedan: 31, sedan2: 33, sedan3: 30, modifiye: 41, dugun: 24, gurbetci: 30, tupcu: 27, koyunlu: 26, servis: 27, patpat: 15, saman: 17, mikser: 23 };
  const TRAFIK = {
    kanyon: ["Akıcı", 14, "sedan patpat dolmus koyunlu kamyon karpuz saman sedan3 traktor"], arhavi: ["Akıcı", 15, "kamyon tupcu sedan3 mikser dolmus gurbetci kamyon tir sedan2"], coruh: ["Sakin", 10, "koyunlu kamyon gurbetci mikser dolmus sedan tir"], yedigoller: ["Sakin", 8, "servis sedan3 gurbetci traktor sedan karpuz"],
    bogaz: ["Kalabalık", 23, "taksi dugun moto otobus modifiye taksi servis dolmus sedan2"], kopru: ["Kalabalık", 24, "tir taksi gurbetci otobus modifiye mikser moto taksi dugun sedan3"], galata: ["Kalabalık", 21, "taksi tupcu moto modifiye dolmus taksi servis moto otobus"], izmir: ["Akıcı", 16, "dugun moto dolmus tupcu sedan3 otobus taksi modifiye karpuz"],
    kas: ["Akıcı", 14, "gurbetci karpuz dolmus moto servis sedan2 tir"], kapadokya: ["Sakin", 10, "saman patpat sedan traktor koyunlu sedan3 dolmus"], ankara: ["Kalabalık", 23, "otobus dolmus modifiye tupcu taksi dugun servis moto sedan2 mikser"], eymir: ["Sakin", 8, "modifiye moto sedan3 servis patpat sedan"]
  };
  const secim = { kolay: true, kalite: 1, kamera: "arka" }; try { if (localStorage.getItem("viraj-kamera") === "ic") secim.kamera = "ic"; } catch {}
  const kamera = id => { if (id) { secim.kamera = id; try { localStorage.setItem("viraj-kamera", id); } catch {} } return secim.kamera; };
  // seçilen görünüm hatırlanır; değişince çözünürlük yeniden ölçülür
  const gorunum = id => { if (id) { GORUNUM.sec(id); secim.kalite = 1; try { localStorage.setItem("viraj-gorunum", id); } catch {} } return GORUNUM.simdi.id; }; try { GORUNUM.sec(localStorage.getItem("viraj-gorunum")); } catch {}
  // ---- yükleme
  const js = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = no; document.head.append(s); });
  const tuval = document.createElement("canvas"), tg = tuval.getContext("2d", { willReadFrequently: true });
  const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const px = i => { tuval.width = i.naturalWidth; tuval.height = i.naturalHeight; tg.clearRect(0, 0, tuval.width, tuval.height); tg.drawImage(i, 0, 0); return new Uint32Array(tg.getImageData(0, 0, tuval.width, tuval.height).data.buffer); };
  const mk = (d, w, h) => { const s = new Spr(1, 1); s.w = w; s.h = h; s.d = d; return s; };
  const arabaCoz = async V => { for (const k in V) { const [ppm, base, u, a = 0] = V[k], i = await img(u), K = 13 - 2 * a, w = i.naturalWidth, h = i.naturalHeight / K, d = px(i), F = [...Array(K)].map((_, n) => mk(d.subarray(n * w * h, (n + 1) * w * h), w, h)); CARSPR[k] = { ppm, base, f: [...Array(13)].map((_, n) => F[clamp(n - a, 0, K - 1)]) }; } };
  // yerli araçların resmi, geçtikleri pist açılınca çözülür
  const yerli = n => arabaCoz(Object.fromEntries(TRAFIK[n][2].split(" ").filter(c => V_CAR4[c] && !CARSPR[c]).map(c => [c, V_CAR4[c]])));
  // seçilen arabanın resmi ilk seçilişte gelir
  const gelen = {}, araba = id => CARSPR[id] || !OTO[id]?.huy ? Promise.resolve() : gelen[id] ||= js(`oto/${id}.js`).then(() => arabaCoz({ [id]: V_OTO[id] })).then(() => { delete V_OTO[id]; }).catch(e => { delete gelen[id]; throw e; });
  const yukle = async ilerle => {
    let n = 0; for (const [f, coz] of [
      ["spr.js", async () => { for (const k in V_SPR) { const [wm, hm, u] = V_SPR[k], i = await img(u), s = mk(px(i), i.naturalWidth, i.naturalHeight); s.wm = wm; s.hm = hm; SPR[k] = s; } SPR._isik = new Spr(1, 1); SPR._isik.d[0] = 0xffb0e8ff; }],
      ["dokular.js", async () => { for (const k in V_TEX) { const [rep, flow, u] = V_TEX[k], i = await img(u); HAZIR[k] = { rep, flow, s: i.naturalWidth, d: px(i) }; } }],
      ["panolar.js", async () => {}], ["araba.js", () => arabaCoz(V_CAR)], ["araba2.js", () => arabaCoz(V_CAR2)], ["trafik.js", () => arabaCoz(V_CAR3)], ["trafik2.js", async () => {}]
    ]) { await js(f); ilerle(++n); await coz(); ilerle(++n); }
  };
  // son üç pist bellekte kalır
  const cache = new Map(), scene = async n => { if (cache.has(n)) { const s = cache.get(n); cache.delete(n); cache.set(n, s); return s; } const [a, b] = await Promise.all(V_PAN[n].map(img)), _ = await yerli(n), pan = { sky: mk(px(a), a.naturalWidth, a.naturalHeight), mt: mk(px(b), b.naturalWidth, b.naturalHeight) }; const s = new Scene(SCENES[n], pan); cache.set(n, s); if (cache.size > 3) cache.delete(cache.keys().next().value); return s; };
  // bariyer nerede: aracın yanı oraya değer, içine girmez
  const kenar = (S, z, s) => { const i = md(Math.floor(z / SL), S.T.N); let k = RW + 1.3; if (s > 0 && S.S.cep(i) > .5) return RW + S.S.cep(i) - .2; if (S.S.rail) for (const r of S.S.rail(i)) if (r.x * s > 0) k = Math.min(k, Math.abs(r.x)); if (S.S.tun && S.S.tun(i)) k = Math.min(k, 6.1); return k - .06; };

  const i4 = o => RENK.indexOf(o.car) * 1.7;
  class Player {
    constructor(car, x) { this.car = car; this.x0 = x; this.reset(0); }
    reset(z) { Object.assign(this, { z, x: this.x0, v: 54, vx: 0, steer: 0, yaw: 0, bg: 0, in: 0, brake: false, off: false, done: 0, yer: 0, darbe: 0, surt: 0, memo: { ben: true }, nit: 1, yak: 0, bekle: 0, fov: 1, ruzgar: 0, temas: -9, komb: 0, kombT: 0, msj: null, sira: 0, bz: 1, mola: null, yedi: null, pat: null, ceza: 0, flas: 0, uyari: false, vo: 54, sonTur: false, kutu: null, esya: null, esT: 0, camT: 0, savT: 0, kayT: 0, irkT: 0, mua: 0, nazar: 0, dalga: -9, ferah: -9, yedigiT: -9, isabet: 0, kornaT: 0 }); }
  }
  class Screen {
    // duzen: tek | ust (üst-alt) | yan (sol-sağ) | karsi (üst yarı ters döner, telefon masada)
    constructor(cv, o) { Object.assign(this, { cv, duzen: "ust", a: 0, b: 100, cars: ["kirmizi"], time: 0, seen: false, mod: "gezi", tur: 3, ustte: false, dtS: 1 / 60 }, o); this.g = cv.getContext("2d"); this.kur(); }
    kur() { this.P = this.cars.map((c, i) => new Player(c, this.cars.length > 1 ? (i ? 2.3 : -2.3) : this.mod === "gezi" ? 0 : -2.3)); this.W = 0; }
    get yer2() { return this.cars.length > 1 ? this.duzen : "tek"; }
    async use(n) { this.sira = n; const [s] = await Promise.all([scene(n), ...this.cars.map(c => araba(c).catch(() => {}))]); if (this.sira !== n) return false; this.name = n; this.S = s; this.restart(); return true; }
    restart() {
      const S = this.S, t = S.S.traf; this.time = 0; this.son = 0; MOLA.havaKur(this); ATMA.kur(this); this.bit = this.chill ? Infinity : (this.a + S.T.N * this.tur) * SL; this.P.forEach((p, i) => { p.reset((this.a - i * .3) * SL); p.bg = S.S.bg0; });
      const arac = o => ({ yaw: 0, vx: 0, darbe: 0, memo: {}, ...o });
      const [, kac, cins] = TRAFIK[this.name] || TRAFIK.kanyon; this.cins = cins.split(" "); this.tn = 0;
      if (this.mod === "gezi") { const G = [this.cins[0], t.find(c => HUY[CARS[c]] && c !== this.cars[0]), this.cins[1], this.cins[2], t.findLast(c => HUY[CARS[c]] && c !== this.cars[0]), this.cins[3], this.cins[4 % this.cins.length]]; this.cpu = G.map((c, i) => arac({ car: c, z: (this.a + 9 + i * 14) * SL, x: i & 1 ? 2.5 : -2.5, hiz: HIZ[c] || 45 + i })); for (const o of this.cpu) o.v = o.hiz; return; }
      const rk = this.chill ? [] : this.rak || RENK.filter(c => !this.cars.includes(c)).slice(0, 5); for (const p of this.P) p.v = this.chill ? 28 : 0; if (this.chill) { CHILL.kur(this); this.hava = this.hava.map(t => t + 10); }
      this.cpu = rk.map((c, i) => arac({ car: c, z: (this.a + 3 + i * 2.2) * SL, x: i & 1 ? -2.4 : 2.4, v: 0, hiz: (secim.kolay ? 54 : 55.5) + i * 1.2, yan: i & 1 ? -1.2 : 1.2, rakip: true, guc: 6 + i * 2.5, yak: 0, huy: HUYLAR[c] || .5, hirs: 0, vur: 0, itis: 3 + i, blok: 0, kal: 0, tarafX: 0, pit: 0 }));
      { const f = S.S.ist / S.T.N, G = [0, 1, 2].filter(k => k + f > .55 && k + f < 2.2); this.cpu.forEach((o, i) => { o.pit = G[(i + (Math.random() * 2 | 0)) % G.length]; }); } // kimi erken, kimi geç yanaşır
      const n = Math.round(kac * (this.chill ? .55 : secim.kolay ? kac > 20 ? .85 : .95 : kac > 20 ? .92 : 1.1)), son = this.gorus(); for (let i = 0; i < n; i++) { const o = arac({ v: 0 }); this.cpu.push(o); this.dogur(o, this.a * SL + (this.chill ? 70 : 260), this.a * SL + son + 300); }
    }
    gorus() { return Math.min(110, this.S.S.dist || 110) * SL; }
    // trafiğe araç salar: şeridin tam ortası hep açık kalmaz, iki şerit birden kapanmaz, yoğunluk yol boyunca dalgalanır
    dogur(o, a, b) {
      let z, x; for (let k = 0; k < 40; k++) { if (k > 16) b += 14; z = a + Math.random() * (b - a); x = (Math.random() < .5 ? -1 : 1) * (1.75 + Math.random() * 1.15); if (Math.random() > .35 + .65 * (.5 + .5 * Math.sin(z / this.S.T.len * Math.PI * 6))) continue; if (this.cpu.every(q => q === o || q.z == null || q.rakip || Math.abs(q.z - z) > (q.sx * x > 0 ? 24 : 44))) break; }
      const c = this.cins[this.tn++ % this.cins.length]; if (c === "moto") x *= 1.25; Object.assign(o, { car: c, z, x, sx: x, vx: 0, kac: 0, hiz: HIZ[c] + Math.random() * 3, sinyal: 0, sin: 2 + Math.random() * 6, memo: {}, yazi: null, m0: null, m1: null, d0: null, d1: null }); o.v = o.hiz;
    }
    sahne(n) { return scene(n).catch(() => {}); }
    nitro(p) { if (this.chill && !p?.mola) { if (p) CHILL.tempo(this); return false; } if (p?.mola) { p.mola.onay = p.mola.f === "sec"; return false; } if (!p || !p.bz || this.mod !== "yaris" || p.done || this.time < 3.6 || p.yak > 0 || p.bekle > 0) return false; if (p.nit < 1) { this.olay("bos", 1, p); return false; } p.nit--; p.yak = 1.7 * (OZ[p.car].sure || 1); p.bekle = p.yak + .9; this.olay("nitro", 1, p); return true; }
    // ses çıkaran olay; çizgi romanda ekranda da patlar
    olay(ad, g, a, b) { this.ses?.(ad, g, a, b); const s = { carp: g > .25 && "GÜM!", surt: b && "ÇAT!", nitro: "VUUU!", flas: "ŞAK!", patla: "ŞLAK!", sicrat: "FOŞŞ!", tane: "ŞIKIR!", zurna: "ZIRT!", nazar: "ÇIN!" }[ad]; if (s) for (const p of this.P) if ((p === a || p === b) && !(p.pat && this.time - p.pat.t < .5)) p.pat = { s, t: this.time, x: p === a && b ? clamp((b.x - a.x) * .16, -.25, .25) : p === b ? clamp((a.x - b.x) * .16, -.25, .25) : ad === "nitro" ? .24 : 0, k: hash(this.time * 60 | 0, 3) }; }
    patla(O, p) {
      const e = p.pat, t = e ? this.time - e.t : 9; if (t > .55 || t < 0) return; const q = O.q, b = q * 2, w = tw(e.s, b), r = w * (.5 + .34 * Math.min(1, t * 14)), X = clamp(O.w * (.5 + e.x), r + 4, O.w - r - 4), Y = O.h * .52, yil = (R, c) => { const P = []; for (let i = 0; i < 26; i++) { const a = i * Math.PI / 13 + e.k, u = R * (i & 1 ? .74 : 1 + .2 * hash(i, 7)); P.push([X + Math.cos(a) * u * 1.2, Y + Math.sin(a) * u * .72]); } O.poly(P, c); };
      yil(r + 4 * q, BLACK); yil(r + 2 * q, hex(0xffd24a)); yil(r * .8, WHT); const x = Math.round(X - w / 2), y = Math.round(Y - 3.5 * b); for (const [i, j] of [[-q, 0], [q, 0], [0, -q], [0, q], [q, q], [2 * q, 2 * q]]) text(O, e.s, x + i, y + j, BLACK, b, 0); text(O, e.s, x, y, RED, b, 0);
    }
    mesaj(p, m, s = 1.1) { p.msj = [m, this.time + s]; }
    // sıralama: önde olandan sona
    sirala() { return [...this.cpu.filter(o => o.rakip), ...this.P].sort((a, b) => a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.z - a.z); }
    size() {
      const r = this.cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), G = GORUNUM.simdi, en = this.yer2 === "yan" ? r.width / 2 : r.width, ref = en < 480 ? 330 : en < 950 ? 480 : 620, kat = w => Math.max(1, Math.round(en * d / w)), want = ref * secim.kalite * G.en, k = G.duz ? Math.max(1, en * d / want) : kat(want), W = Math.min(this.yer2 === "yan" ? 1200 : 760, Math.ceil(r.width * d / k)) & ~1, Hh = Math.min(780, Math.ceil(r.height * d / k)) & ~1;
      if (W !== this.W || Hh !== this.H || G !== this.G) { this.G = G; this.cv.style.imageRendering = G.duz ? "auto" : ""; this.W = W; this.H = Hh; this.cv.width = W; this.cv.height = Hh; this.V = this.yer2 === "tek" ? new Spr(W, Hh) : this.yer2 === "yan" ? new Spr(W / 2 - 1, Hh) : new Spr(W, Hh / 2 - 1); { const V = this.V, o = kat(ref) / k, q0 = V.w / o > 460 && V.h / o > 250 ? 2 : 1, q = q0 * o; V.q = Math.max(1, q0 === 1 ? Math.floor(q + .7) : Math.round(q)); } // yazı boyu görünümden bağımsız
        this.img = this.g.createImageData(W, Hh); this.out = new Uint32Array(this.img.data.buffer); }
    }
    step(ham) { // kare süresi yumuşatılır, fizik küçük adımlarla ilerler
      this.dtS += (clamp(ham, .004, .05) - this.dtS) * .12; const dt = this.dtS, n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) this.adim(dt / n);
      if (this.mod === "gezi" && this.P[0].z > this.b * SL) { if (this.sonra) this.sonra(); else this.restart(); }
      if (this.mod === "yaris" && this.time > 3.6) this.P.forEach((p, k) => { if (!p.done) this.odul(p, k); });
      if (this.mod === "yaris" && !this.son && this.P.every(p => p.yer)) { this.son = this.time; this.bitince?.(); }
    }
    adim(dt) {
      const S = this.S, T = S.T, yaris = this.mod === "yaris", chill = yaris && !!this.chill, geri = yaris && !chill && this.time < 3.6, kolay = secim.kolay, cur = z => { const f = z / SL, i = Math.floor(f); return lerp(T.curve[md(i, T.N)], T.curve[md(i + 1, T.N)], f - i); }; this.time += dt; S.t += dt;
      const ark = (a, b) => { const d = md(b - a, T.len); return d > T.len / 2 ? d - T.len : d; }; // tur farkından bağımsız uzaklık
      const hepsi = [...this.P, ...this.cpu]; if (chill) CHILL.adim(this, dt);
      const oto = (p, c) => { const tx = clamp(c * 700, -1.8, 1.8) + p.x0 * .55; let best = 1e9, to = tx; for (const l of [tx, -2.9, 2.9]) { let w = Math.abs(l - p.x) * .003 + (l === tx ? 0 : .004); for (const o of hepsi) { const dz = ark(p.z, o.z); if (o !== p && dz > -5 && dz < 75 && Math.abs(o.x - l) < 2.4) w += 1 / (Math.abs(dz) + 2); } if (w < best) { best = w; to = l; } } return clamp((to - p.x) * .5, -1, 1); };
      for (const p of this.P) {
        const X = OZ[p.car], c = cur(p.z + 4), [vm0, hz0, savr] = HUY[CARS[p.car]], man = yaris && !p.done, guclu = MOLA.etkin(p, "menemen", this.time), yapis = MOLA.etkin(p, "ayran", this.time), vmax = vm0 + (guclu ? 3 : 0), hizl = hz0 * (guclu ? 1.35 : 1), kay = this.yag * (yapis || chill ? 0 : kolay ? .6 : 1), z0 = p.z; p.flas = Math.max(0, p.flas - dt * 5); p.vo += (p.v - p.vo) * dt * .4; let st, goal = vmax; p.darbe = Math.max(0, p.darbe - dt * 3); p.surt = Math.max(0, p.surt - dt * 4);
        if (geri) { p.v = 0; p.steer += (p.in - p.steer) * dt * 6; p.yaw = 0; continue; }
        if (yaris && p.done && !p.yer && this.time - 3.6 >= p.done) p.yer = this.yer(p); if (p.mola) { MOLA.adim(this, p, dt); p.fov += (1 - p.fov) * Math.min(1, dt * 5); p.bg += c * p.v * dt * 660; continue; }
        p.yak = Math.max(0, p.yak - dt); p.bekle = Math.max(0, p.bekle - dt); p.fov += ((p.yak > 0 ? .84 : 1) - p.fov) * Math.min(1, dt * 5);
        if (man && chill) { const el = CHILL.el(this, p), u = md(p.z / SL - S.S.ist, T.N); st = el ? clamp(p.in, -1, 1) * .8 : oto(p, c); goal = CHILL.hedef(this, p, hepsi, ark, c); if (el && p.x > RW + .1 && u > 1 && u < 15) { MOLA.gir(this, p, this.P.indexOf(p), true); continue; } }
        else if (man) { st = clamp(p.in, -1, 1); if (p.brake) goal = 16; else if (kolay) goal = vmax - 3; MOLA.yak(this, p, dt); { const u = md(p.z / SL - S.S.ist, T.N); if (p.x > RW + .1 && u > 1 && u < 15 && p.bz < .9) { MOLA.gir(this, p, this.P.indexOf(p), true); continue; } }
          if (X.korna && this.time > (p.kornaT || 0)) for (const o of this.cpu) { const d = ark(p.z, o.z); if (!o.rakip && d > 8 && d < 46 && Math.abs(o.x - p.x) < 2.2) { o.sx = (o.x > p.x || p.x < -1.5 ? 1 : -1) * 3.6; o.sinyal = 0; o.kac = this.time + 2; if (this.time > (p.kornaT || 0)) { p.kornaT = this.time + 4; this.olay("havali", .8, p); } } }
          p.ruzgar = 0; if (p.v > 42) for (const o of hepsi) if (o !== p) { const d = ark(p.z, o.z); if (d > 5 && d < 30 && Math.abs(o.x - p.x) < 1.1) p.ruzgar = 1; } // öndekinin rüzgârı
          if (p.yak > 0) goal = vmax + 17; else if (p.ruzgar && !p.brake) goal += 3; if (!p.bz) goal = Math.min(goal, 24);
          if (!p.off && p.surt < .5) p.nit = Math.min(3, p.nit + dt * (1 / 16 + (p.ruzgar ? .26 : 0)) * (X.nit || 1)); }
        else { st = oto(p, c); goal = 58 - Math.min(18, Math.abs(c) * 3600); }
        const hz = (Math.abs(st) > Math.abs(p.steer) || st * p.steer < 0 ? 6 : 11) * (1 - .38 * kay), sav = this.time < p.savT, kayg = this.time < p.kayT; if (sav) { st *= .35; goal = Math.min(goal, 34); } p.steer += (st - p.steer) * Math.min(1, dt * hz);
        p.v += clamp(goal - p.v, -(p.brake ? 42 * (1 - .35 * kay) : p.bz ? 11 : 16) * dt, (hizl + (p.yak > 0 ? 22 : 0)) * dt); const tut = (2.6 + p.v * (kolay ? .085 : .1)) * (sav ? .5 : kayg ? .32 : 1) * (X.don || 1); p.vx *= Math.exp(-6 * dt); if (kayg) p.vx += Math.sin(this.time * 6.5) * 26 * dt;
        p.x += (p.steer * tut * Math.min(1, p.v / 14) + p.vx) * dt; if (man) p.x -= c * Math.min(p.v, 70) ** 2 * savr * (chill ? .03 : kolay ? .13 : .18) * (yapis ? .5 : 1 + .7 * kay) * dt;
        p.off = Math.abs(p.x) > RW - .5 && !(p.x > 0 && S.S.cep(p.z / SL) > .5); if (p.off && p.v > 30) p.v -= (kolay ? 14 : 22) * (X.dis ?? 1) * dt;
        p.z += p.v * dt; p.bg += c * p.v * dt * 660; const yw = p.steer * .2 + clamp(c * 30, -.16, .16) + (sav ? Math.sin(this.time * 17) * .62 : kayg ? Math.sin(this.time * 6.5) * .3 : 0); p.yaw += (yw - p.yaw) * Math.min(1, dt * 12);
        if (man && !chill) MOLA.radar(this, p, z0); if (yaris && !p.done && p.z >= this.bit) { p.done = this.time - 3.6 + p.ceza; if (!p.ceza) p.yer = this.yer(p); }
      }
      const on = Math.max(...this.P.map(p => p.z)), ar = Math.min(...this.P.map(p => p.z)), gor = this.gorus(); if (!geri) MOLA.hava(this, dt);
      // rakip kavgası: her rakip en yakın oyuncuya göre konuşlanır; arkadan gelen iki kişi hep bastırır
      const acik = this.P.filter(p => !p.done), avci = new Set(); if (yaris && !geri) { for (const o of this.cpu) if (o.rakip) { o.ref = acik.reduce((a, p) => !a || Math.abs(p.z - o.z) < Math.abs(a.z - o.z) ? p : a, null); } for (const p of acik) this.cpu.filter(o => o.ref === p && !o.mola && !o.done && o.z < p.z).sort((a, b) => b.z - a.z).slice(0, 2).forEach(o => avci.add(o)); }
      // boş şerit seçimi: önü en açık olan
      const serit = (o, tx) => { let best = 1e9, to = tx; for (const l of [tx, -2.9, 2.9, 0]) { let w = Math.abs(l - o.x) * .004 + (l === tx ? 0 : .004); for (const q of hepsi) { if (q === o || q.mola) continue; const d = ark(o.z, q.z), g = GOVDE[CARS[q.car]][0] + 1.15; if (d > -5 && d < 80 && Math.abs(q.x - l) < g && q.v < o.v + 2) w += 1 / (Math.abs(d) + 2); } if (o.rakip) w += ATMA.tehlike(this, o, l, ark); if (w < best) { best = w; to = l; } } return to; };
      for (const o of this.cpu) {
        const c = cur(o.z); o.yaw = clamp(c * 30, -.16, .16); o.darbe = Math.max(0, o.darbe - dt * 3); if (geri) continue; let to = o.sx ?? (o.sx = o.x), goal = o.hiz;
        if (o.rakip) {
          if (o.mola) { MOLA.adim(this, o, dt); continue; } const p = o.ref, z0 = o.z, rad = md(S.S.radar - o.z / SL, T.N), pu = md(o.z / SL - S.S.ist, T.N), don = Math.min(12, Math.abs(c) * 2300); o.z0 = z0; goal -= don + 2 * this.yag;
          if (!o.done && !o.pitti && Math.floor((o.z / SL - S.S.ist) / T.N) === o.pit && pu < 8) { MOLA.gir(this, o, 1 + Math.max(-1, ...this.cpu.map(q => q.mola ? q.mola.sira : -1)), false); continue; }
          o.yak = Math.max(0, o.yak - dt); o.hirs = Math.max(0, o.hirs - dt); o.vur = Math.max(0, o.vur - dt); let kes = null, tx = clamp(c * 600, -1.6, 1.6) + o.yan;
          if (p && !p.mola && !o.done) {
            const d = p.z - o.z, hz = Math.max(30, p.vo), son = p.z > this.bit - T.len * .35, sert = o.huy; // d > 0: rakip arkada
            if (o.d0f != null && this.time > 8) { if (o.d0f <= 0 && d > 0) { o.hirs = 5 + 5 * sert; o.guc = Math.min(o.guc, 1.6 + Math.random() * 1.5); } if (o.d0f > 0 && d <= 0) { o.blok = 2.5 + 3 * sert; o.kal = .5; } } o.d0f = d;
            if (d > 0) {
              if (avci.has(o)) goal = Math.max(goal, Math.min((kolay ? 67 : 68) + (d > 70 ? 7 : 0), hz + clamp((d - 6) / 10, kolay ? 1.9 : 2, kolay ? 13 : 15) - don * .35 + (o.hirs ? 1.5 : 0) - (son ? kolay ? 2.8 : 4 : 0))); else goal += clamp(d / 38, 0, kolay ? 5 : 8);
              if (d > 13 && d < 42) tx = p.x; // rüzgârına girer
              else if (d <= 13) { if (!o.tarafX || (o.kal -= dt) < 0) { o.tarafX = p.x > .4 ? -1 : p.x < -.4 ? 1 : o.tarafX || (Math.random() < .5 ? -1 : 1); o.kal = .9; } tx = clamp(p.x + o.tarafX * 2.7, -3.7, 3.7); }
            } else {
              const g = -d; goal -= clamp((g - 18) / 16, 0, kolay ? 12 : 9); if (o.hirs) goal += 2; if (son) goal -= kolay ? 2.2 : 4;
              if (g > 4 && g < 30) { if ((o.blok -= dt) > 0) { if ((o.kal -= dt) < 0) { o.kal = kolay ? .5 : .3; o.kesX = p.x; } kes = o.kesX ?? null; } else if (o.blok < -(3.4 - 2 * sert)) o.blok = 1.4 + 2.4 * sert; } else o.kesX = null;
            }
            if (Math.abs(d) < 3.6 && Math.abs(p.x - o.x) < 4.6 && (o.itis -= dt) < 0) { o.itis = 1.3 + (1 - sert) * 3 + Math.random() * 1.6; o.vur = .42; }
            if (o.vur > 0 && Math.abs(d) < 5) kes = p.x;
          } else goal += clamp((on - o.z) / 38, kolay ? -5.5 : -4.5, kolay ? 5 : 8);
          if ((o.dus = (o.dus || 0) - dt) < 0) { o.dus = .18; const bx = ATMA.bohca(this, o, ark); o.hedef = serit(o, bx ?? tx); } to = kes != null && hepsi.every(q => { if (q === o || q === p) return true; const d = ark(o.z, q.z); return d < -4 || d > 26 || Math.abs(q.x - kes) > 2.2; }) ? kes : o.hedef;
          if ((o.guc -= dt) < 0 && Math.abs(c) < .0012 && !o.done) { o.guc = 11 + Math.random() * 7; o.yak = 1.5; } if (o.yak > 0) goal += 9;
          if (rad < 9 && o.hirs < 4) goal = Math.min(goal, MOLA.RADAR - 1);
          if (this.time < o.camT) { goal -= 12; to = clamp(o.x + Math.sin(this.time * 4 + i4(o)) * 2.6, -3.6, 3.6); } if (this.time < o.kayT) { goal -= 9; o.vx += Math.sin(this.time * 6.5 + i4(o)) * 26 * dt; o.yaw += Math.sin(this.time * 6.5) * .3; } if (this.time < o.savT) { goal = Math.min(goal, 26); to = o.x; o.yaw += Math.sin(this.time * 17) * .6; }
        } else if (o.hiz > 34) { // taksi ve kurye şerit değiştirir, önce sinyal verir
          if ((o.sin -= dt) < 0) { if (o.sinyal) { o.sx = o.sinyal * Math.abs(o.sx); o.sinyal = 0; o.sin = 5 + Math.random() * 6; } else { const s = -Math.sign(o.sx), bos = hepsi.every(q => { if (q === o) return true; const d = ark(o.z, q.z); return d < -30 || d > 30 || q.x * s < -.6; }); o.sin = bos ? 1.1 : 1.5; if (bos) o.sinyal = s; } }
        }
        for (const q of hepsi) { if (q === o || q.mola) continue; const dz = ark(o.z, q.z), gen = GOVDE[CARS[q.car]][0] + GOVDE[CARS[o.car]][0], ya = Math.abs(q.x - o.x) < gen + .1; if (dz > 0 && ya && dz < (o.rakip ? 9 : 16) && q.v < goal) goal = Math.min(goal, q.v + (o.hirs > 0 && q === o.ref ? 2.5 : -.5)); if (!o.rakip && !q.rakip && q.sx != null && dz > 0 && dz < 38 && q.v < goal && o.car !== "moto") goal = q.v - .3; if (Math.abs(dz) < 6 && !ya && !(o.vur > 0 && q === o.ref) && Math.abs(q.x - to) < gen + .1) to = o.x; } // yandakinin üstüne kırmaz
        o.brake = goal < o.v - 2; const yn = o.rakip ? o.vur > 0 ? 8 : 4.6 : this.time < o.kac ? 6 : 3; o.v += clamp(goal - o.v, -30 * dt, (o.yak > 0 ? 26 : 14) * dt); o.vx *= Math.exp(-6 * dt); o.x += clamp(clamp(to, -3.9, 3.9) - o.x, -yn * dt, yn * dt) + o.vx * dt; o.z += o.v * dt;
        if (o.rakip) { if (!o.done) MOLA.radar(this, o, o.z0 ?? o.z); if (yaris && !o.done && o.z >= this.bit) o.done = this.time - 3.6 + (o.ceza || 0); }
        else if (!yaris) { if (o.z < ar - 60) o.z += 620 + (on - ar); if (o.z > on + 700) o.z -= 640; }
        else if (o.z < ar - 40 || chill && o.z > on + gor + 420) this.dogur(o, on + gor, on + gor + 300);
      }
      if (geri) return;
      // çarpışma: gövdeler asla iç içe kalmaz, hız ağırlığa göre paylaşılır
      for (let tekrar = 0; tekrar < 2; tekrar++) {
        for (let i = 0; i < hepsi.length; i++) for (let j = i + 1; j < hepsi.length; j++) {
          const a = hepsi[i], b = hepsi[j], dz = ark(a.z, b.z); if (Math.abs(dz) > 7 || a.mola || b.mola) continue; const A = GOVDE[CARS[a.car]], B = GOVDE[CARS[b.car]], dx = b.x - a.x, ox = A[0] + B[0] + .06 - Math.abs(dx), oz = A[1] + B[1] + .1 - Math.abs(dz); if (ox <= 0 || oz <= 0) continue; a.temas = b.temas = this.time;
          const mA = A[2] * (a.yedi && MOLA.etkin(a, "kofte", this.time) ? 3 : 1), mB = B[2] * (b.yedi && MOLA.etkin(b, "kofte", this.time) ? 3 : 1), wa = mB / (mA + mB), wb = 1 - wa;
          if (ox < oz * .8 && ox < .9) { const s = Math.sign(dx) || 1, hz = Math.abs(a.steer || 0) + Math.abs(b.steer || 0); a.x -= s * ox * wa; b.x += s * ox * wb; if (b.sx != null && !b.rakip) b.sx = b.x; if (a.sx != null && !a.rakip) a.sx = a.x; const it = 1.4 + hz * 1.6 + (a.vur > 0 || b.vur > 0 ? 2.2 : 0); a.vur = b.vur = 0; a.vx = Math.min(a.vx * s, 0) * s - s * it * wa; b.vx = Math.max(b.vx * s, 0) * s + s * it * wb; if (a.darbe < .2) this.olay("surt", .5, a, b); a.surt = b.surt = 1; }
          else { const [ar2, on2, wA, wO] = dz > 0 ? [a, b, wa, wb] : [b, a, wb, wa], fark = ar2.v - on2.v; ar2.z -= oz * wA; on2.z += oz * wO; if (fark > 0) { ar2.v = Math.max(0, ar2.v - fark * wA * 1.25 * (ar2 instanceof Player ? OZ[ar2.car].carp || 1 : 1)); on2.v += fark * wO * 1.25; const g = Math.min(1, fark / 24); if (g > .06) { this.olay("carp", g * (chill ? .3 : 1), ar2, on2); ar2.darbe = Math.max(ar2.darbe, chill ? g * .3 : g); if (ar2 instanceof Player && g > .2) { ar2.nit = Math.max(0, ar2.nit - .4); ar2.yak = 0; } } } }
        }
        if (!tekrar && yaris) ATMA.adim(this, dt, hepsi, ark);
        for (const p of hepsi) for (const s of [-1, 1]) { if (p.mola) continue; const k = kenar(S, p.z + 2, s) - GOVDE[CARS[p.car]][0]; if (p.x * s > k) { p.x = s * k; if (p instanceof Player && p.v > 20) { if (!p.surt) this.olay("surt", .8, p); p.surt = 1; p.v -= (kolay ? 9 : 20) * dt; } p.vx = Math.min(p.vx * s, 0) * s; } }
      }
    }
    // kıl payı geçiş ve sıra atlama nitroyu doldurur
    odul(p, k) {
      for (const o of this.cpu) { const d = o.z - p.z, e = o["d" + k]; o["d" + k] = d; if (e == null || e <= 0 || d > 0 || e > 20) continue; if (o.car === "dugun" || o.car === "tupcu") this.olay(o.car, 1, p); if (this.chill) continue; const bos = Math.abs(o.x - p.x) - GOVDE[CARS[o.car]][0] - GOVDE[CARS[p.car]][0]; if (bos < .62 && p.v - o.v > 8 && this.time - p.temas > .5) { p.komb = this.time < p.kombT ? p.komb + 1 : 1; p.kombT = this.time + 4; p.nit = Math.min(3, p.nit + .3); this.mesaj(p, "KIL PAYI" + (p.komb > 1 ? " X" + p.komb : "")); this.olay("kil", Math.min(5, p.komb), p); } }
      if (this.chill) return; const y = this.yer(p); if (p.sira && y !== p.sira && this.time > 6) { p.oynadi = this.time; const o = this.sirala()[y < p.sira ? y : y - 2]; if (y < p.sira) { p.nit = Math.min(3, p.nit + .2); this.olay("gec", 1, p); } else if (o && RENKH[o.car] && !this.P.includes(o) && !p.mola && !(p.msj && this.time < p.msj[1])) this.mesaj(p, ISIM[o.car] + " GEÇTİ!", .9); } p.sira = y; const t = Math.floor((p.z - this.a * SL) / this.S.T.len); if (t === this.tur - 1 && !p.sonTur && this.tur > 1) { p.sonTur = true; this.mesaj(p, "SON TUR", 2); }
    }
    // sonuç tablosu
    tablo() { return this.sirala().map((o, i) => ({ yer: i + 1, ad: this.P.includes(o) ? this.P.length > 1 ? "Oyuncu " + (this.P.indexOf(o) + 1) : "Sen" : ISIM[o.car][0] + ISIM[o.car].slice(1).toLocaleLowerCase("tr"), renk: "#" + RENKH[o.car].toString(16).padStart(6, "0"), ben: this.P.includes(o), sure: o.done || 0 })); }
    yer(p) { return 1 + [...this.cpu.filter(o => o.rakip), ...this.P].filter(o => o !== p && (p.done ? o.done && o.done < p.done : o.z > p.z)).length; }
    draw() {
      if (!this.S) return; this._yer = new Map(this.mod === "gezi" || this.chill ? [] : this.sirala().map((o, i) => [o, i + 1])); const { V, W, H: Hh, S, out } = this, vw = V.w, vh = V.h, yer = this.yer2; if (yer !== "tek") out.fill(BLACK);
      this.P.forEach((p, k) => {
        this.et = []; const mv = o => ({ car: o.car, x: o.x, z: o.z + 7.2, yaw: o.yaw, brake: o.brake, memo: o === p ? p.memo : (o["m" + k] || (o["m" + k] = {})), ust: this.mod === "gezi" ? null : o === p ? (v, X, Y, s) => { p.ciz = [X, Y, s]; ATMA.ustunde(this, v, p, X, Y, s, true); } : (v, X, Y, s) => this.ustu(v, o, X, Y, s) }), movers = [...this.cpu, ...this.P.filter(q => q !== p)].map(mv), ic = secim.kamera === "ic" && this.mod !== "gezi"; if (!ic) movers.push(mv(p)); if (this.mod === "yaris") movers.push(...ATMA.yolda(this)); S.yag = this.yag;
        const sars = (p.off && p.v > 8 ? Math.sin(this.time * 23) * .02 : 0) + p.darbe * Math.sin(this.time * 40) * .05;
        S.render(V, ic ? { x: p.x - .28, z: p.z + 5.6, h: 1.34 + sars * .6, bg: p.bg, fov: p.fov, hz: vh > vw * 1.3 ? .46 : .43 } : { x: p.x > 5.2 ? p.x - .94 : p.x * .82, z: p.z, h: 2.3 + sars, bg: p.bg, fov: p.fov, hz: yer === "ust" || yer === "karsi" ? .44 : this.mod === "gezi" ? .5 : vh > vw * 1.3 ? .52 : .47 }, movers); this.fx(V, p, ic); ATMA.cam(this, V, p); if (ic) KOKPIT.ciz(this, V, p); bloom(V, S.S.th, S.S.bl * this.G.isik); this.G.son(V, { hiz: clamp((p.v - 12) / 50, 0, 1.25) });
        for (const f of this.et) f(V); if (this.chill && this.perde > 0 && this.mod === "yaris") { const D = V.d, a = (1 - this.perde) ** 1.5 * 256 | 0; for (let i = 0; i < D.length; i++) { const c = D[i]; D[i] = ((c & 0xff00ff) * a >>> 8 & 0xff00ff) | ((c & 0xff00) * a >>> 8 & 0xff00) | 0xff000000; } } if (this.mod !== "gezi") { if (this.G.pat) this.patla(V, p); this.hud(V, p, k); }
        if (yer === "yan") for (let y = 0; y < vh; y++) out.set(V.d.subarray(y * vw, y * vw + vw), y * W + k * (vw + 2)); else { const o = yer === "tek" ? 0 : k * (vh + 2) * W; out.set(V.d, o); if (yer === "karsi" && !k) out.subarray(0, vw * vh).reverse(); }
      });
      if (this.mod === "gezi" && this.logo) { const O = { w: W, h: Hh, d: out, set: V.set, rect: V.rect, get: V.get, blit: V.blit }, gen = W > 460, L = this.logo[gen && !this.gezdi ? 2 : 1]; O.blit(L, gen && this.gezdi ? 14 : Math.round((W - L.w) / 2), Math.round(Hh * .05), L.w, L.h); }
      if (this.mod === "gezi") { const k = 1 - this.time / .5; if (k > 0 && this.time) for (let y = 0; y < Hh; y++) if ((y % 16) / 16 < k) out.fill(BLACK, y * W, y * W + W); }
      this.g.putImageData(this.img, 0, 0);
    }
    // yarışçının üstünde sıra numarası durur; trafikte durmaz, sinyal verirse yanıp söner
    ustu(V, o, X, Y, s) {
      if (o.rakip || o instanceof Player) {
        ATMA.ustunde(this, V, o, X, Y, s);
        if (o.yak > 0) { const r = s * .34; for (const e of [-.3, .3]) V.glow(X + e * s, Y - .42 * s, r * (1.1 + Math.random() * .5), 40, 120, 230); }
        if (s < 1.6 || this.mod !== "yaris" || this.chill) return; const q = V.q, y = Math.round(Y - 1.62 * s - 13 * q), x = Math.round(X - 4.5 * q), no = String(this._yer.get(o)), es = s > 5 && o.esya; this.et.push(V => { if (es) { V.rect(x + 10 * q, y, 11 * q, 11 * q, hex(0x5a2a4a)); ATMA.kup(V, SPR[ATMA.resim(es)], x + 15.5 * q, y + 10 * q, 10 * q); } V.rect(x, y, 9 * q, 9 * q, BLACK); V.rect(x, y + 9 * q, 9 * q, 2 * q, hex(RENKH[o.car])); text(V, no, x + 2 * q, y + q, WHT, q, 0); });
      } else if (s > V.w * .028 && (o.car === "kamyon" || o.car === "tir" || o.car === "dolmus") && this.mod === "yaris") { const q = Math.max(1, V.q >> 1), t = o.yazi || (o.yazi = MOLA.ARKA[Math.random() * MOLA.ARKA.length | 0]), w = tw(t, q), x = Math.round(clamp(X - w / 2, 3 * q, V.w - w - 3 * q)), y = Math.round(Math.max(V.h * .3, Y - (o.car === "dolmus" ? 2.7 : 3.7) * s)); this.et.push(V => { V.rect(x - 3 * q, y - 5 * q, w + 6 * q, 16 * q, hex(0x8a1820)); V.rect(x - 2 * q, y - 4 * q, w + 4 * q, 14 * q, hex(0xffd23c)); text(V, t, x, y, hex(0x5a0c14), q, 0); }); }
      if (o.sinyal && Math.sin(this.time * 22) > 0) { const g = GOVDE[CARS[o.car]][0]; V.glow(X + o.sinyal * g * .86 * s, Y - .8 * s, Math.max(2.5, s * .4), 230, 130, 10); }
    }
    fx(V, p, ic) {
      const t = this.S.t, F = this.S.F, s = F / 7.2, cx = V.w / 2 + p.x * .18 * s, cy = this.S.hy + 2.3 * F / 5.2, yag = this.yag;
      if (yag && !this.S.S.rain) { const D = V.d, a = 1 - .3 * yag, e = 1 - .55 * yag; for (let i = 0; i < D.length; i++) { const c = D[i], r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255, l = (r * 3 + g * 6 + b) / 10; D[i] = (l + (r - l) * e) * a + 8 * yag | ((l + (g - l) * e) * a + 11 * yag) << 8 | ((l + (b - l) * e) * a + 17 * yag) << 16 | 0xff000000; } }
      if (p.flas > 0) { const D = V.d, k = p.flas * .85, w = 255 * k; for (let i = 0; i < D.length; i++) { const c = D[i]; D[i] = (c & 255) * (1 - k) + w | ((c >> 8 & 255) * (1 - k) + w) << 8 | ((c >> 16 & 255) * (1 - k) + w) << 16 | 0xff000000; } }
      if (yag > .05) {
        if (p.v > 8 && !ic) for (let i = 0; i < 26; i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.9 + a * .5) * s, cy - b * .7 * s, 3 + a * 8, 44, 54, 54); }
        const n = V.w * V.h / 900 * yag | 0; for (let i = 0; i < n; i++) { const x = hash(i, 1) * V.w, y = (hash(i, 2) + t * (2.2 + hash(i, 3))) % 1 * V.h, l = 9 + hash(i, 4) * 12; for (let j = 0; j < l; j++) { const X = x - j * .22 | 0, Y = y + j | 0; if (X >= 0 && Y < V.h) { const q = Y * V.w + X; V.d[q] = mix(V.d[q], WHT, .28); } } }
      } else if (!ic && p.off && p.v > 8 || !ic && this.S.S === SCENES.kapadokya) for (let i = 0; i < (p.off ? 20 : 7); i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.9 + a * .5) * s, cy - b * .5 * s, 4 + a * 10, 30, 21, 14); }
      if (p.yak > 0 || p.fov < .97) { // nitro: egzoz alevi ve hız çizgileri
        const g = clamp((1 - p.fov) / .16, 0, 1), vy = this.S.hy, n = 34, [ex, ey, es] = p.ciz || [cx, cy, s]; if (p.yak > 0 && !ic) for (const e of [-.34, .34]) for (let i = 0; i < 4; i++) V.glow(ex + e * es, ey + (.46 + i * .12) * es, es * (.30 - i * .05) * (.8 + Math.random() * .5), i ? 40 : 130, i ? 110 : 190, 255);
        for (let i = 0; i < n; i++) { const a = hash(i, 9) * 6.283, b = (hash(i, 5) + t * (1.6 + hash(i, 2))) % 1, r0 = V.w * (.34 + b * .5), r1 = r0 + V.w * (.05 + b * .12), c = Math.cos(a), d = Math.sin(a) * .9; V.seg(V.w / 2 + c * r0, vy + d * r0, V.w / 2 + c * r1, vy + d * r1, 1, WHT, .34 * g * b); }
      }
      if (p.surt > .2 && !ic) { const yn = p.x > 0 ? 1 : -1; for (let i = 0; i < 9; i++) { const a = hash(i, t * 40 | 0), b = hash(t * 40 | 0, i); V.glow(cx + yn * (1.35 + a * .3) * s, cy - (.1 + b * .8) * s, 2 + a * 4, 220, 150, 50); } }
    }
    hud(O, p, k) {
      if (this.chill && this.mod !== "gezi") return CHILL.hud(this, O, p);
      const W = O.w, h = O.h, q = O.q, m = 8 * q, t = this.time - 3.6, son = p.done || Math.max(0, t), tm = v => (v / 60 | 0) + ":" + (v % 60).toFixed(1).padStart(4, "0"), sp = String(Math.round(p.v * 3.9)), tur = clamp(1 + Math.floor((p.z - this.a * SL) / this.S.T.len), 1, this.tur);
      const orta = (s, Y, c, b) => { while (b > 1 && tw(s, b) > W - 8) b--; const x = Math.round((W - tw(s, b)) / 2), e = Math.max(1, b >> 1); for (const [i, j] of [[-e, -e], [0, -e], [e, -e], [-e, 0], [e, 0], [-e, e], [0, e], [e, e], [b, b]]) text(O, s, x + i, Y + j, BLACK, b, 0); text(O, s, x, Y, c, b, 0); };
      // sol üst: kaçıncıyım ve kim nerede
      const L = [...this._yer.keys()], y0 = this._yer.get(p), yeni = this.time - (p.oynadi ?? -9) < .5 && Math.sin(this.time * 30) > 0, lq = h < 300 * q ? Math.max(1, q - 1) : q, ay = 9 * lq; text(O, String(y0), m, m, yeni ? WHT : YEL, q * 3); text(O, "/" + L.length, m + 17 * q, m + 14 * q, WHT, q);
      const sat = clamp(Math.floor((h * .62 - m - 28 * q) / ay), 3, L.length), bas = clamp(y0 - 1 - (sat >> 1), 0, L.length - sat); // yer azsa liste oyuncunun çevresini gösterir
      if (this.G.pat) O.rect(m - 3 * lq, m + 26 * q, 74 * lq, sat * ay + 3 * lq, hex(0x1a1420)); L.forEach((o, i) => {
        if (i < bas || i >= bas + sat) return; const y = m + 28 * q + (i - bas) * ay, ben = o === p, fk = Math.abs(o.z - p.z) / Math.max(20, p.v); O.rect(m, y + lq, 4 * lq, 5 * lq, BLACK); O.rect(m, y + lq, 3 * lq, 4 * lq, hex(RENKH[o.car]));
        const ad = this.P.includes(o) ? this.P.length > 1 ? this.P.indexOf(o) + 1 + ". OYUNCU" : "SEN" : ISIM[o.car]; text(O, ad, m + 7 * lq, y, ben ? YEL : WHT, lq); if (Math.abs(i + 1 - y0) === 1 && t > 1 && fk < 20 && !p.done && !o.done) text(O, fk.toFixed(1), m + 9 * lq + tw(ad, lq) + 3 * lq, y, i + 1 < y0 ? hex(0xff9a8a) : TUR2, lq);
      });
      const sag = (s, y, c, b = q) => text(O, s, W - tw(s, b) - m, y, c, b), ust = this.ustte; sag(tm(son), m, WHT); sag("TUR " + tur + "/" + this.tur, m + 12 * q, WHT); if (p.ceza) text(O, "+" + p.ceza, W - tw(tm(son), q) - m - tw("+" + p.ceza, q) - 6 * q, m, hex(0xff6a58), q);
      const sy = ust ? m + 24 * q : h - m - 14 * q, sq = ust ? q : q * 2, kw = tw("KM/SA", q), sx = ust ? W - m - kw - 4 * q - tw(sp, sq) : m; text(O, sp, sx, sy, YEL, sq); text(O, "KM/SA", sx + tw(sp, sq) + 4 * q, ust ? sy : h - m - 7 * q, WHT, q);
      if (!ust && this.mod === "yaris") { const g = 20 * q, y = h - m - 7 * q, x = W - m - g * 3 - 4 * q; for (let i = 0; i < 3; i++) { O.rect(x + i * (g + 2 * q), y, g, 7 * q, BLACK); O.rect(x + i * (g + 2 * q) + q, y + q, Math.round((g - 2 * q) * clamp(p.nit - i, 0, 1)), 5 * q, p.nit >= i + 1 ? hex(0x38d0ff) : hex(0x2a6a8c)); } MOLA.hud(this, O, p, x - 2 * q, y - 26 * q, g * 3 + 4 * q - 4 * q); text(O, "NİTRO", x, y - 11 * q, p.nit >= 1 ? WHT : hex(0x9aa0b0), q); ATMA.kutu(this, O, p, x - 40 * q, h - m - 32 * q, 32 * q); }
      if (ust && this.mod === "yaris") MOLA.hud(this, O, p, W - m - 42 * q, m + 36 * q, 34 * q);
      if (p.msj && this.time < p.msj[1] && !p.done) orta(p.msj[0], h * .3 | 0, YEL, q * 2);
      if (this.mod === "bekle") { if (!k) orta(this.bekleYazi || "BAŞLAMAK İÇİN TIKLA", h * .3 | 0, YEL, q * 2); return; } const g = this.time; if (g < 3.6) orta(g < .6 ? "HAZIR" : String(Math.ceil(3.6 - g)), h * .24 | 0, WHT, q * (g < .6 ? 3 : 5)); else if (g < 4.5) orta("BAŞLA!", h * .24 | 0, YEL, q * 4);
      if (p.done && !p.yer) { orta("RADAR CEZASI +" + p.ceza + " SN", h * .24 | 0, YEL, q * 2); return; }
      if (p.done) { const s2 = this.P.length > 1 && this.son ? (p.done === Math.min(...this.P.map(o => o.done)) ? "KAZANDIN!" : "KAYBETTİN") : p.yer + ". OLDUN"; orta(s2, h * .22 | 0, YEL, q * 3); orta(tm(p.done), (h * .22 | 0) + 30 * q, WHT, q * 2); }
    }
  }
  // ---- kumanda: tuş, parmakla çekme, ekranın yarısına basma ve klavye aynı anda çalışır
  const TUS = { KeyA: [0, -1], KeyD: [0, 1], KeyS: [0, 0], KeyW: [0, 2], Space: [0, 2], ArrowUp: [1, 2], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0], KeyE: [0, 3], KeyQ: [0, 3], Enter: [1, 3], ShiftRight: [1, 3] };
  // tuşlar: piksel ok, küçük fren, dolan nitro
  const OKP = "M9 1h3v14H9v-2H7v-2H5V9H3V7h2V5h2V3h2z", deste = d => { const t = (n, ad, sinif, ic) => `<div class="t ${sinif}" data-t="${n}" data-o="${d.dataset.o}" role="button" aria-label="${ad}">${ic}</div>`, ok = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path d="${OKP}"/></svg>`; d.innerHTML = t(-1, "Sola", "sol", ok) + t(0, "Fren", "fren", "FREN") + t(2, "Nitro", "nitro", "<i></i><b>NİTRO</b>") + t(3, "Eşyayı kullan", "at yok", "<img alt=\"\"><b>AT</b>") + t(1, "Sağa", "sag", ok); };
  const kumanda = (alan, cv, E, acik, oldu) => {
    const parmak = new Map(), tus = new Map(), dugme = [...alan.querySelectorAll(".t")]; let sira = 0;
    const kim = o => E.P.length > 1 ? o : 0, esya = p => E.chill && p && !p.mola ? CHILL.korna(E, p) : ATMA.kullan(E, p);
    const uygula = () => {
      const S = E.P.map(() => ({ in: 0, brake: false, n: -1 })), koy = (o, t, n, yon) => { const s = S[o]; if (!s) return; if (t === 0) s.brake = true; else if (t > 1) return; else if (n > s.n) { s.in = yon; s.n = n; } };
      for (const f of parmak.values()) f.t == null ? koy(f.o, 1, f.n, f.in) : koy(f.o, f.t, f.n, f.t); for (const [k, n] of tus) { const [o, t] = TUS[k]; koy(kim(o), t, n, t); }
      E.P.forEach((p, i) => { p.in = S[i].in; p.brake = S[i].brake; }); for (const d of dugme) { const s = S[kim(+d.dataset.o)], t = +d.dataset.t; if (t < 2) d.classList.toggle("bas", !!s && (t ? s.in * t > .25 : s.brake)); }
      if (S.some(s => s.in)) oldu?.();
    };
    const mola = e => { const r = cv.getBoundingClientRect(), y = E.yer2; let x = (e.clientX - r.left) / r.width, d = (e.clientY - r.top) / r.height, o = 0; if (y === "yan") { o = x < .5 ? 0 : 1; x = x * 2 - o; } else if (y !== "tek") { o = d < .5 ? 0 : 1; d = d * 2 - o; if (y === "karsi" && !o) { x = 1 - x; d = 1 - d; } } return MOLA.dokun(E, E.P[o], x, d); };
    const altta = e => document.elementFromPoint(e.clientX, e.clientY)?.closest(".t"), bas = (f, d) => { f.t = +d.dataset.t; f.o = kim(+d.dataset.o); f.n = ++sira; if (f.t === 2) E.nitro(E.P[f.o]); if (f.t === 3) esya(E.P[f.o]); };
    alan.addEventListener("pointerdown", e => {
      if (!acik() || e.target.closest("button, a")) return; e.preventDefault(); if (!altta(e) && mola(e)) return; const f = { t: null, in: 0, n: ++sira }, d = altta(e); parmak.set(e.pointerId, f); try { alan.setPointerCapture(e.pointerId); } catch {}
      if (d) bas(f, d); else { const r = cv.getBoundingClientRect(), y = E.yer2, x = e.clientX - r.left, ilk = y === "yan" ? x < r.width / 2 : e.clientY < r.top + r.height / 2, en = y === "yan" ? r.width / 2 : r.width, u = (y === "yan" && !ilk ? x - en : x) / en - .5; f.o = y === "tek" || ilk ? 0 : 1; f.ters = y === "karsi" && ilk ? -1 : 1; f.x = e.clientX; f.in = Math.abs(u) < .1 ? 0 : Math.sign(u) * f.ters; } // basılı tutulan yarıya döner, çekince çekilen yöne
      uygula();
    });
    alan.addEventListener("pointermove", e => { const f = parmak.get(e.pointerId); if (!f) return; if (f.t != null) { const d = altta(e); if (d && f.t < 2 && +d.dataset.t < 2 && (+d.dataset.t !== f.t || kim(+d.dataset.o) !== f.o)) bas(f, d); } else { let d = e.clientX - f.x; if (!f.cek && Math.abs(d) < 9) return; f.cek = true; if (Math.abs(d) > 56) { f.x = e.clientX - Math.sign(d) * 56; d = Math.sign(d) * 56; } f.in = clamp(d / 44, -1, 1) * f.ters; } uygula(); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) alan.addEventListener(n, e => { if (parmak.delete(e.pointerId)) uygula(); });
    return { tus: (kod, asagi) => { if (!TUS[kod]) return false; if (!asagi) tus.delete(kod); else if (!tus.has(kod)) { tus.set(kod, ++sira); if (TUS[kod][1] === 2) E.nitro(E.P[kim(TUS[kod][0])]); if (TUS[kod][1] === 3) esya(E.P[kim(TUS[kod][0])]); } uygula(); return true; }, tazele: () => { for (const d of dugme) { const ch = !!E.chill; if (d._ch !== ch && d.dataset.t > 1) { d._ch = ch; d._e = d._v = d._c = null; d.classList.toggle("chill", ch); d.querySelector("b").textContent = d.dataset.t === "3" ? ch ? "KORNA" : "AT" : ch ? "TEMPO" : "NİTRO"; if (ch) { d.classList.remove("yok", "hazir", "yaniyor"); d.style.setProperty("--d", "0%"); d.setAttribute("aria-label", d.dataset.t === "3" ? "Korna çal" : "Tempoyu değiştir"); } else d.setAttribute("aria-label", d.dataset.t === "3" ? "Eşyayı kullan" : "Nitro"); } if (ch) continue; if (d.dataset.t === "3") { const e = E.P[kim(+d.dataset.o)]?.esya || ""; if (d._e !== e) { d._e = e; d.classList.toggle("yok", !e); if (e) { d.querySelector("img").src = V_SPR[ATMA.resim(e)][2]; d.setAttribute("aria-label", ATMA.BUL[e].ad.toLocaleLowerCase("tr") + " kullan"); } } } else if (d.dataset.t === "2") { const p = E.P[kim(+d.dataset.o)]; if (!p) continue; const v = Math.round(p.nit * 33.4), c = (p.yak > 0 ? 2 : p.nit >= 1 ? 1 : 0); if (d._v !== v) { d._v = v; d.style.setProperty("--d", v + "%"); } if (d._c !== c) { d._c = c; d.classList.toggle("hazir", c === 1); d.classList.toggle("yaniyor", c === 2); } } } }, birak: () => { parmak.clear(); tus.clear(); uygula(); } };
  };
  // pist rekoru bu telefonda saklanır
  const rekor = (pist, sn) => { let R = {}; try { R = JSON.parse(localStorage.getItem("viraj-rekor3") || "{}"); } catch {} const e = R[pist], yeni = sn && (!e || sn < e); if (yeni) { R[pist] = sn; try { localStorage.setItem("viraj-rekor3", JSON.stringify(R)); } catch {} } return { eski: e, yeni }; };
  return { ISIM, RENKH, TRAFIK, rekor, secim, gorunum, kamera, deste, kumanda, js, img, yukle, araba, OZ, Screen, Player, RENK, GOVDE };
})();
