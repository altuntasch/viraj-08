// Oyunun çekirdeği: yükleme, sürüş, çarpışma, yarış, gösterge. Sayfa (main.js) ve mobil (mobil.js) bunu kullanır.
"use strict";
const OYUN = (() => {
  const YEL = hex(0xffd23c), WHT = hex(0xfff6e6), BLACK = hex(0x0b0a10), RED = hex(0xd8202c), TUR2 = hex(0x5fd8cc);
  const RENK = ["kirmizi", "turkuaz", "sari", "lacivert", "beyaz", "turuncu", "gumus", "yesil"];
  const HUY = { atmaca: [64, 15, 1.05], boga: [61.5, 18, 1], horon: [59.5, 17, .75], lodos: [62.5, 16, .92] }; // son sürat, hızlanma, savrulma
  const GOVDE = { atmaca: [.95, 2.15, 1], boga: [.95, 2.15, 1.3], horon: [.86, 2.1, .9], lodos: [.95, 2.15, 1.1], taksi: [.9, 2.2, 1.1], dolmus: [1.12, 3, 2.4], kamyon: [1.2, 3.3, 4] }; // yarı en, yarı boy, ağırlık
  const secim = { kolay: true, kalite: 1 };
  // ---- yükleme
  const js = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = no; document.head.append(s); });
  const tuval = document.createElement("canvas"), tg = tuval.getContext("2d", { willReadFrequently: true });
  const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const px = i => { tuval.width = i.naturalWidth; tuval.height = i.naturalHeight; tg.clearRect(0, 0, tuval.width, tuval.height); tg.drawImage(i, 0, 0); return new Uint32Array(tg.getImageData(0, 0, tuval.width, tuval.height).data.buffer); };
  const mk = (d, w, h) => { const s = new Spr(1, 1); s.w = w; s.h = h; s.d = d; return s; };
  const arabaCoz = async V => { for (const k in V) { const [ppm, base, u] = V[k], i = await img(u), w = i.naturalWidth, h = i.naturalHeight / 13, d = px(i); CARSPR[k] = { ppm, base, f: [...Array(13)].map((_, n) => mk(d.subarray(n * w * h, (n + 1) * w * h), w, h)) }; } };
  const yukle = async ilerle => {
    let n = 0; for (const [f, coz] of [
      ["spr.js", async () => { for (const k in V_SPR) { const [wm, hm, u] = V_SPR[k], i = await img(u), s = mk(px(i), i.naturalWidth, i.naturalHeight); s.wm = wm; s.hm = hm; SPR[k] = s; } SPR._isik = new Spr(1, 1); SPR._isik.d[0] = 0xffb0e8ff; }],
      ["dokular.js", async () => { for (const k in V_TEX) { const [rep, flow, u] = V_TEX[k], i = await img(u); HAZIR[k] = { rep, flow, s: i.naturalWidth, d: px(i) }; } }],
      ["panolar.js", async () => {}], ["araba.js", () => arabaCoz(V_CAR)], ["araba2.js", () => arabaCoz(V_CAR2)]
    ]) { await js(f); ilerle(++n); await coz(); ilerle(++n); }
  };
  // son üç pist bellekte kalır
  const cache = new Map(), scene = async n => { if (cache.has(n)) { const s = cache.get(n); cache.delete(n); cache.set(n, s); return s; } const [a, b] = await Promise.all(V_PAN[n].map(img)), pan = { sky: mk(px(a), a.naturalWidth, a.naturalHeight), mt: mk(px(b), b.naturalWidth, b.naturalHeight) }; const s = new Scene(SCENES[n], pan); cache.set(n, s); if (cache.size > 3) cache.delete(cache.keys().next().value); return s; };
  // bariyer nerede: aracın yanı oraya değer, içine girmez
  const kenar = (S, z, s) => { const i = md(Math.floor(z / SL), S.T.N); let k = RW + 1.3; if (S.S.rail) for (const r of S.S.rail(i)) if (r.x * s > 0) k = Math.min(k, Math.abs(r.x)); if (S.S.tun && S.S.tun(i)) k = Math.min(k, 6.1); return k - .06; };

  class Player {
    constructor(car, x) { this.car = car; this.x0 = x; this.reset(0); }
    reset(z) { Object.assign(this, { z, x: this.x0, v: 54, vx: 0, steer: 0, yaw: 0, bg: 0, in: 0, brake: false, off: false, done: 0, yer: 0, darbe: 0, surt: 0, memo: { ben: true } }); }
  }
  class Screen {
    // duzen: tek | ust (üst-alt) | yan (sol-sağ) | karsi (üst yarı ters döner, telefon masada)
    constructor(cv, o) { Object.assign(this, { cv, duzen: "ust", a: 0, b: 100, cars: ["kirmizi"], time: 0, seen: false, mod: "gezi", tur: 2, ustte: false, dtS: 1 / 60 }, o); this.g = cv.getContext("2d"); this.kur(); }
    kur() { this.P = this.cars.map((c, i) => new Player(c, this.cars.length > 1 ? (i ? 2.3 : -2.3) : this.mod === "gezi" ? 0 : -2.3)); this.W = 0; }
    get yer2() { return this.cars.length > 1 ? this.duzen : "tek"; }
    async use(n) { this.sira = n; const s = await scene(n); if (this.sira !== n) return false; this.name = n; this.S = s; this.restart(); return true; }
    restart() {
      const S = this.S, t = S.S.traf; this.time = 0; this.son = 0; this.bit = (this.a + S.T.N * this.tur) * SL; this.P.forEach((p, i) => { p.reset((this.a - i * .3) * SL); p.bg = S.S.bg0; });
      const arac = o => ({ yaw: 0, vx: 0, darbe: 0, memo: {}, ...o });
      if (this.mod === "gezi") { this.cpu = t.map((c, i) => arac({ car: c, z: (this.a + 9 + i * 14) * SL, x: i & 1 ? 2.5 : -2.5, hiz: c === "kamyon" || c === "dolmus" ? 27 + i : 44 + i * 1.5 })); for (const o of this.cpu) o.v = o.hiz; return; }
      const rk = RENK.filter(c => !this.cars.includes(c)).slice(0, 5), kol = secim.kolay ? 48 : 52; for (const p of this.P) p.v = 0;
      this.cpu = [...rk.map((c, i) => arac({ car: c, z: (this.a + 3 + i * 2.2) * SL, x: i & 1 ? -2.4 : 2.4, v: 0, hiz: kol + i * 2.2, yan: i & 1 ? -1.2 : 1.2, rakip: true })), ...["taksi", "dolmus", "kamyon", "taksi"].map((c, i) => arac({ car: c, z: (this.a + 60 + i * 75) * SL, x: i & 1 ? 2.6 : -2.6, v: c === "taksi" ? 34 : 26, hiz: c === "taksi" ? 34 : 26 }))];
    }
    size() {
      const r = this.cv.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), en = this.yer2 === "yan" ? r.width / 2 : r.width, want = (en < 480 ? 330 : en < 950 ? 480 : 620) * secim.kalite, k = Math.max(1, Math.round(en * d / want)), W = Math.min(this.yer2 === "yan" ? 1200 : 760, Math.ceil(r.width * d / k)) & ~1, Hh = Math.min(780, Math.ceil(r.height * d / k)) & ~1;
      if (W !== this.W || Hh !== this.H) { this.W = W; this.H = Hh; this.cv.width = W; this.cv.height = Hh; this.V = this.yer2 === "tek" ? new Spr(W, Hh) : this.yer2 === "yan" ? new Spr(W / 2 - 1, Hh) : new Spr(W, Hh / 2 - 1); this.img = this.g.createImageData(W, Hh); this.out = new Uint32Array(this.img.data.buffer); }
    }
    step(ham) { // kare süresi yumuşatılır, fizik küçük adımlarla ilerler
      this.dtS += (clamp(ham, .004, .05) - this.dtS) * .12; const dt = this.dtS, n = Math.max(1, Math.ceil(dt * 120)); for (let i = 0; i < n; i++) this.adim(dt / n);
      if (this.mod === "gezi" && this.P[0].z > this.b * SL) { if (this.sonra) this.sonra(); else this.restart(); }
      if (this.mod === "yaris" && !this.son && this.P.every(p => p.done)) { this.son = this.time; this.bitince?.(); }
    }
    adim(dt) {
      const S = this.S, T = S.T, yaris = this.mod === "yaris", geri = yaris && this.time < 3.6, kolay = secim.kolay, cur = z => { const f = z / SL, i = Math.floor(f); return lerp(T.curve[md(i, T.N)], T.curve[md(i + 1, T.N)], f - i); }; this.time += dt; S.t += dt;
      const ark = (a, b) => { const d = md(b - a, T.len); return d > T.len / 2 ? d - T.len : d; }; // tur farkından bağımsız uzaklık
      const hepsi = [...this.P, ...this.cpu];
      for (const p of this.P) {
        const c = cur(p.z + 4), [vmax, hizl, savr] = HUY[CARS[p.car]], man = yaris && !p.done; let st, goal = vmax; p.darbe = Math.max(0, p.darbe - dt * 3); p.surt = Math.max(0, p.surt - dt * 4);
        if (geri) { p.v = 0; p.steer += (p.in - p.steer) * dt * 6; p.yaw = 0; continue; }
        if (man) { st = clamp(p.in, -1, 1); if (p.brake) goal = 16; else if (kolay) goal = vmax - 3; }
        else { const tx = clamp(c * 700, -1.8, 1.8) + p.x0 * .55; let best = 1e9, to = tx; for (const l of [tx, -2.9, 2.9]) { let w = Math.abs(l - p.x) * .003 + (l === tx ? 0 : .004); for (const o of hepsi) { const dz = ark(p.z, o.z); if (o !== p && dz > -5 && dz < 75 && Math.abs(o.x - l) < 2.4) w += 1 / (Math.abs(dz) + 2); } if (w < best) { best = w; to = l; } } st = clamp((to - p.x) * .5, -1, 1); goal = 58 - Math.min(18, Math.abs(c) * 3600); }
        const hz = Math.abs(st) > Math.abs(p.steer) || st * p.steer < 0 ? 6 : 11; p.steer += (st - p.steer) * Math.min(1, dt * hz);
        p.v += clamp(goal - p.v, -(p.brake ? 42 : 20) * dt, hizl * dt); const tut = 2.6 + p.v * (kolay ? .085 : .1); p.vx *= Math.exp(-6 * dt);
        p.x += (p.steer * tut * Math.min(1, p.v / 14) + p.vx) * dt; if (man) p.x -= c * p.v * p.v * savr * (kolay ? .13 : .3) * dt;
        p.off = Math.abs(p.x) > RW - .5; if (p.off && p.v > 30) p.v -= (kolay ? 14 : 30) * dt;
        p.z += p.v * dt; p.bg += c * p.v * dt * 660; const yw = p.steer * .2 + clamp(c * 30, -.16, .16); p.yaw += (yw - p.yaw) * Math.min(1, dt * 12);
        if (yaris && !p.done && p.z >= this.bit) { p.done = this.time - 3.6; p.yer = this.yer(p); }
      }
      const on = Math.max(...this.P.map(p => p.z)), ar = Math.min(...this.P.map(p => p.z));
      for (const o of this.cpu) {
        const c = cur(o.z); o.yaw = clamp(c * 30, -.16, .16); o.darbe = Math.max(0, o.darbe - dt * 3); if (geri) continue; let to = o.sx ?? (o.sx = o.x), goal = o.hiz;
        if (o.rakip) { goal -= Math.min(12, Math.abs(c) * 2300); to = clamp(c * 600, -1.6, 1.6) + o.yan; }
        for (const q of hepsi) { if (q === o) continue; const dz = ark(o.z, q.z), gen = GOVDE[CARS[q.car]][0] + GOVDE[CARS[o.car]][0], ya = Math.abs(q.x - o.x) < gen + .1; if (o.rakip && dz > 0 && dz < 36 && Math.abs(q.x - to) < gen + .3) to = q.x > 0 ? q.x - gen - .6 : q.x + gen + .6; if (dz > 0 && ya && dz < 9 && q.v < goal) goal = Math.min(goal, q.v - .5); if (Math.abs(dz) < 6 && !ya && Math.abs(q.x - to) < gen + .1) to = o.x; } // yandakinin üstüne kırmaz
        o.v += clamp(goal - o.v, -30 * dt, 13 * dt); o.vx *= Math.exp(-6 * dt); o.x += clamp(clamp(to, -3.7, 3.7) - o.x, -3 * dt, 3 * dt) + o.vx * dt; o.z += o.v * dt;
        if (o.rakip) { if (!o.done && o.z >= this.bit) o.done = this.time - 3.6; } else { if (o.z < ar - 60) o.z += 620 + (on - ar); if (o.z > on + 700) o.z -= 640; }
      }
      if (geri) return;
      // çarpışma: gövdeler asla iç içe kalmaz, hız ağırlığa göre paylaşılır
      for (let tekrar = 0; tekrar < 2; tekrar++) {
        for (let i = 0; i < hepsi.length; i++) for (let j = i + 1; j < hepsi.length; j++) {
          const a = hepsi[i], b = hepsi[j], dz = ark(a.z, b.z); if (Math.abs(dz) > 7) continue; const A = GOVDE[CARS[a.car]], B = GOVDE[CARS[b.car]], dx = b.x - a.x, ox = A[0] + B[0] + .06 - Math.abs(dx), oz = A[1] + B[1] + .1 - Math.abs(dz); if (ox <= 0 || oz <= 0) continue;
          const wa = B[2] / (A[2] + B[2]), wb = 1 - wa;
          if (ox < oz * .8 && ox < .9) { const s = Math.sign(dx) || 1, hz = Math.abs(a.steer || 0) + Math.abs(b.steer || 0); a.x -= s * ox * wa; b.x += s * ox * wb; if (b.sx != null && !b.rakip) b.sx = b.x; if (a.sx != null && !a.rakip) a.sx = a.x; const it = 1.2 + hz * 1.6; a.vx = Math.min(a.vx * s, 0) * s - s * it * wa; b.vx = Math.max(b.vx * s, 0) * s + s * it * wb; if (a.darbe < .2) this.ses?.("surt", .5, a, b); a.surt = b.surt = 1; }
          else { const [ar2, on2, wA, wO] = dz > 0 ? [a, b, wa, wb] : [b, a, wb, wa], fark = ar2.v - on2.v; ar2.z -= oz * wA; on2.z += oz * wO; if (fark > 0) { ar2.v -= fark * wA * 1.25; on2.v += fark * wO * 1.25; const g = Math.min(1, fark / 24); if (g > .06) { this.ses?.("carp", g, a, b); ar2.darbe = Math.max(ar2.darbe, g); } } }
        }
        for (const p of hepsi) for (const s of [-1, 1]) { const k = kenar(S, p.z + 2, s) - GOVDE[CARS[p.car]][0]; if (p.x * s > k) { p.x = s * k; if (p instanceof Player && p.v > 20) { if (!p.surt) this.ses?.("surt", .8, p); p.surt = 1; p.v -= (kolay ? 9 : 20) * dt; } p.vx = Math.min(p.vx * s, 0) * s; } }
      }
    }
    yer(p) { return 1 + [...this.cpu.filter(o => o.rakip), ...this.P].filter(o => o !== p && (p.done ? o.done && o.done < p.done : o.z > p.z)).length; }
    draw() {
      if (!this.S) return; const { V, W, H: Hh, S, out } = this, vw = V.w, vh = V.h, yer = this.yer2; if (yer !== "tek") out.fill(BLACK);
      this.P.forEach((p, k) => {
        const mv = o => ({ car: o.car, x: o.x, z: o.z + 7.2, yaw: o.yaw, brake: o.brake, memo: o === p ? p.memo : (o["m" + k] || (o["m" + k] = {})) }), movers = [...this.cpu, ...this.P.filter(q => q !== p)].map(mv); movers.push(mv(p));
        const sars = (p.off && p.v > 8 ? Math.sin(this.time * 23) * .02 : 0) + p.darbe * Math.sin(this.time * 40) * .05;
        S.render(V, { x: p.x * .82, z: p.z, h: 2.3 + sars, bg: p.bg, hz: yer === "ust" || yer === "karsi" ? .44 : this.mod === "gezi" ? .5 : vh > vw * 1.3 ? .52 : .47 }, movers); this.fx(V, p); bloom(V, S.S.th, S.S.bl); quantize(V.d, vw, vh, V.d);
        if (this.mod !== "gezi") this.hud(V, p, k);
        if (yer === "yan") for (let y = 0; y < vh; y++) out.set(V.d.subarray(y * vw, y * vw + vw), y * W + k * (vw + 2)); else { const o = yer === "tek" ? 0 : k * (vh + 2) * W; out.set(V.d, o); if (yer === "karsi" && !k) out.subarray(0, vw * vh).reverse(); }
      });
      if (this.mod === "gezi" && this.logo) { const O = { w: W, h: Hh, d: out, set: V.set, rect: V.rect, get: V.get, blit: V.blit }, gen = W > 460, L = this.logo[gen && !this.gezdi ? 2 : 1]; O.blit(L, gen && this.gezdi ? 14 : Math.round((W - L.w) / 2), Math.round(Hh * .05), L.w, L.h); }
      if (this.mod === "gezi") { const k = 1 - this.time / .5; if (k > 0 && this.time) for (let y = 0; y < Hh; y++) if ((y % 16) / 16 < k) out.fill(BLACK, y * W, y * W + W); }
      this.g.putImageData(this.img, 0, 0);
    }
    fx(V, p) {
      const t = this.S.t, F = this.S.F, s = F / 7.2, cx = V.w / 2 + p.x * .18 * s, cy = this.S.hy + 2.3 * F / 5.2;
      if (this.S.S.rain) {
        if (p.v > 8) for (let i = 0; i < 26; i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.9 + a * .5) * s, cy - b * .7 * s, 3 + a * 8, 44, 54, 54); }
        const n = V.w * V.h / 900 | 0; for (let i = 0; i < n; i++) { const x = hash(i, 1) * V.w, y = (hash(i, 2) + t * (2.2 + hash(i, 3))) % 1 * V.h, l = 9 + hash(i, 4) * 12; for (let j = 0; j < l; j++) { const X = x - j * .22 | 0, Y = y + j | 0; if (X >= 0 && Y < V.h) { const q = Y * V.w + X; V.d[q] = mix(V.d[q], WHT, .28); } } }
      } else if (p.off && p.v > 8 || this.S.S === SCENES.kapadokya) for (let i = 0; i < (p.off ? 20 : 7); i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.9 + a * .5) * s, cy - b * .5 * s, 4 + a * 10, 30, 21, 14); }
      if (p.surt > .2) { const yn = p.x > 0 ? 1 : -1; for (let i = 0; i < 9; i++) { const a = hash(i, t * 40 | 0), b = hash(t * 40 | 0, i); V.glow(cx + yn * (1.35 + a * .3) * s, cy - (.1 + b * .8) * s, 2 + a * 4, 220, 150, 50); } }
    }
    hud(O, p, k) {
      const W = O.w, h = O.h, q = W > 460 ? 2 : 1, m = 8 * q, t = this.time - 3.6, son = p.done || Math.max(0, t), tm = v => (v / 60 | 0) + ":" + (v % 60).toFixed(1).padStart(4, "0"), sp = String(Math.round(p.v * 3.9)), tur = clamp(1 + Math.floor((p.z - this.a * SL) / this.S.T.len), 1, this.tur), n = this.P.length + this.cpu.filter(o => o.rakip).length;
      const orta = (s, Y, c, b) => { while (b > 1 && tw(s, b) > W - 8) b--; const x = Math.round((W - tw(s, b)) / 2), e = Math.max(1, b >> 1); for (const [i, j] of [[-e, -e], [0, -e], [e, -e], [-e, 0], [e, 0], [-e, e], [0, e], [e, e], [b, b]]) text(O, s, x + i, Y + j, BLACK, b, 0); text(O, s, x, Y, c, b, 0); };
      text(O, "SIRA " + (p.yer || this.yer(p)) + "/" + n, m, m, YEL, q); text(O, "TUR " + tur + "/" + this.tur, m, m + 12 * q, WHT, q); const a = "SÜRE " + tm(son); text(O, a, W - tw(a, q) - m, m, WHT, q);
      const ust = this.ustte, sy = ust ? m + 12 * q : h - m - 14 * q, sq = ust ? q : q * 2, kw = tw("KM/SA", q), sx = ust ? W - m - kw - 4 * q - tw(sp, sq) : m; text(O, sp, sx, sy, YEL, sq); text(O, "KM/SA", sx + tw(sp, sq) + 4 * q, ust ? sy : h - m - 7 * q, WHT, q);
      const bw = 60 * q, bx = ust ? m : W - m - bw, by = ust ? m + 26 * q : h - m - 5 * q; O.rect(bx, by, bw, 4 * q, BLACK); const T0 = this.bit - this.a * SL; for (const o of [...this.cpu.filter(o => o.rakip), ...this.P.filter(o => o !== p), p]) { const u = clamp((o.z - this.a * SL) / T0, 0, 1); O.rect(bx + u * 57 * q, by - (o === p ? 2 * q : 0), 3 * q, (o === p ? 8 : 4) * q, o === p ? YEL : this.P.includes(o) ? TUR2 : WHT); }
      if (this.mod === "bekle") { if (!k) orta(this.bekleYazi || "BAŞLAMAK İÇİN TIKLA", h * .3 | 0, YEL, q * 2); return; } const g = this.time; if (g < 3.6) orta(g < .6 ? "HAZIR" : String(Math.ceil(3.6 - g)), h * .24 | 0, WHT, q * (g < .6 ? 3 : 5)); else if (g < 4.5) orta("BAŞLA!", h * .24 | 0, YEL, q * 4);
      if (p.done) { const s2 = this.P.length > 1 && this.son ? (p.done === Math.min(...this.P.map(o => o.done)) ? "KAZANDIN!" : "KAYBETTİN") : p.yer + ". OLDUN"; orta(s2, h * .22 | 0, YEL, q * 3); orta(tm(p.done), (h * .22 | 0) + 30 * q, WHT, q * 2); }
    }
  }
  // ---- kumanda: tuş, parmakla çekme, ekranın yarısına basma ve klavye aynı anda çalışır
  const TUS = { KeyA: [0, -1], KeyD: [0, 1], KeyS: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0] };
  const deste = d => { d.innerHTML = [[-1, "Sola", "M16 3 5 12l11 9z"], [0, "Fren"], [1, "Sağa", "M8 3l11 9-11 9z"]].map(([t, ad, yol]) => `<div class="t${t ? "" : " fren"}" data-t="${t}" data-o="${d.dataset.o}" role="button" aria-label="${ad}">${yol ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${yol}"/></svg>` : "FREN"}</div>`).join(""); };
  const kumanda = (alan, cv, E, acik, oldu) => {
    const parmak = new Map(), tus = new Map(), dugme = [...alan.querySelectorAll(".t")]; let sira = 0;
    const kim = o => E.P.length > 1 ? o : 0;
    const uygula = () => {
      const S = E.P.map(() => ({ in: 0, brake: false, n: -1 })), koy = (o, t, n, yon) => { const s = S[o]; if (!s) return; if (t === 0) s.brake = true; else if (n > s.n) { s.in = yon; s.n = n; } };
      for (const f of parmak.values()) f.t == null ? koy(f.o, 1, f.n, f.in) : koy(f.o, f.t, f.n, f.t); for (const [k, n] of tus) { const [o, t] = TUS[k]; koy(kim(o), t, n, t); }
      E.P.forEach((p, i) => { p.in = S[i].in; p.brake = S[i].brake; }); for (const d of dugme) { const s = S[kim(+d.dataset.o)], t = +d.dataset.t; d.classList.toggle("bas", !!s && (t ? s.in * t > .25 : s.brake)); }
      if (S.some(s => s.in)) oldu?.();
    };
    const altta = e => document.elementFromPoint(e.clientX, e.clientY)?.closest(".t"), bas = (f, d) => { f.t = +d.dataset.t; f.o = kim(+d.dataset.o); f.n = ++sira; };
    alan.addEventListener("pointerdown", e => {
      if (!acik() || e.target.closest("button, a")) return; e.preventDefault(); const f = { t: null, in: 0, n: ++sira }, d = altta(e); parmak.set(e.pointerId, f); try { alan.setPointerCapture(e.pointerId); } catch {}
      if (d) bas(f, d); else { const r = cv.getBoundingClientRect(), y = E.yer2, x = e.clientX - r.left, ilk = y === "yan" ? x < r.width / 2 : e.clientY < r.top + r.height / 2, en = y === "yan" ? r.width / 2 : r.width, u = (y === "yan" && !ilk ? x - en : x) / en - .5; f.o = y === "tek" || ilk ? 0 : 1; f.ters = y === "karsi" && ilk ? -1 : 1; f.x = e.clientX; f.in = Math.abs(u) < .1 ? 0 : Math.sign(u) * f.ters; } // basılı tutulan yarıya döner, çekince çekilen yöne
      uygula();
    });
    alan.addEventListener("pointermove", e => { const f = parmak.get(e.pointerId); if (!f) return; if (f.t != null) { const d = altta(e); if (d && (+d.dataset.t !== f.t || kim(+d.dataset.o) !== f.o)) bas(f, d); } else { let d = e.clientX - f.x; if (!f.cek && Math.abs(d) < 9) return; f.cek = true; if (Math.abs(d) > 56) { f.x = e.clientX - Math.sign(d) * 56; d = Math.sign(d) * 56; } f.in = clamp(d / 44, -1, 1) * f.ters; } uygula(); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) alan.addEventListener(n, e => { if (parmak.delete(e.pointerId)) uygula(); });
    return { tus: (kod, asagi) => { if (!TUS[kod]) return false; if (!asagi) tus.delete(kod); else if (!tus.has(kod)) tus.set(kod, ++sira); uygula(); return true; }, birak: () => { parmak.clear(); tus.clear(); uygula(); } };
  };
  return { secim, deste, kumanda, js, img, yukle, Screen, Player, RENK, GOVDE };
})();
