// Sayfa: tur ekranı, yarış, garaj
"use strict";
(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const YEL = hex(0xffd23c), WHT = hex(0xfff6e6), BLACK = hex(0x0b0a10), RED = hex(0xd8202c), CK = ["kirmizi", "turkuaz", "sari", "lacivert", "beyaz", "turuncu", "gumus", "yesil"];
  // son sürat, hızlanma, virajda savrulma
  const HUY = { atmaca: [64, 15, .56], boga: [61.5, 18, .54], horon: [59.5, 17, .42], lodos: [62.5, 16, .5] };

  // ---- yükleme: her paket ayrı betik, resimler tuvalde çözülür
  const bar = $("#yuk"), adim = (k => () => { bar.value = ++k; })(0);
  const js = f => new Promise((ok, no) => { const s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = no; document.head.append(s); });
  const tuval = document.createElement("canvas"), tg = tuval.getContext("2d", { willReadFrequently: true });
  const img = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
  const px = i => { tuval.width = i.naturalWidth; tuval.height = i.naturalHeight; tg.clearRect(0, 0, tuval.width, tuval.height); tg.drawImage(i, 0, 0); return new Uint32Array(tg.getImageData(0, 0, tuval.width, tuval.height).data.buffer); };
  const mk = (d, w, h) => { const s = new Spr(1, 1); s.w = w; s.h = h; s.d = d; return s; };
  const arabaCoz = async V => { for (const k in V) { const [ppm, base, u] = V[k], i = await img(u), w = i.naturalWidth, h = i.naturalHeight / 13, d = px(i); CARSPR[k] = { ppm, base, f: [...Array(13)].map((_, n) => mk(d.subarray(n * w * h, (n + 1) * w * h), w, h)) }; } };

  // ---- pistler: sahne istenince hazırlanır, son üçü bellekte kalır
  const cache = new Map(), scene = async n => { if (cache.has(n)) { const s = cache.get(n); cache.delete(n); cache.set(n, s); return s; } const [a, b] = await Promise.all(V_PAN[n].map(img)), pan = { sky: mk(px(a), a.naturalWidth, a.naturalHeight), mt: mk(px(b), b.naturalWidth, b.naturalHeight) }; const s = new Scene(SCENES[n], pan); cache.set(n, s); if (cache.size > 3) cache.delete(cache.keys().next().value); return s; };

  class Player {
    constructor(car, x) { this.car = car; this.x0 = x; this.reset(0); }
    reset(z) { this.z = z; this.x = this.x0; this.v = 54; this.steer = 0; this.yaw = 0; this.bg = 0; this.in = 0; this.brake = false; this.last = -99; this.off = false; this.done = 0; }
  }
  let kalite = 1; // yavaş cihazda çözünürlük düşer
  class Screen {
    constructor(cv, o) { Object.assign(this, { cv, split: false, a: 0, b: 100, cars: ["kirmizi"], time: 0, seen: false, mod: "gezi" }, o); this.g = cv.getContext("2d"); this.kur(); }
    kur() { this.P = this.cars.map((c, i) => new Player(c, this.cars.length > 1 ? (i ? 2.3 : -2.3) : this.mod === "gezi" ? 0 : -2.3)); this.split = this.cars.length > 1; this.W = 0; }
    async use(n) { this.sira = n; const s = await scene(n); if (this.sira !== n) return false; this.name = n; this.S = s; this.restart(); return true; }
    restart() {
      const S = this.S, t = S.S.traf; this.time = 0; this.P.forEach((p, i) => { p.reset((this.a - i * .3) * SL); p.bg = S.S.bg0; });
      if (this.mod === "gezi") { this.cpu = t.map((c, i) => ({ car: c, z: (this.a + 9 + i * 14) * SL, x: i & 1 ? 2.5 : -2.5, v: c === "kamyon" || c === "dolmus" ? 27 + i : 44 + i * 1.5, yaw: 0 })); return; }
      // yarış: beş rakip + yoldan geçen trafik
      const rk = CK.filter(c => !this.cars.includes(c)).slice(0, 5); for (const p of this.P) p.v = 0;
      this.cpu = [...rk.map((c, i) => ({ car: c, z: (this.a + 3 + i * 2.2) * SL, x: i & 1 ? -2.4 : 2.4, v: 0, hiz: 52 + i * 2.2, rakip: true, yaw: 0 })), ...["taksi", "dolmus", "kamyon", "taksi"].map((c, i) => ({ car: c, z: (this.a + 60 + i * 75) * SL, x: i & 1 ? 2.6 : -2.6, v: c === "taksi" ? 34 : 26, yaw: 0 }))];
    }
    size() {
      const r = this.cv.getBoundingClientRect(), d = devicePixelRatio || 1, want = (r.width < 560 ? 330 : 620) * kalite, k = Math.max(1, Math.round(r.width * d / want)), W = Math.min(760, Math.ceil(r.width * d / k)), Hh = Math.min(620, Math.ceil(r.height * d / k)) & ~1;
      if (W !== this.W || Hh !== this.H) { this.W = W; this.H = Hh; this.cv.width = W; this.cv.height = Hh; this.V = new Spr(W, this.split ? Hh / 2 - 1 : Hh); this.img = this.g.createImageData(W, Hh); this.out = new Uint32Array(this.img.data.buffer); }
    }
    step(dt) {
      const S = this.S, T = S.T, yaris = this.mod !== "gezi", geri = yaris && this.time < 3.6; this.time += dt; S.t += dt;
      for (const p of this.P) {
        const i = Math.floor(p.z / SL), c = T.curve[((i + 1) % T.N + T.N) % T.N], [vmax, hizl, savr] = HUY[CARS[p.car]], man = yaris ? !p.done : false; let st, goal = vmax;
        if (geri) { p.v = 0; p.steer = 0; continue; }
        if (man) { st = p.in; if (p.brake) goal = 14; }
        else { const tx = clamp(c * 700, -1.8, 1.8) + p.x0 * .55; let best = 1e9, to = tx; for (const l of [tx, -2.9, 2.9]) { let w = Math.abs(l - p.x) * .002 + (l === tx ? 0 : .004); for (const o of [...this.cpu, ...this.P]) { const dz = o.z - p.z; if (o !== p && dz > 0 && dz < 75 && Math.abs(o.x - l) < 2.5) w += 1 / (dz + 2); } if (w < best) { best = w; to = l; } } st = clamp((to - p.x) * .8, -1, 1); goal = 58 - Math.min(18, Math.abs(c) * 3600); }
        p.steer += (st - p.steer) * Math.min(1, dt * 7); p.v += clamp(goal - p.v, -34 * dt, hizl * dt); p.x += p.steer * (4 + p.v * .11) * dt; if (man) p.x -= c * p.v * p.v * savr * dt;
        p.off = Math.abs(p.x) > RW - .7; if (p.off && p.v > 24) p.v -= 40 * dt; p.x = clamp(p.x, -RW - .35, RW + .35);
        for (const o of [...this.cpu, ...this.P]) if (o !== p) { const dz = o.z - p.z; if (dz > 0 && dz < 5.4 && Math.abs(o.x - p.x) < 1.9) { p.v = Math.min(p.v, o.v * .82); p.z = Math.min(p.z, o.z - 5.2); } else if (Math.abs(dz) <= 5.2 && Math.abs(o.x - p.x) < 1.9 && this.time > 1) p.x += Math.sign(p.x - o.x || 1) * 3 * dt; }
        p.z += p.v * dt; p.bg += c * p.v * dt * 660; p.yaw = p.steer * .2 + clamp(c * 30, -.16, .16);
        if (yaris && !p.done && p.z >= this.bit) { p.done = this.time - 3.6; p.yer = this.yer(p); }
      }
      const on = Math.max(...this.P.map(p => p.z)), ar = Math.min(...this.P.map(p => p.z));
      for (const o of this.cpu) {
        const i = Math.floor(o.z / SL), c = T.curve[(i % T.N + T.N) % T.N]; o.yaw = clamp(c * 30, -.16, .16); if (geri) continue;
        if (o.rakip) { // rakip virajda yavaşlar, önündekini geçer
          o.v += clamp(o.hiz - Math.min(12, Math.abs(c) * 2300) - o.v, -30 * dt, 13 * dt); let to = clamp(c * 600, -1.6, 1.6) + (o.hiz % 2 > 1 ? 1.2 : -1.2); for (const q of [...this.cpu, ...this.P]) { const dz = q.z - o.z; if (q !== o && dz > 0 && dz < 34 && Math.abs(q.x - to) < 2.2) to = q.x > 0 ? q.x - 4 : q.x + 4; if (q !== o && dz > 0 && dz < 5.4 && Math.abs(q.x - o.x) < 1.8) o.v = Math.min(o.v, q.v * .9); } o.x += clamp(clamp(to, -3.4, 3.4) - o.x, -3.2 * dt, 3.2 * dt); o.z += o.v * dt;
          if (!o.done && o.z >= this.bit) o.done = this.time - 3.6;
        } else { o.z += o.v * dt; if (o.z < ar - 60) o.z += 620 + (on - ar); if (o.z > on + 700) o.z -= 640; }
      }
      if (!yaris && this.P[0].z > this.b * SL) { if (this.sonra) this.sonra(); else this.restart(); }
      if (yaris && !this.son && this.P.every(p => p.done)) { this.son = this.time; this.bitince?.(); }
    }
    yer(p) { return 1 + [...this.cpu.filter(o => o.rakip), ...this.P].filter(o => o !== p && (p.done ? o.done && o.done < p.done : o.z > p.z)).length; }
    draw() {
      if (!this.S) return; const { V, W, H: Hh, S } = this, vh = V.h; if (this.split) this.out.fill(BLACK);
      this.P.forEach((p, k) => {
        const movers = [...this.cpu, ...this.P.filter(q => q !== p)].map(o => ({ car: o.car, x: o.x, z: o.z + 7.2, yaw: o.yaw, brake: o.brake })), bob = Math.sin(p.z * .9) * .01 + (p.off ? Math.sin(p.z * 3) * .06 : 0);
        movers.push({ car: p.car, x: p.x, z: p.z + 7.2, yaw: p.yaw, brake: p.brake }); S.render(V, { x: p.x * .82, z: p.z, h: 2.3 + bob, bg: p.bg, hz: this.split ? .44 : this.mod === "gezi" ? .5 : .47 }, movers); this.fx(V, p); bloom(V, S.S.th, S.S.bl);
        quantize(V.d, W, vh, k ? this.out.subarray(k * (vh + 2) * W) : this.out);
      });
      const O = { w: W, h: Hh, d: this.out, set: Spr.prototype.set, rect: Spr.prototype.rect, get: Spr.prototype.get, blit: Spr.prototype.blit };
      if (this.mod !== "gezi") this.P.forEach((p, k) => this.hud(O, p, k, k * (vh + 2), vh));
      else { const gen = W > 460, L = this.logo[gen && !this.gezdi ? 2 : 1]; O.blit(L, gen && this.gezdi ? 14 : Math.round((W - L.w) / 2), Math.round(Hh * .05), L.w, L.h); } // ilk duraktan sonra logo köşeye çekilir
      if (this.mod === "gezi" && moving) { const k = 1 - this.time / .5; if (k > 0) for (let y = 0; y < Hh; y++) if ((y % 16) / 16 < k) this.out.fill(BLACK, y * W, y * W + W); }
      this.g.putImageData(this.img, 0, 0);
    }
    fx(V, p) {
      const t = this.S.t, F = this.S.F, s = F / 7.2, cx = V.w / 2 + p.x * .18 * s, cy = this.S.hy + 2.3 * F / 5.2;
      if (this.S.S.rain) {
        if (p.v > 8) for (let i = 0; i < 26; i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.9 + a * .5) * s, cy - b * .7 * s, 3 + a * 8, 44, 54, 54); }
        const n = V.w * V.h / 900 | 0; for (let i = 0; i < n; i++) { const x = hash(i, 1) * V.w, y = (hash(i, 2) + t * (2.2 + hash(i, 3))) % 1 * V.h, l = 9 + hash(i, 4) * 12; for (let j = 0; j < l; j++) { const X = x - j * .22 | 0, Y = y + j | 0; if (X >= 0 && Y < V.h) { const q = Y * V.w + X; V.d[q] = mix(V.d[q], WHT, .28); } } }
      } else if (p.off && p.v > 8 || this.S.S === SCENES.kapadokya) for (let i = 0; i < (p.off ? 20 : 7); i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.9 + a * .5) * s, cy - b * .5 * s, 4 + a * 10, 30, 21, 14); }
    }
    hud(O, p, k, y, h) {
      const W = this.W, q = W > 460 ? 2 : 1, m = 8 * q, t = this.time - 3.6, son = p.done || Math.max(0, t), tm = v => (v / 60 | 0) + ":" + (v % 60).toFixed(1).padStart(4, "0"), sp = String(Math.round(p.v * 3.9)), tur = clamp(1 + Math.floor((p.z - this.a * SL) / this.S.T.len), 1, this.tur), n = this.P.length + this.cpu.filter(o => o.rakip).length;
      const orta = (s, Y, c, b) => { const x = Math.round((W - tw(s, b)) / 2), e = Math.max(1, b >> 1); for (const [i, j] of [[-e, -e], [0, -e], [e, -e], [-e, 0], [e, 0], [-e, e], [0, e], [e, e], [b, b]]) text(O, s, x + i, Y + j, BLACK, b, 0); text(O, s, x, Y, c, b, 0); };
      text(O, "SIRA " + (p.yer || this.yer(p)) + "/" + n, m, y + m, YEL, q); text(O, "TUR " + tur + "/" + this.tur, m, y + m + 12 * q, WHT, q); const a = "SÜRE " + tm(son); text(O, a, W - tw(a, q) - m, y + m, WHT, q);
      text(O, sp, m, y + h - m - 14 * q, YEL, q * 2); text(O, "KM/SA", m + tw(sp, q * 2) + 4 * q, y + h - m - 7 * q, WHT, q);
      const L = W - 2 * m - 70 * q, bx = W - m - 60 * q, by = y + h - m - 5 * q; O.rect(bx, by, 60 * q, 4 * q, BLACK); const T0 = this.bit - this.a * SL; for (const o of [...this.cpu.filter(o => o.rakip), ...this.P.filter(o => o !== p), p]) { const u = clamp((o.z - this.a * SL) / T0, 0, 1); O.rect(bx + u * 57 * q, by - (o === p ? 2 * q : 0), 3 * q, (o === p ? 8 : 4) * q, o === p ? YEL : this.P.includes(o) ? hex(0x5fd8cc) : WHT); }
      if (this.mod === "bekle") { if (!k) orta("BAŞLAMAK İÇİN TIKLA", y + h * .3, YEL, q * 2); return; } const g = this.time; if (g < 3.6) orta(g < .6 ? "HAZIR" : String(Math.ceil(3.6 - g)), y + h * .24, WHT, q * (g < .6 ? 3 : 5)); else if (g < 4.5) orta("BAŞLA!", y + h * .24, YEL, q * 4);
      if (p.done) { const s2 = this.P.length > 1 && this.son ? (p.done === Math.min(...this.P.map(o => o.done)) ? "KAZANDIN!" : "KAYBETTİN") : p.yer + ". OLDUN"; orta(s2, y + h * .22, YEL, q * 3); orta(tm(p.done), y + h * .22 + 30 * q, WHT, q * 2); }
    }
  }

  // ---- paketler
  for (const [f, coz] of [
    ["spr.js", async () => { for (const k in V_SPR) { const [wm, hm, u] = V_SPR[k], i = await img(u), s = mk(px(i), i.naturalWidth, i.naturalHeight); s.wm = wm; s.hm = hm; SPR[k] = s; } SPR._isik = new Spr(1, 1); SPR._isik.d[0] = 0xffb0e8ff; }],
    ["dokular.js", async () => { for (const k in V_TEX) { const [rep, flow, u] = V_TEX[k], i = await img(u); HAZIR[k] = { rep, flow, s: i.naturalWidth, d: px(i) }; } }],
    ["panolar.js", async () => {}], ["araba.js", () => arabaCoz(V_CAR)], ["araba2.js", () => arabaCoz(V_CAR2)]
  ]) { await js(f); adim(); await coz(); adim(); }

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
  const ayar = async mod => { two.mod = mod; two.son = 0; two.cars = $("#kisi").value === "2" ? [$("#a1").value, $("#a2").value] : [$("#a1").value]; $("#a2").closest("label").hidden = two.cars.length < 2; $("#tus2").hidden = two.cars.length < 2; $("#tus1").hidden = two.cars.length > 1; $("#tusa").hidden = two.cars.length < 2; two.kur(); if (!await two.use($("#pist").value)) return; two.bit = (two.a + two.S.T.N * two.tur) * SL; two.size(); two.draw(); };
  basla.disabled = false; basla.onclick = async () => { basla.disabled = true; moving = true; lab(); await ayar("yaris"); basla.disabled = false; basla.textContent = "Yeniden başlat"; tc.focus({ preventScroll: true }); const r = tc.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) tc.scrollIntoView({ block: "center", behavior: "smooth" }); durum.textContent = ""; };
  two.bitince = () => { const s = two.P.map((p, i) => `${i + 1}. oyuncu ${p.yer}. sırada, ${p.done.toFixed(1)} saniye`); durum.textContent = "Yarış bitti. " + s.join(". ") + "."; };
  for (const s of ["#pist", "#kisi", "#a1", "#a2"]) $(s).onchange = () => { basla.textContent = "Yarışı başlat"; durum.textContent = ""; ayar("bekle"); };
  $$("[data-yaris]").forEach(b => b.onclick = () => { $("#pist").value = b.dataset.yaris; ayar("bekle"); $("#yaris").scrollIntoView({ behavior: moving ? "smooth" : "auto" }); });
  const keyP = { KeyA: [0, -1], KeyD: [0, 1], KeyS: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0], KeyW: [0, 2], ArrowUp: [1, 2] }, down = new Set();
  const apply = () => two.P.forEach((p, k) => { const ks = [...down].filter(c => two.P.length < 2 || keyP[c][0] === k); p.in = clamp(ks.reduce((a, c) => a + (keyP[c][1] === 2 ? 0 : keyP[c][1]), 0), -1, 1); p.brake = ks.some(c => keyP[c][1] === 0); });
  tc.addEventListener("keydown", e => { if (e.key === "Escape") return tc.blur(); if (two.mod === "bekle" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); return basla.click(); } if (!keyP[e.code]) return; e.preventDefault(); down.add(e.code); apply(); });
  tc.addEventListener("keyup", e => { if (keyP[e.code]) { down.delete(e.code); apply(); } }); tc.addEventListener("blur", () => { down.clear(); apply(); });
  const ptr = new Map(), pt = e => { const r = tc.getBoundingClientRect(), k = ptr.has(e.pointerId) ? ptr.get(e.pointerId) : two.P.length > 1 && e.clientY - r.top > r.height / 2 ? 1 : 0; ptr.set(e.pointerId, k); if (two.P[k]) two.P[k].in = clamp(((e.clientX - r.left) / r.width - .5) * 3, -1, 1); };
  tc.addEventListener("pointerdown", e => { if (two.mod === "bekle") return; tc.setPointerCapture(e.pointerId); pt(e); }); tc.addEventListener("click", () => { if (two.mod === "bekle") basla.click(); }); tc.addEventListener("pointermove", e => { if (ptr.has(e.pointerId)) pt(e); }); for (const n of ["pointerup", "pointercancel"]) tc.addEventListener(n, e => { if (ptr.has(e.pointerId)) { const p = two.P[ptr.get(e.pointerId)]; if (p) p.in = 0; ptr.delete(e.pointerId); } });

  // ---- döngü
  const ekran = [gez, two], io = new IntersectionObserver(es => { for (const e of es) { const s = ekran.find(s => s.cv === e.target); s.seen = e.isIntersecting; if (s === two && s.seen && !s.sira) ayar("bekle"); } }, { rootMargin: "200px" }); io.observe(gc); io.observe(tc);
  const mv = $("#hareket"), lab = () => { mv.textContent = moving ? "Hareketi durdur" : "Hareketi başlat"; }; mv.onclick = () => { moving = !moving; lab(); }; lab(); mv.disabled = $("#geri").disabled = $("#ileri").disabled = false;
  let prev = 0, ort = 12, odd = 0, bek = 0, spin = () => {};
  const frame = now => {
    requestAnimationFrame(frame); if (ort > 22 && (odd ^= 1)) return; const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (!moving) return; let u = 0;
    for (const s of ekran) if (s.S && !s.gec && s.seen) { const r = s.cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const t0 = performance.now(); s.size(); if (s.mod !== "bekle") { s.step(dt); s.draw(); } u += performance.now() - t0; }
    spin(dt); if (u) { ort += (u - ort) * .05; if (++bek > 90 && ort > 19 && kalite > .6) { kalite -= .2; bek = 0; ort = 12; } }
  };
  addEventListener("resize", () => { for (const s of ekran) if (s.S) { s.size(); s.draw(); } });
  await git("kanyon", 0); $("#yukleniyor").remove(); gc.classList.add("hazir"); requestAnimationFrame(frame); globalThis.__viraj = { gez, two, ort: () => [ort, kalite] };

  // ---- garaj: Blender'da basılmış 36 açılı dönen sprite'lar
  await js("garaj.js"); const cars = [];
  for (const c of $$("canvas[data-car]")) { const [w, h, u] = V_GAR[c.dataset.car], i = await img(u); c.width = w; c.height = h; const o = { c, w, h, i, g: c.getContext("2d"), a: +c.dataset.a || 0, n: -1, seen: false, hold: false }; cars.push(o); ciz(o); let x = 0; c.addEventListener("pointerdown", e => { o.hold = true; x = e.clientX; c.setPointerCapture(e.pointerId); }); c.addEventListener("pointermove", e => { if (o.hold) { o.a += (e.clientX - x) * .012; x = e.clientX; ciz(o); } }); for (const n of ["pointerup", "pointercancel"]) c.addEventListener(n, () => { o.hold = false; }); }
  function ciz(o) { const n = ((Math.round(o.a / Math.PI * 18) % 36) + 36) % 36; if (n === o.n) return; o.n = n; o.g.clearRect(0, 0, o.w, o.h); o.g.drawImage(o.i, n % 6 * o.w, (n / 6 | 0) * o.h, o.w, o.h, 0, 0, o.w, o.h); }
  const cio = new IntersectionObserver(es => { for (const e of es) cars.find(o => o.c === e.target).seen = e.isIntersecting; }); for (const o of cars) cio.observe(o.c); spin = dt => { for (const o of cars) if (o.seen && !o.hold) { o.a += dt * .7; ciz(o); } };
})();
