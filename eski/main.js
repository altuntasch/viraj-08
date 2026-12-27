// Sayfa ve sürüş: ekranlar, otomatik pilot, iki oyunculu deneme
"use strict";
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cache = {}, scene = n => cache[n] || (cache[n] = new Scene(SCENES[n]));
  let moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const YEL = hex(0xffd23c), WHT = hex(0xfff6e6), BLACK = hex(0x0b0a10), RED = hex(0xd8202c);

  class Player {
    constructor(car, x) { this.car = car; this.x0 = x; this.reset(0); }
    reset(z) { this.z = z; this.x = this.x0; this.v = 54; this.steer = 0; this.yaw = 0; this.bg = 0; this.in = 0; this.brake = false; this.last = -99; this.fuel = 1; this.off = false; }
  }
  class Screen {
    constructor(cv, o) {
      Object.assign(this, { cv, split: false, a: 0, b: 100, cars: ["kirmizi"], loop: true }, o); this.g = cv.getContext("2d"); this.P = this.cars.map((c, i) => new Player(c, this.cars.length > 1 ? (i ? 2.3 : -2.3) : 0)); this.time = 0; this.seen = false; this.ready = false;
    }
    use(n) { this.name = n; this.S = scene(n); this.ready = true; this.restart(); }
    restart() {
      const S = this.S; this.time = 0; this.P.forEach((p, i) => { p.reset((this.a - i * .5) * SL); p.bg = S.S.bg0; });
      const kind = this.name === "ankara" ? ["sari", "lacivert", "beyaz", "turuncu", "turkuaz", "sari"] : ["sari", "dolmus", "beyaz", "kamyon", "lacivert", "turuncu", "dolmus"];
      this.cpu = kind.map((c, i) => ({ car: c, z: (this.a + 11 + i * 15) * SL, x: i & 1 ? 2.5 : -2.5, lane: i & 1 ? 2.5 : -2.5, v: c === "kamyon" || c === "dolmus" ? 27 + i : 44 + i * 1.5, yaw: 0 }));
    }
    size() {
      const r = this.cv.getBoundingClientRect(), d = devicePixelRatio || 1, want = r.width < 560 ? 250 : 370, k = Math.max(1, r.width < 560 ? Math.floor(r.width * d / want) : Math.round(r.width * d / want)); const W = Math.min(520, Math.ceil(r.width * d / k)), Hh = Math.min(420, Math.ceil(r.height * d / k)) & ~1;
      if (W !== this.W || Hh !== this.H) { this.W = W; this.H = Hh; this.cv.width = W; this.cv.height = Hh; this.V = new Spr(W, this.split ? Hh / 2 - 1 : Hh); this.img = this.g.createImageData(W, Hh); this.out = new Uint32Array(this.img.data.buffer); this.tmp = new Uint32Array(this.V.d.length); }
    }
    step(dt) {
      const S = this.S, T = S.T; this.time += dt; S.t += dt;
      for (const p of this.P) {
        const i = Math.floor(p.z / SL), c = T.curve[((i + 1) % T.N + T.N) % T.N], man = this.time - p.last < 4; let st, goal = 60;
        if (man) { st = p.in; if (p.brake) goal = 14; }
        else { // otomatik pilot: öndeki aracı görür, şerit seçer
          let tx = clamp(c * 700, -1.8, 1.8) + p.x0 * .55; let best = 1e9, to = tx; for (const l of [tx, -2.9, 2.9]) { let w = Math.abs(l - p.x) * .002 + (l === tx ? 0 : .004); for (const o of [...this.cpu, ...this.P]) { const dz = o.z - p.z; if (o !== p && dz > 0 && dz < 75 && Math.abs(o.x - l) < 2.5) w += 1 / (dz + 2); } if (w < best) { best = w; to = l; } } tx = to; st = clamp((tx - p.x) * .8, -1, 1); goal = 58 - Math.min(18, Math.abs(c) * 3600);
        }
        p.steer += (st - p.steer) * Math.min(1, dt * 7); p.v += clamp(goal - p.v, -34 * dt, 15 * dt); p.x += p.steer * (4 + p.v * .11) * dt; if (man) p.x -= c * p.v * p.v * .55 * dt;
        p.off = Math.abs(p.x) > RW - .7; if (p.off && p.v > 24) p.v -= 34 * dt; p.x = clamp(p.x, -RW - .35, RW + .35);
        for (const o of [...this.cpu, ...this.P]) if (o !== p) { const dz = o.z - p.z; if (dz > 0 && dz < 5.4 && Math.abs(o.x - p.x) < 1.9) { p.v = Math.min(p.v, o.v * .82); p.z = Math.min(p.z, o.z - 5.2); } else if (Math.abs(dz) <= 5.2 && Math.abs(o.x - p.x) < 1.9 && this.time > 1) p.x += Math.sign(p.x - o.x || 1) * 3 * dt; }
        p.z += p.v * dt; p.bg += c * p.v * dt * 330; p.yaw = p.steer * .16 + clamp(c * 26, -.13, .13); p.fuel = Math.max(.08, p.fuel - dt * .004);
      }
      for (const o of this.cpu) { const i = Math.floor(o.z / SL), c = T.curve[(i % T.N + T.N) % T.N]; o.z += o.v * dt; o.yaw = clamp(c * 26, -.13, .13); const l = this.P[0].z; if (o.z < l - 60) o.z += 680; if (o.z > l + 700) o.z -= 640; }
      if (this.loop && this.P[0].z > this.b * SL) this.restart();
    }
    draw() {
      const { V, W, H: Hh, S } = this, vh = V.h; if (this.split) this.out.fill(BLACK);
      this.P.forEach((p, k) => {
        const movers = [...this.cpu, ...this.P.filter(q => q !== p)].map(o => o instanceof Player ? { car: o.car, x: o.x, z: o.z + 7.2, yaw: o.yaw } : { car: o.car, x: o.x, z: o.z + 7.2, yaw: o.yaw }), bob = Math.sin(p.z * .9) * .012 + (p.off ? Math.sin(p.z * 3) * .06 : 0);
        movers.push({ car: p.car, x: p.x, z: p.z + 7.2, yaw: p.yaw, brake: p.brake }); S.render(V, { x: p.x * .82, z: p.z, h: 2.7 + bob, bg: p.bg, hz: this.split ? .44 : this.hz || .48 }, movers); this.fx(V, p);
        quantize(V.d, W, vh, S.lut, this.tmp); this.out.set(this.tmp, k * (vh + 2) * W);
      });
      const O = { w: W, h: Hh, d: this.out, set: Spr.prototype.set, rect: Spr.prototype.rect, get: Spr.prototype.get, blit: Spr.prototype.blit };
      if (this.split) this.P.forEach((p, k) => this.hud(O, p, k, k * (vh + 2), vh));
      if (this.logo) { const L = this.logo, y = Math.round(Hh * .07); O.blit(L, Math.round((W - L.w) / 2), y, L.w, L.h); }
      if (this.loop && moving) { const k = 1 - this.time / .45; if (k > 0) for (let y = 0; y < Hh; y++) if ((y % 8) / 8 < k) this.out.fill(BLACK, y * W, y * W + W); }
      this.g.putImageData(this.img, 0, 0);
    }
    fx(V, p) {
      const t = this.S.t, F = this.S.F, s = F / 7.2, cx = V.w / 2 + p.x * .18 * s, cy = this.S.hy + 2.7 * s;
      if (this.S.S.rain) { // yağmur + tekerlek serpintisi
        for (let i = 0; i < 26; i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.95 + a * .5) * s, cy - b * .7 * s, (1.5 + a * 4), 70, 84, 84); }
        const n = V.w * V.h / 520 | 0; for (let i = 0; i < n; i++) { const x = hash(i, 1) * V.w, y = (hash(i, 2) + t * (2.2 + hash(i, 3))) % 1 * V.h, l = 5 + hash(i, 4) * 6; for (let j = 0; j < l; j++) { const X = x - j * .22 | 0, Y = y + j | 0; if (X >= 0 && Y < V.h) { const q = Y * V.w + X, c = V.d[q]; V.d[q] = mix(c, WHT, .32); } } }
      } else if (p.off || this.S.S === SCENES.kapadokya) for (let i = 0; i < (p.off ? 20 : 7); i++) { const a = hash(i, t * 30 | 0), b = hash(t * 30 | 0, i); V.glow(cx + (i & 1 ? 1 : -1) * (.95 + a * .5) * s, cy - b * .5 * s, 2 + a * 5, 30, 21, 14); }
    }
    hud(O, p, k, y, h) {
      const W = this.W, all = [...this.cpu, ...this.P], pos = 1 + all.filter(o => o.z > p.z).length, sp = String(Math.round(p.v * 3.9)), t = this.time, tm = (t / 60 | 0) + ":" + String((t % 60).toFixed(1)).padStart(4, "0");
      text(O, (k + 1) + ". OYUNCU", 6, y + 5, k ? hex(0x5fd8cc) : hex(0xff8a7a)); text(O, "SIRA " + pos + "/" + all.length, 6, y + 16, WHT); text(O, "SÜRE " + tm, W - tw("SÜRE " + tm) - 7, y + 6, WHT);
      text(O, sp, 6, y + h - 19, YEL, 2); text(O, "KM/SA", 8 + tw(sp, 2) + 3, y + h - 12, WHT);
      const bx = W - 58, by = y + h - 13; text(O, "YAKIT", bx - 34, by, WHT); O.rect(bx, by, 51, 7, BLACK); O.rect(bx + 1, by + 1, 49, 5, hex(0x3a3a46)); O.rect(bx + 1, by + 1, 49 * p.fuel, 5, p.fuel > .25 ? YEL : RED);
    }
  }

  // ---- ekranlar
  const LO = logo(), DEF = { hero: { a: 3, b: 150, logo: LO, hz: .55, cars: ["kirmizi"] }, kanyon: { a: 172, b: 268, cars: ["kirmizi"] }, arhavi: { a: 66, b: 172, cars: ["beyaz"] }, coruh: { a: 88, b: 300, cars: ["sari"] }, ankara: { a: 5, b: 205, cars: ["turkuaz"] }, kapadokya: { a: 62, b: 200, cars: ["turuncu"] }, cift: { a: 1, loop: false, split: true, cars: ["kirmizi", "turkuaz"] } };
  const screens = $$("canvas[data-scr]").map(cv => { const id = cv.dataset.scr, s = new Screen(cv, DEF[id]); s.want = id === "hero" ? "kanyon" : id === "cift" ? "kanyon" : id; cv._s = s; return s; });
  const queue = []; const load = () => { const s = queue.shift(); if (!s) return; if (!s.ready) { s.use(s.want); s.size(); s.draw(); } setTimeout(load, 30); };
  const near = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && !e.target._s.ready && !queue.includes(e.target._s)) { queue.push(e.target._s); if (queue.length === 1) setTimeout(load, 0); } }, { rootMargin: "900px" });
  const vis = new IntersectionObserver(es => { for (const e of es) { const s = e.target._s; if (e.isIntersecting && !s.seen && s.ready && s.loop && s.cv.dataset.scr !== "hero") s.restart(); s.seen = e.isIntersecting; } }, { threshold: .05 });
  for (const s of screens) { near.observe(s.cv); vis.observe(s.cv); }
  let prev = 0, slow = 0, odd = 0;
  const frame = now => {
    requestAnimationFrame(frame); if (slow > 12 && (odd ^= 1)) return; const dt = Math.min(.05, (now - prev) / 1000); prev = now; const t0 = performance.now();
    if (moving) { for (const s of screens) if (s.seen && s.ready) { s.size(); s.step(dt); s.draw(); } spin(dt); }
    const u = performance.now() - t0; slow = clamp(slow + (u > 15 ? 1 : -.25), 0, 30);
  };
  addEventListener("resize", () => { for (const s of screens) if (s.ready) { s.size(); s.draw(); } });
  const mv = $("#hareket"), lab = () => { mv.textContent = moving ? "Hareketi durdur" : "Hareketi başlat"; }; mv.onclick = () => { moving = !moving; lab(); }; lab();

  // ---- iki oyunculu deneme
  const two = $("[data-scr=cift]")._s, tc = two.cv, down = new Set(), keyP = { KeyA: [0, -1], KeyD: [0, 1], KeyS: [0, 0], ArrowLeft: [1, -1], ArrowRight: [1, 1], ArrowDown: [1, 0], KeyW: [0, 2], ArrowUp: [1, 2] };
  const apply = () => { for (const k of [0, 1]) { const ks = [...down].filter(c => keyP[c][0] === k), p = two.P[k]; p.in = ks.reduce((a, c) => a + (keyP[c][1] === 2 ? 0 : keyP[c][1]), 0); p.brake = ks.some(c => keyP[c][1] === 0); if (ks.length) p.last = two.time; } };
  const wake = () => { if (!moving) { moving = true; lab(); } };
  tc.addEventListener("keydown", e => { if (e.key === "Escape") return tc.blur(); if (!keyP[e.code]) return; e.preventDefault(); wake(); down.add(e.code); apply(); });
  tc.addEventListener("keyup", e => { if (keyP[e.code]) { apply(); down.delete(e.code); apply(); } }); tc.addEventListener("blur", () => { down.clear(); apply(); });
  setInterval(() => { if (down.size) apply(); }, 200);
  const ptr = new Map(), pt = e => { const r = tc.getBoundingClientRect(), k = ptr.has(e.pointerId) ? ptr.get(e.pointerId) : e.clientY - r.top > r.height / 2 ? 1 : 0; ptr.set(e.pointerId, k); const p = two.P[k]; p.in = clamp(((e.clientX - r.left) / r.width - .5) * 3, -1, 1); p.last = two.time; };
  tc.addEventListener("pointerdown", e => { wake(); tc.setPointerCapture(e.pointerId); pt(e); }); tc.addEventListener("pointermove", e => { if (ptr.has(e.pointerId)) pt(e); }); for (const n of ["pointerup", "pointercancel"]) tc.addEventListener(n, e => { if (ptr.has(e.pointerId)) { two.P[ptr.get(e.pointerId)].in = 0; ptr.delete(e.pointerId); } });
  $("#pist").addEventListener("change", e => { two.use(e.target.value); two.size(); two.draw(); });

  // ---- garaj: önceden basılmış dönen sprite'lar
  const cars = $$("canvas[data-car]").map((c, i) => { c.width = +c.dataset.w || 170; c.height = +c.dataset.h || 84; return { c, g: c.getContext("2d"), a: +c.dataset.a || .5 + i * .3, id: c.dataset.car, seen: true, hold: false }; });
  const paint = o => { const y = Math.round(o.a / (Math.PI / 24)) * Math.PI / 24, S = carSprite(o.id, y, +o.c.dataset.p || 34, .24), I = o.g.createImageData(o.c.width, o.c.height), O = new Uint32Array(I.data.buffer), V = { w: o.c.width, h: o.c.height, d: O }; Spr.prototype.blit.call(V, S, (V.w - S.w) >> 1, V.h - S.h - 1, S.w, S.h); o.g.putImageData(I, 0, 0); };
  const carIO = new IntersectionObserver(es => { for (const e of es) cars.find(o => o.c === e.target).seen = e.isIntersecting; });
  for (const o of cars) { paint(o); carIO.observe(o.c); let x = 0; o.c.addEventListener("pointerdown", e => { o.hold = true; x = e.clientX; o.c.setPointerCapture(e.pointerId); }); o.c.addEventListener("pointermove", e => { if (o.hold) { o.a -= (e.clientX - x) * .012; x = e.clientX; paint(o); } }); for (const n of ["pointerup", "pointercancel"]) o.c.addEventListener(n, () => { o.hold = false; }); }
  function spin(dt) { for (const o of cars) if (o.seen && !o.hold) { o.a += dt * .7; paint(o); } }

  // ---- yol kenarı sayfası + paletler
  const KIT = [["Çifte Köprü", ciftekopru()], ["Gevhernik Kalesi", castleRock()], ["Deriner Barajı", dam()], ["Anıtkabir", anitkabir()], ["Atakule", atakule()], ["Peribacası", chimney(0)], ["Balon", balloon(0xd8202c, 0xffd23c)], ["Mençuna Şelalesi", waterfall()], ["Yayla evi", house(1)], ["Köy camisi", mosque()], ["Çay toplayan", picker()], ["Kafkasör boğası", bull()], ["Ladin", spruce(1)], ["Viraj levhası", chevron(1)], ["Kapalı yol", barrier("YOL KAPALI")], ["Seyirci", crowd(2)], ["Bayrak", flag()]];
  $("#kit").append(...KIT.map(([n, s]) => { const f = document.createElement("figure"), c = document.createElement("canvas"), t = document.createElement("figcaption"); c.width = s.w; c.height = s.h; const I = new ImageData(new Uint8ClampedArray(s.d.buffer.slice(0)), s.w, s.h); c.getContext("2d").putImageData(I, 0, 0); c.style.width = s.w * (s.w > 120 || s.h > 120 ? 1.5 : 2) + "px"; c.setAttribute("aria-hidden", "true"); t.textContent = n; f.append(c, t); return f; }));
  for (const e of $$("[data-pal]")) e.append(...SCENES[e.dataset.pal].pal.map(h => { const i = document.createElement("i"); i.style.background = "#" + h.toString(16).padStart(6, "0"); return i; }));
  requestAnimationFrame(frame);
}
