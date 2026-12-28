// On iki pist: arazi kesiti, ışık, hava, yol kenarı
"use strict";
const saw = (i, a, b, h) => i > a && i < b ? h * Math.sin((i - a) / (b - a) * Math.PI) : 0; // tek viraj
const per = (i, N, k, p = 0) => Math.sin(i / N * Math.PI * 2 * k + p), md = (i, n) => (i % n + n) % n, C3 = h => [(h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const jit = (i, k, a, f = .3) => (noise(i * f, k * 5.1) - .5) * a;
// ---- gökyüzü boyama
const skyGrad = st => (x, t) => { let i = 0; while (i < st.length - 2 && t > st[i + 1][0]) i++; const a = st[i], b = st[i + 1]; return mix(H(a[1]), H(b[1]), clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); };
const clouds = (S, c1, c2, c3, o, th = .56, y0 = 8, y1 = 120, sc = 1) => { y0 *= 2; y1 *= 2; const q = 92 * sc; for (let y = y0; y < y1; y++) for (let x = 0; x < PW; x++) { const py = y / (32 * sc), t = clamp((x - PW + 240) / 240, 0, 1), f = (a, b) => t ? lerp(fbm(a, b, 6), fbm(a - PW / q, b, 6), t) : fbm(a, b, 6), n = f(x / q, py + o), e = th + Math.abs((y - (y0 + y1) / 2) / (y1 - y0)) * .22; if (n > e) { const u = f((x - 11) / q, (y - 8) / (32 * sc) + o), l = clamp((n - u) * 5 + .45, 0, 1); S.set(x, y, mix(S.get(x, y), l > .5 ? mix(H(c2), H(c1), (l - .5) * 2) : mix(H(c3), H(c2), l * 2), clamp((n - e) * 11, 0, .96))); } } };
const sunDisc = (S, x, y, r, c, g, R = 6) => { x *= 2; y *= 2; r *= 2; for (let j = -r * R; j < r * R; j++) for (let i = -r * R; i < r * R; i++) { const d = Math.hypot(i, j) / r, X = md(x + i, PW), Y = y + j; if (Y < 0 || Y >= PH) continue; if (d < 1) S.set(X, Y, H(c)); else if (d < R) S.set(X, Y, mix(S.get(X, Y), H(g), .8 * (1 - d / R) ** 2)); } };
const mist = (M, ys, c, a = .85, seed = 1) => { for (let x = 0; x < PW; x++) ys.forEach((y0, k) => { const u = Math.abs(x - PW / 2) / 90, n = fbm(u + k * 20 + seed, k, 5), y = y0 * 2 + (n - .5) * 80, h = 12 + n * 26; for (let j = -h; j < h; j++) { const p = (y + j | 0) * PW + x, q = M.d[p]; if (q) M.d[p] = mix(q, H(c), a * (1 - Math.abs(j) / h)); } }); };
const block = (M, n, y0, col, lit, p, o, hm = 40) => { for (let i = 0; i < n; i++) { const x = hash(i, o) * PW | 0, w = 12 + hash(i, o + 1) * 26 | 0, h = 14 + hash(i, o + 2) ** 3 * hm | 0, k = i / n, c = mix(H(col[0]), H(col[1]), k), y = y0 * 2 + k * 22 - h | 0; for (let a = 0; a < w; a++) for (let b = y; b < PH; b++) { const L = lit && a % 4 > 1 && a > 2 && a < w - 2 && (b - y) % 6 > 3 && (b - y) > 4 && hash(i * 7 + (a >> 2), (b - y) / 6 | 0) < p; M.d[b * PW + (x + a) % PW] = L ? H(hash(a >> 2, b / 6 | 0) > .5 ? 0xffd87a : 0xffa85a) : a > w * .72 ? shade(c, .8) : shade(c, 1 - (b - y) * .0016); } } };
const camiSil = (M, x, y, s, c, lit) => { x *= 2; y *= 2; const put = (a, b, q) => { if (b >= 0 && b < PH) M.d[(b | 0) * PW + md(a | 0, PW)] = q; }; for (let j = 0; j < 90; j++) for (let i = -s * 1.5; i <= s * 1.5; i++) put(x + i, y - s * .3 + j, shade(c, 1.02 - (i / s) * .1)); const dome = (cx, cy, r) => { for (let j = 0; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) put(cx + i, cy - j, shade(c, 1.06 - i / r * .22)); }; dome(x, y - s * .55, s * .72); for (let j = 0; j < s * .3; j++) for (let i = -s * .72; i < s * .72; i++) put(x + i, y - s * .55 + j, lit && (i + 100 | 0) % 5 === 1 && j > 1 && j < s * .16 ? H(0xffd080) : c); dome(x - s * .9, y - s * .3, s * .42); dome(x + s * .9, y - s * .3, s * .42); for (const m of [-1.75, -1.3, 1.3, 1.75]) for (let j = 0; j < s * 2.3 + 60; j++) { const w = j < s * .5 ? j / (s * .5) * s * .055 : j > s * .9 && j < s * 1.0 ? s * .12 : s * .06; for (let i = -w - .5; i <= w; i++) put(x + m * s + i, y - s * 2.0 + j, shade(c, i > 0 ? .85 : 1.08)); } };
const BR = (i, a, b) => i >= a && i < b;

const SCENES = {
  kanyon: {
    ad: "Ardanuç", N: 400, bg0: 1010, dist: 90, haze: 360, fog: 0xf2ac80, sun: [-1, .75, -.25], amb: [.46, .37, .56], lit: [1.0, .82, .56], tint: [1.02, .9, .84], th: 226, bl: .5, get road() { return T.yol; }, roadLit: [1.04, .9, .92],
    curve: i => saw(i, 24, 62, .0026) + saw(i, 75, 105, -.0036) + saw(i, 118, 170, .0028) + saw(i, 178, 200, -.003) + saw(i, 262, 300, -.0032) + saw(i, 310, 335, .0036) + saw(i, 345, 385, -.0022), hill: i => per(i, 400, 3) * 5 + per(i, 400, 5, 1) * 2.4 + 8,
    open: i => smooth(196, 216, i) * (1 - smooth(252, 268, i)),
    prof(i, s) {
      i = md(i, 400); const o = this.open(i), j = (k, f, a) => (noise(i * f + 50 * s, k * 7.7) - .5) * a, h = 1 - .72 * o, tg = 1 - .2 * smooth(.6, 1, per(i, 400, 6)), w = x => x * tg * (1 + o * 1.5);
      if (s > 0) return [[RW, 0], [6.4, 0, T.cakil], [7.4, -1.5, T.kayaGri], [w(13.5), -1.5, T.dere], [w(15.5) + j(1, .5, 3), 3 + j(1, .7, 3), T.kayaGri], [w(17) + j(2, .4, 6), 17 * h, T.kaya], [w(22) + j(3, .35, 8), 21 * h, T.kaya2], [w(23) + j(4, .3, 8), 48 * h, T.kaya], [w(31) + j(5, .3, 9), 84 * h, T.kaya], [w(46), 104 * h, T.kaya2]];
      return [[RW, 0], [6.8, .1, T.cakil], [8.4 + j(1, .6, 1.5), 1.2, T.cakil], [w(10.5) + j(2, .5, 3), 6, T.kaya2], [w(12) + j(3, .4, 5), 20 * h, T.kaya], [w(16.5) + j(4, .35, 6), 24 * h, T.kaya2], [w(17) + j(5, .3, 7), 52 * h, T.kaya], [w(25) + j(6, .3, 9), 86 * h, T.kaya], [w(40), 108 * h, T.kaya2]];
    },
    shadow: (i, s, y) => s < 0 ? 1 : .35 + .65 * smooth(2, 34, y), rail: i => BR(md(i, 400), 60, 130) || md(i, 400) > 262 ? [{ x: 5.9, y0: .35, y1: .8, t: T.bariyer }] : [],
    bg: { near: 260, far: 5200, eye: 40, haze: 2600, sky: skyGrad([[0, 0x35398a], [.35, 0x8660a6], [.65, 0xf08a78], [.88, 0xffc078], [1, 0xffdc9c]]), paint(S) { sunDisc(S, 490, 96, 11, 0xfff6d8, 0xffe08a); clouds(S, 0xffe8b8, 0xf49c84, 0x9c5c8c, 3, .57, 6, 108); }, h: (x, z, d) => ridge(x / 1500, z / 1500, 7) ** 2 * 860 - 60 + smooth(1200, 3800, d) * 160, col: (h, l) => ramp(RP([0x46345e, 0x7c4c74, 0xb06a72, 0xe89a80, 0xffc49c]), l) },
    traf: ["sari", "dolmus", "beyaz", "kamyon", "lacivert", "turuncu", "dolmus"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { const r = hash(i, 1), o = this.open(i); if (r < .4) T.put(i, "calikuru", -(7.6 + hash(i, 2) * 2), .8 + r, { y: .4 }); else if (r < .5) T.put(i, "tas2", -(8.4 + hash(i, 3)), .6, { y: .5 }); if (r > .78) T.put(i, "tas2", 8.6 + hash(i, 4) * 4, .35 + hash(i, 5) * .4, { y: -1.5 }); if (o > .5 && hash(i, 6) < .6) T.put(i, "ladinkuru", (hash(i, 7) < .5 ? -1 : 1) * (17 + hash(i, 8) * 14), .7 + hash(i, 9) * .4, { y: hash(i, 7) < .5 ? 4 : 0 }); if (o < .1 && hash(i, 9) < .2) T.put(i, "ladinkuru", hash(i, 10) < .5 ? -15.5 : 19, .4 + hash(i, 11) * .3, { y: hash(i, 10) < .5 ? 22 : 19 }); }
      for (const [a, b, d] of [[24, 58, 1], [78, 102, -1], [122, 164, 1], [266, 296, -1], [312, 332, 1]]) for (let i = a; i < b; i += 5) T.put(i, "viraj" + d, d > 0 ? -6.9 : 7);
      T.put(12, "lev_kanyon", 10.4); T.put(186, "lev_kale", 9.6); T.put(248, "kale", -72, .95, { y: 2, self: .55, fog: .5 }); T.put(0, "tak_ardanuc", 0); for (let i = 214; i < 250; i += 9) T.put(i, "karaev", 27 + i % 7, .85);
    }
  },
  arhavi: {
    ad: "Arhavi", N: 360, bg0: 600, dist: 95, haze: 260, fog: 0xb8d0c8, sun: [-.6, 1, -.4], amb: [.62, .72, .74], lit: [.46, .48, .38], tint: [.92, 1.0, .95], rain: 1, th: 235, bl: .35, get road() { return T.yolIslak; }, roadLit: [1, 1.04, 1.06],
    curve: i => saw(i, 14, 50, -.0026) + saw(i, 58, 92, .0032) + saw(i, 130, 166, -.0034) + saw(i, 176, 206, .003) + saw(i, 214, 240, -.003) + saw(i, 262, 300, .0028) + saw(i, 306, 340, -.0024), hill: i => per(i, 360, 4) * 4 + per(i, 360, 7, 2) * 1.6 + 6,
    prof(i, s) {
      const j = (k, a) => jit(md(i, 360) + 260 * s, k, a), t = BR(md(i, 360), 170, 330);
      if (s > 0) return [[RW, 0], [6.6, 0, T.cim], [9, -3.4, T.kayaGri], [27 + j(1, 3), -3.6, T.dere], [30 + j(2, 3), -.5, T.kayaGri], [38, 6 + j(3, 4), T.cim], [58 + j(4, 9), 28 + j(4, 12), T.orman], [96, 74 + j(5, 30), T.orman]];
      return [[RW, 0], [6.4, 0, T.cim], [7.2, .3, T.cim], [8, 1.9, T.duvar], [17 + j(2, 2), 6.4, T.cay], [18, 8.2, T.cay], [30 + j(3, 5), 15 + j(3, 3), T.cay], [48 + j(4, 6), 34 + j(4, 9), t ? T.cay : T.orman], [84, 78 + j(5, 30), T.orman]];
    },
    rail: i => [{ x: 6, y0: .35, y1: .8, t: T.bariyer }],
    bg: { near: 240, far: 4200, eye: 20, haze: 1200, sky: skyGrad([[0, 0x64849a], [.5, 0x98b8c0], [1, 0xd8e8dc]]), paint(S) { clouds(S, 0xecf6f0, 0xb4cacc, 0x7c98a4, 8, .43, 0, 130); }, h: (x, z) => ridge(x / 900, z / 900, 7) ** 1.8 * 760 - 40, col: (h, l, x, z) => ramp(RP([0x123a34, 0x24583e, 0x4a8848, 0x8ab854]), l + (noise(x / 9, z / 9) - .5) * .3), front(M) { mist(M, [96, 112, 126], 0xe4f0e8, .88); } },
    traf: ["sari", "dolmus", "beyaz", "kamyon", "lacivert", "yesil", "dolmus"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { const br = BR(i, 92, 128), a = hash(i, 21); if (a < .34) T.put(i, "cinar" + (1 + i % 3), -(20 + hash(i, 22) * 8), .7 + a, { y: 8.4 }); if (hash(i, 23) < .8) T.put(i, "ladin" + (1 + i % 3), -(34 + hash(i, 24) * 14), .8, { y: 20 }); if (hash(i, 25) < .5) T.put(i, "cali", -6.9, .55); if (!br && hash(i, 26) < .7) T.put(i, hash(i, 27) < .5 ? "cinar" + (1 + i % 3) : "ladin" + (1 + i % 3), 34 + hash(i, 28) * 8, 1, { y: 2 }); if (hash(i, 31) < .3) T.put(i, "tas1", 11 + hash(i, 29) * 13, .6, { y: -3.7 }); if (hash(i, 33) < .1) T.put(i, "cayci", -(11 + hash(i, 34) * 3), 1, { y: 3.6 }); if (hash(i, 35) < .3) T.put(i, "cali", 7.4, .6, { y: -.8 }); }
      T.put(114, "cifte", 24, 1, { y: -3.9, self: .3, fog: .5 }); T.put(74, "lev_kopru", 8.8); T.put(60, "karaev", -15, .85, { y: 5 }); T.put(140, "karaev", -15.5, .85, { y: 5.2 }); T.put(170, "selale", 42, 1.1, { y: 0 }); T.put(230, "camikucuk", -24, .8, { y: 8 }); T.put(292, "selale", 42, 1.1); T.put(330, "karaev", -15, .85, { y: 5 }); T.put(0, "tak_arhavi", 0);
      for (const [a, b, d] of [[18, 46, -1], [62, 90, 1], [134, 162, -1], [180, 202, 1], [266, 296, 1]]) for (let i = a; i < b; i += 5) T.put(i, "viraj" + d, d > 0 ? -6.9 : 7);
    }
  },
  coruh: {
    ad: "Çoruh", N: 420, bg0: 400, dist: 105, haze: 700, fog: 0xb8dce4, sun: [.75, .9, -.5], amb: [.48, .56, .74], lit: [.80, .68, .44], tint: [1.05, 1.02, .96], th: 238, bl: .35, get road() { return T.yol; }, roadLit: [1.2, 1.14, 1.06],
    tun: i => BR(md(i, 420), 177, 226), dark(i) { return this.tun(i) ? .5 : 1; },
    curve: i => saw(i, 20, 46, -.0042) + saw(i, 50, 78, .0044) + saw(i, 120, 160, -.0022) + saw(i, 186, 220, .002) + saw(i, 236, 262, -.0046) + saw(i, 266, 294, .0046) + saw(i, 298, 326, -.0044) + saw(i, 350, 400, .0024), hill: i => per(i, 420, 2) * 9 + per(i, 420, 5, 1) * 3 + 12,
    prof(i, s) {
      const q = md(i, 420), j = (k, a) => jit(q + 200 * s, k, a), lake = smooth(170, 178, q) * (1 - smooth(398, 419, q)), y = lerp(-62, -20, lake);
      if (this.tun(i)) return [[RW, 0], [6.2, .2, T.beton], [6.3, 2.6, T.tunel], [5.6, 4.6, T.tunel], [3.4, 6, T.tunel], [0, 6.5, T.tunel], [0, 6.5, T.tunel], [0, 6.5, T.tunel]];
      if (s > 0) return [[RW, 0], [7, -.1, T.cakil], [15 + j(1, 3), y * .45, T.kayaGri], [30 + j(2, 6), y, T.kayaGri], [130 + j(3, 20), y, T.gol], [160 + j(4, 20), y + 45 + j(4, 20), T.kayaGri], [230 + j(5, 30), 60 + j(5, 40), T.orman], [330, 150 + j(6, 60), T.orman]];
      return [[RW, 0], [6.6, 0, T.cakil], [7.6, .5, T.cakil], [9.5 + j(1, 2), 9 + j(1, 4), T.kayaGri], [13 + j(2, 4), 20 + j(2, 6), T.kayaGri], [20 + j(3, 5), 25, T.cim], [27 + j(4, 6), 48 + j(4, 10), T.kayaGri], [56, 92 + j(5, 20), T.orman]];
    },
    rail(i) { return this.tun(i) ? [] : [{ x: 6.1, y0: 0, y1: .85, t: T.kirmizibeyaz }]; },
    bg: { near: 380, far: 7000, eye: 60, haze: 4200, sky: skyGrad([[0, 0x1c68bc], [.5, 0x58acdc], [1, 0xc8ecf0]]), paint(S) { clouds(S, 0xffffff, 0xdcecf4, 0x94bcd8, 5, .56, 20, 116); }, h: (x, z, d) => ridge(x / 1900, z / 1900, 8) ** 2 * 1500 - 120 + smooth(2500, 6000, d) * 260, col: (h, l, x, z) => h > 860 + noise(x / 60, z / 60) * 260 ? ramp(RP([0x7c98c8, 0xc8d8ee, 0xffffff]), l) : h > 560 + noise(x / 90, z / 90) * 240 ? ramp(RP([0x545874, 0x8c8684, 0xd8c8a8]), l) : ramp(RP([0x163e3c, 0x2f6a40, 0x5e9a44, 0x9cc058]), l + (noise(x / 14, z / 14) - .5) * .25) },
    traf: ["lacivert", "dolmus", "beyaz", "kamyon", "gumus", "turuncu", "dolmus"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { if (this.tun(i) || this.tun(i + 1)) { if (this.tun(i) && i % 4 === 0) T.items[i].push({ s: SPR._isik, x: 0, w: 1.5, h: .3, y: 6.1, self: 1, glow: [.5, .5, 5, 150, 90, 24] }); continue; } const a = hash(i, 41); if (a < .8) T.put(i, "ladin" + (1 + i % 3), -(17 + hash(i, 42) * 5), .5 + a * .3, { y: 21 + hash(i, 43) * 3 }); if (hash(i, 44) < .5) T.put(i, "cali", -7.6, .6, { y: .3 }); if (hash(i, 45) < .3) T.put(i, "ladin" + (1 + i % 3), 13 + hash(i, 46) * 4, .5, { y: -16 }); if (hash(i, 47) < .12) T.put(i, "tas1", -7.6, .5, { y: .3 }); }
      T.put(168, "baraj", 96, .98, { y: -66, self: .35 }); T.put(100, "lev_baraj", 9.6); T.put(0, "tak_coruh", 0);
      for (const [a, b, d] of [[22, 46, -1], [52, 76, 1], [238, 260, -1], [268, 292, 1], [300, 324, -1]]) for (let i = a; i < b; i += 3) T.put(i, "viraj" + d, d > 0 ? -7 : 7.2, 1.05);
      T.put(340, "boga", -8.4, 1, { y: .4 }); T.put(344, "lev_kafkasor", -9.4);
    }
  },
  yedigoller: {
    ad: "Yedigöller", N: 380, bg0: 700, dist: 85, haze: 260, fog: 0xf0cc98, sun: [-.7, 1, .4], amb: [.60, .52, .50], lit: [.72, .56, .32], tint: [1.06, .98, .88], th: 232, bl: .45, get road() { return T.yolGolge; }, roadLit: [1.1, 1, .88],
    curve: i => saw(i, 16, 44, .003) + saw(i, 48, 80, -.0032) + saw(i, 120, 150, .003) + saw(i, 156, 190, -.0034) + saw(i, 230, 262, .0032) + saw(i, 268, 300, -.003) + saw(i, 320, 360, .0024), hill: i => per(i, 380, 4) * 4 + per(i, 380, 9, 2) * 1.6 + 6, gol: i => BR(md(i, 380), 60, 150) || BR(md(i, 380), 210, 330) ? 1 : 0,
    prof(i, s) {
      const q = md(i, 380), j = (k, a) => jit(q + 200 * s, k, a), g = smooth(56, 66, q) * (1 - smooth(142, 152, q)) + smooth(204, 214, q) * (1 - smooth(322, 332, q));
      if (s > 0) return [[RW, 0], [7, 0, T.yaprak], [lerp(10, 11, g), lerp(.6, -1.6, g), T.yaprak], [lerp(20, 58 + j(1, 12), g), lerp(4, -1.6, g), g > .1 ? T.golkoyu : T.yaprak], [lerp(34, 64, g), lerp(9, .4, g), T.yaprak], [82 + j(3, 8), 24 + j(3, 8), T.ormanGuz], [130, 66 + j(4, 24), T.ormanGuz]];
      return [[RW, 0], [6.8, 0, T.yaprak], [9 + j(1, 1.5), 1.2, T.yaprak], [18 + j(2, 3), 6 + j(2, 3), T.yaprak], [34, 15 + j(3, 5), T.yaprak], [52, 34 + j(4, 10), T.ormanGuz], [96, 78 + j(5, 26), T.ormanGuz]];
    },
    rail: i => SCENES.yedigoller.gol(i) ? [{ x: 6.4, y0: .1, y1: .95, t: T.korkuluk, c: [.62, .45, .30] }] : [],
    bg: { near: 200, far: 3600, eye: 20, haze: 1300, sky: skyGrad([[0, 0x6c9cc8], [.55, 0xb8ccd0], [1, 0xfae0b0]]), paint(S) { sunDisc(S, 330, 92, 10, 0xfffbe8, 0xffe8b0, 8); clouds(S, 0xffffff, 0xf4e0c4, 0xc4b4b0, 14, .58, 8, 110); }, h: (x, z) => ridge(x / 1000, z / 1000, 6) ** 1.6 * 560 - 40, col: (h, l, x, z) => { const n = noise(x / 11, z / 11), m = noise(x / 7 + 40, z / 7); return shade(ramp(RP([0x5a6a2c, 0xc8401c, 0xe88020, 0xf0b030, 0x4a6a34, 0xd86a1c]), n * 1.2 - .1), .5 + l * .75 + m * .2); }, front(M) { mist(M, [118, 130], 0xfcecd0, .7, 5); } },
    traf: ["beyaz", "sari", "yesil", "dolmus", "turuncu", "gumus", "kamyon"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { const g = this.gol(i), k = () => "kayin" + (1 + (hash(i, 70) * 4 | 0)); T.put(i, k(), -(12 + hash(i, 71) * 6), .8 + hash(i, 72) * .5, { y: 2.6, flip: i & 1 }); if (hash(i, 73) < .85) T.put(i, "kayin" + (1 + (hash(i, 74) * 4 | 0)), -(24 + hash(i, 75) * 12), 1.1, { y: 9 }); if (hash(i, 76) < .25) T.put(i, "ladin" + (1 + i % 3), -(20 + hash(i, 77) * 10), 1, { y: 6 }); if (g) { if (hash(i, 78) < .9) T.put(i, "kayin" + (1 + (hash(i, 79) * 4 | 0)), 66 + hash(i, 80) * 10, 1.1, { y: .6 }); if (hash(i, 81) < .12) T.put(i, k(), 9.4, .8, { y: -.4 }); } else if (hash(i, 82) < .9) { T.put(i, k(), 12 + hash(i, 83) * 8, .9 + hash(i, 84) * .4, { y: 1, flip: i & 1 }); T.put(i, "kayin" + (1 + (hash(i, 85) * 4 | 0)), 26 + hash(i, 86) * 10, 1.1, { y: 6 }); } if (hash(i, 87) < .4) T.put(i, "caliguz", (i & 1 && !g ? 1 : -1) * (7.6 + hash(i, 88)), .7); }
      T.put(100, "iskele", 19, 1, { y: -1.6 }); T.put(240, "iskele", 19, 1, { y: -1.6 }); T.put(190, "kulube", 15, 1, { y: .6 }); T.put(50, "lev_yedi", 9.4); T.put(170, "selale", -30, .6, { y: 4 }); T.put(0, "tak_yedigoller", 0); T.put(300, "kulube", -16, 1, { y: 3 });
      for (const [a, b, d] of [[18, 42, 1], [50, 78, -1], [122, 148, 1], [158, 188, -1], [232, 260, 1], [270, 298, -1]]) for (let i = a; i < b; i += 6) T.put(i, "viraj" + d, d > 0 ? -6.8 : 7.4);
    }
  },
  bogaz: {
    ad: "Boğaz sahili", N: 400, bg0: 500, dist: 105, haze: 900, fog: 0xc8dcec, sun: [-.5, .9, -.6], amb: [.56, .6, .76], lit: [.62, .54, .40], tint: [1.06, 1.02, .98], th: 238, bl: .35, get road() { return T.yol; }, roadLit: [1.2, 1.14, 1.1],
    curve: i => saw(i, 24, 60, -.0024) + saw(i, 70, 100, .0026) + saw(i, 150, 186, -.0026) + saw(i, 196, 226, .0026) + saw(i, 262, 296, -.0026) + saw(i, 304, 334, .0024) + saw(i, 350, 380, -.002), hill: i => per(i, 400, 3) * 1.6 + 3, meydan: i => smooth(100, 104, i) * (1 - smooth(116, 120, i)),
    prof(i, s) {
      const q = md(i, 400), j = (k, a) => jit(q + 200 * s, k, a), m = this.meydan(q);
      if (s > 0) return [[RW, 0], [5.9, .16, T.kordon], [lerp(9.6, 58, m), .18, T.kordon], [lerp(9.7, 58.2, m), -1.6, T.duvar], [330 + j(1, 20), -1.6, T.deniz], [350, 1, T.duvar], [420 + j(2, 30), 34 + j(2, 20), T.ormanKoru], [560, 92 + j(3, 50), T.ormanKoru]];
      return [[RW, 0], [5.8, .16, T.kaldirimtas], [8.4, .18, T.kaldirimtas], [8.7, 4.4 + j(1, 2), T.duvar], [22 + j(2, 3), 8 + j(2, 3), T.cim], [44, 26 + j(3, 8), T.ormanKoru], [84, 58 + j(4, 20), T.ormanKoru]];
    },
    rail: i => SCENES.bogaz.meydan(md(i, 400)) > .1 ? [] : [{ x: 9.5, y0: .1, y1: 1.15, t: T.korkuluk }],
    bg: { near: 900, far: 9000, eye: 30, haze: 6000, ramp: 3, sky: skyGrad([[0, 0x2f78c8], [.5, 0x7cbce4], [1, 0xe4f0f0]]), paint(S) { clouds(S, 0xffffff, 0xe0ecf4, 0xa8c4dc, 31, .54, 14, 116, 1.2); }, h: (x, z, d) => fbm(x / 1700, z / 1700, 6) * 420 - 60, col: (h, l, x, z) => h < 4 ? H(0x4a9cc8) : hash(x / 24 | 0, z / 24 | 0) < .34 ? ramp(RP([0xb8786a, 0xe8d0b8, 0xfff0dc]), hash(x / 24 | 0, 7)) : ramp(RP([0x2c5a44, 0x4a8848, 0x8cb85c]), l), front(M) { block(M, 26, 141, [0xb8c8dc, 0xa0b4cc], 0, 0, 44, 26); } },
    traf: ["taksi", "dolmus", "sari", "taksi", "gumus", "taksi", "beyaz"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { const sq = BR(i, 98, 122), hs = BR(i, 206, 246), a = hash(i, 91); if (!hs) { if (a < .55) T.put(i, "erguvan", -(14 + hash(i, 92) * 10), .9 + a * .5, { y: 5.4, flip: i & 1 }); else if (a < .9) T.put(i, "cinar" + (1 + i % 3), -(16 + hash(i, 93) * 12), 1.1, { y: 6 }); if (hash(i, 94) < .3) T.put(i, "cam", -(30 + hash(i, 95) * 8), 1.1, { y: 15 }); } if (i % 9 === 0) T.put(i, "lamba", 8.8, .8); if (i % 6 === 3 && !sq) T.put(i, "cinar" + (1 + i % 3), 8.3, .62); if (i % 4 === 0) T.put(i, "yali" + (1 + (hash(i, 96) * 3 | 0)), 344 + hash(i, 97) * 8, 1.6, { y: -1.6 }); if (hash(i, 98) < .5) T.put(i, hash(i, 99) < .4 ? "erguvan" : "cinar1", 372 + hash(i, 100) * 40, 2, { y: 12 }); if (hash(i, 101) < .08) T.put(i, "bisiklet", 7.2, .9); }
      for (const i of [34, 40, 46, 60, 72, 136, 142, 150, 164, 172, 268, 276, 284, 312, 320, 350, 358]) T.put(i, "yali" + (1 + i % 3), -18.4, 1, { y: .2 });
      T.put(115, "ortakoy", 34, 1, { y: .2, self: .2 }); T.put(178, "boydan", 150, 1.05, { y: -1.6, self: .2, fog: .5 }); T.put(236, "hisar", -62, 1.15, { y: 2, self: .15, flip: 1 }); T.put(300, "kizkulesi", 120, 1.4, { y: -2.2 }); T.put(204, "lev_hisar", 8.2, .9); T.put(88, "lev_ortakoy", 8.4, .9);
      for (const [i, x, k, f] of [[70, 90, 1.2, 0], [150, 70, 1.2, 1], [214, 120, 1.3, 0], [262, 60, 1.1, 1], [340, 130, 1.3, 0], [392, 70, 1.2, 1]]) T.put(i, "vapur", x, k, { y: -1.9, flip: f, drift: f ? -1.4 : 1.4 }); for (const [i, x] of [[100, 170], [186, 90], [252, 180], [330, 80], [20, 110]]) T.put(i, "gulet", x, 1, { y: -1.8, drift: .5 }); T.put(0, "tak_bogaz", 0);
    }
  },
  kopru: {
    ad: "Boğaz Köprüsü", N: 420, bg0: 980, dist: 105, haze: 1100, fog: 0xf0a88c, sun: [-.3, .5, .9], amb: [.58, .46, .66], lit: [.70, .44, .30], tint: [1.04, .86, .90], night: 1, th: 236, bl: .5, get road() { return T.yolKopru; }, roadLit: [1.12, .94, 1.04],
    A: 50, B: 229, kab(i) { const a = this.A, b = this.B; if (i <= a) return 73 - (a - i) * 1.9; if (i >= b) return 73 - (i - b) * 1.9; return 5 + 68 * ((i - (a + b) / 2) / ((b - a) / 2)) ** 2; },
    curve: i => saw(i, 262, 300, .0022) + saw(i, 306, 340, -.0026) + saw(i, 348, 384, .0022), hill: i => 6 * Math.sin(clamp((i - 20) / 240, 0, 1) * Math.PI) + 4 * saw(i, 270, 400, 1), kara: i => smooth(244, 262, i) * (1 - smooth(404, 419, i)) ,
    prof(i, s) {
      const q = md(i, 420), k = this.kara(q), j = (n, a) => jit(q + 200 * s, n, a), y = lerp(-64, -3, k); return [[RW, 0], [7.4, 0, T.yolKopru], [7.5, .5, T.beton], [10.6, .5, T.beton], [10.7, lerp(-2.4, -.4, k), T.beton], [lerp(11, 24, k), lerp(-2.5, -1, k), T.beton], [lerp(12, 60, k), y + j(1, 6) * k, k > .02 ? T.park : T.denizAksam], [lerp(900, 170, k), y + lerp(0, 14 + j(2, 16), k), k > .02 ? T.ormanKoru : T.denizAksam]];
    },
    rail(i) { return SCENES.kopru.kara(md(i, 420)) > .5 ? [{ x: -7.4, y0: .5, y1: 1, t: T.bariyer }, { x: 7.4, y0: .5, y1: 1, t: T.bariyer }] : [{ x: -7.5, y0: .5, y1: 1, t: T.bariyer }, { x: 7.5, y0: .5, y1: 1, t: T.bariyer }, { x: -10.6, y0: .5, y1: 1.7, t: T.korkuluk }, { x: 10.6, y0: .5, y1: 1.7, t: T.korkuluk }]; },
    lines(i) { i = md(i, 420); if (i < 12 || i > 267) return []; const a = this.kab(i), b = this.kab(i + 1), o = []; for (const s of [-9.2, 9.2]) { if (a > .5 || b > .5) o.push([s, Math.max(a, .5), Math.max(b, .5), .5, 0xd8c8dc]); } return o; }, asky(i) { i = md(i, 420); return i > this.A && i < this.B && i % 2 === 0 ? this.kab(i) : 0; },
    bg: { near: 1400, far: 11000, eye: 72, haze: 5200, ramp: 1.6, sky: skyGrad([[0, 0x2a2468], [.32, 0x6c4494], [.62, 0xe0708c], [.85, 0xffa66c], [1, 0xffdc94]]), paint(S) { sunDisc(S, 490, 128, 13, 0xfffbe0, 0xffd080, 7); clouds(S, 0xffc89c, 0xe07c90, 0x74488c, 23, .55, 14, 128, 1.3); }, h: (x, z, d) => Math.max(0, fbm(x / 2400, z / 2400, 5) * 520 - 190), col: (h, l, x, z) => h < 1 ? H(0xa06888) : hash(x / 30 | 0, z / 30 | 0) < .16 ? H(0xffd090) : ramp(RP([0x4a3468, 0x74507c, 0xa8708c]), l), front(M) { block(M, 190, 143, [0x7c5688, 0x54386c], 1, .3, 60, 26); for (const [x, s] of [[150, 24], [410, 30], [560, 26], [820, 28], [950, 20]]) camiSil(M, x, 146, s, H(0x4c3468), 1); } },
    traf: ["taksi", "dolmus", "sari", "beyaz", "taksi", "lacivert", "gumus"],
    dress(T) {
      T.put(this.A, "kopru", 0, 1, { self: .85, fog: .4 }); T.put(this.B, "kopru", 0, 1, { self: .85, fog: .4 }); T.put(8, "lev_avrupa", 12.6, 1, { y: .5 });
      for (let i = 0; i < T.N; i++) { const k = this.kara(i); if (i % 8 === 0) for (const s of [-1, 1]) T.put(i, "lamba", s * 8.4, .85, { y: .5, flip: s < 0, glow: [.18, .06, 4, 130, 96, 50] }); if (k > .8) { for (const s of [-1, 1]) { const a = hash(i, 110 + s); if (a < .7) T.put(i, "cinar" + (1 + i % 3), s * (20 + hash(i, 112 + s) * 16), 1, { y: -2 }); if (hash(i, 114 + s) < .1) T.put(i, "bayrak", s * 13, 1); } } }
      for (const [i, x, k, f] of [[96, -220, 1.4, 0], [130, 260, 1.4, 1], [180, -150, 1.4, 1], [220, 180, 1.4, 0]]) T.put(i, "vapur", x, k, { y: -65, flip: f }); T.put(170, "kizkulesi", 300, 2, { y: -66 }); T.put(300, "camikucuk", -46, 1.2, { y: 0 }); T.put(360, "camikucuk", 48, 1.2, { y: 0 }); T.put(0, "tak_kopru", 0);
    }
  },
  galata: {
    ad: "Galata", N: 400, bg0: 1280, dist: 100, haze: 620, fog: 0x6a4c8c, sun: [-.6, .7, -.4], amb: [.62, .54, .86], lit: [.36, .26, .30], tint: [.9, .8, 1.0], night: 1, th: 226, bl: .6, get road() { return T.yolGece; }, roadLit: [1.1, 1.02, 1.18], wallL: [.88, .78, .98], wallR: [1.16, .98, 1.02], wallF: [.62, .54, .78], blok: "gece",
    su: i => smooth(130, 134, i) * (1 - smooth(206, 210, i)), curve: i => saw(i, 30, 60, .0026) + saw(i, 66, 96, -.0028) + saw(i, 226, 256, -.0026) + saw(i, 262, 292, .0028) + saw(i, 330, 370, .002), hill: i => 7 * saw(i, 0, 120, 1) + 5 * saw(i, 230, 390, 1) + per(i, 400, 6) * .6 + 2,
    prof(i, s) { const q = md(i, 400), w = this.su(q); return [[RW, 0], [5.8, .18, T.kaldirimtas], [lerp(12, 8.6, w), .2, T.kaldirimtas], [lerp(12.2, 8.7, w), lerp(.2, -4, w), T.beton], [lerp(40, 300, w), lerp(.4, -4, w), w > .02 ? T.denizGece : T.park], [lerp(90, 420, w), lerp(4 + jit(q, s + 3, 5), 6, w), T.park]]; },
    rail: i => SCENES.galata.su(md(i, 400)) > .4 ? [{ x: -8.5, y0: .2, y1: 1.4, t: T.korkuluk, c: [.7, .6, .8] }, { x: 8.5, y0: .2, y1: 1.4, t: T.korkuluk, c: [.7, .6, .8] }] : [{ x: -5.9, y0: .2, y1: 1.05, t: T.kirmizibeyaz }, { x: 5.9, y0: .2, y1: 1.05, t: T.kirmizibeyaz }],
    bg: { near: 1200, far: 8000, eye: 20, haze: 4200, sky: skyGrad([[0, 0x12123c], [.4, 0x34286e], [.72, 0x80458e], [.92, 0xe4787c], [1, 0xffae78]]), paint(S) { for (let i = 0; i < 700; i++) S.set(hash(i, 1) * PW, hash(i, 2) * 170, H(hash(i, 3) > .7 ? 0xfff6e6 : 0x8c80c4)); clouds(S, 0xf49a94, 0x8e5290, 0x443070, 12, .57, 44, 138); }, h: (x, z) => fbm(x / 1500, z / 1500, 5) * 300 - 70, col: (h, l) => ramp(RP([0x2e2456, 0x54407e]), l), front(M) { block(M, 320, 141, [0x58427e, 0x261e4a], 1, .5, 80, 22); for (const [x, s] of [[120, 30], [330, 36], [620, 40], [740, 26], [900, 34]]) camiSil(M, x, 146, s, H(0x3c2c60), 1); } },
    traf: ["taksi", "sari", "taksi", "lacivert", "beyaz", "taksi", "turuncu"],
    dress(T) {
      sehir(T, i => this.su(i) > 0 || BR(i, 126, 214), (i, s) => s < 0 && BR(i, 60, 116) || s > 0 && BR(i, 216, 250) || s < 0 && BR(i, 270, 312), 12.6);
      for (let i = 0; i < T.N; i++) { const w = this.su(i); if (i % 7 === 0) for (const s of [-1, 1]) T.put(i + (s > 0 ? 3 : 0), "lamba", s * 7.9, .85, { flip: s < 0, y: .2, glow: [.18, .06, 5, 120, 88, 40] }); if (!w && i % 2 === 0) for (const s of [-1, 1]) T.put(i, "halk" + md(i + s, 3), s * 9.6, .95, { y: .2 }); if (i % 26 === 12) T.put(i, "bayrak", i & 4 ? -10.6 : 10.6, 1, { y: .2 }); }
      T.put(112, "galata", -36, 1, { self: .75, fog: .3 }); T.put(248, "sultan_g", 76, 1, { self: .72, fog: .3 }); T.put(310, "ayasofya_g", -56, 1, { self: .72, fog: .3 }); T.put(56, "lev_galata", 9.8, .9); T.put(214, "lev_sultan", -9.8, .9); for (const i of [122, 124, 212, 316]) for (const s of [-1, 1]) T.put(i, "kapali", s * 9); for (const [i, x, f] of [[160, 60, 0], [186, -70, 1], [200, 110, 1]]) T.put(i, "vapur", x, 1, { y: -4.4, flip: f, glow: [.5, .6, 18, 60, 44, 20] }); T.put(0, "tak_galata", 0);
    }
  },
  izmir: {
    ad: "İzmir Kordon", N: 400, bg0: 1500, dist: 100, haze: 760, fog: 0xffc49c, sun: [.9, .6, .3], amb: [.60, .52, .62], lit: [.70, .50, .28], tint: [1.08, .93, .86], th: 238, bl: .4, get road() { return T.yolSari; }, roadLit: [1.1, .96, .94], wallL: [1.14, .98, .88], wallR: [1, .9, .9], wallF: [.72, .62, .72], blok: "izmir",
    tepe: i => smooth(232, 250, i) * (1 - smooth(384, 398, i)), curve: i => saw(i, 40, 80, .0018) + saw(i, 90, 126, -.002) + saw(i, 200, 232, .0026) + saw(i, 250, 280, -.003) + saw(i, 286, 318, .003) + saw(i, 340, 374, -.0026), hill: i => 14 * saw(i, 226, 398, 1) + per(i, 400, 4) * .6 + 2,
    prof(i, s) {
      const q = md(i, 400), t = this.tepe(q), j = (k, a) => jit(q + 200 * s, k, a), m = smooth(124, 128, q) * (1 - smooth(152, 156, q));
      if (s > 0) return [[RW, 0], [5.9, .16, t > .4 ? T.cimKuru : T.kordon], [lerp(lerp(15, 46, m), 12, t), lerp(.2, .4 + j(1, 1), t), t > .4 ? T.cimKuru : m > .3 ? T.kordon : T.cim], [lerp(lerp(22, 48, m), 20, t), lerp(.2, -4, t), t > .4 ? T.kirec : T.kordon], [lerp(lerp(22.2, 48.2, m), 40, t), lerp(-1.5, -18, t), T.duvar], [700, lerp(-1.5, -18, t), T.denizAksam]];
      return [[RW, 0], [5.8, .16, t > .4 ? T.cimKuru : T.kaldirimtas], [12.4, lerp(.2, 1 + j(1, 1), t), t > .4 ? T.cimKuru : T.kaldirimtas], [26, lerp(.2, 5 + j(2, 3), t), t > .4 ? T.cimKuru : T.park], [60, lerp(1, 14 + j(3, 6), t), T.cimKuru], [120, lerp(6, 26 + j(4, 12), t), T.maki]];
    },
    rail: i => SCENES.izmir.tepe(md(i, 400)) > .5 ? [{ x: 7.4, y0: 0, y1: .9, t: T.tasduvar }, { x: -7.4, y0: 0, y1: .8, t: T.tasduvar }] : [],
    bg: { near: 1500, far: 9000, eye: 14, haze: 5200, sky: skyGrad([[0, 0x4a64b0], [.35, 0xa088c0], [.65, 0xf49c98], [.88, 0xffc07c], [1, 0xffe8a8]]), paint(S) { sunDisc(S, 800, 124, 14, 0xfffde8, 0xffe090, 7); clouds(S, 0xffe4b4, 0xf8a898, 0xa47cac, 41, .57, 16, 124, 1.3); }, h: (x, z, d) => Math.max(0, ridge(x / 3000, z / 3000, 6) * 900 - 380), col: (h, l, x, z) => h < 1 ? H(0xc48c98) : ramp(RP([0x7c5c88, 0xa87890, 0xdc9c94]), l) },
    traf: ["taksi", "beyaz", "sari", "turuncu", "dolmus", "gumus", "taksi"],
    dress(T) {
      sehir(T, (i, s) => i > 222 || s > 0, () => 0, 12.8);
      for (let i = 0; i < T.N; i++) { const t = this.tepe(i), m = BR(i, 122, 158); if (t < .05) { if (i % 4 === 0) T.put(i, "palmiye", 8.4, .95, { flip: i & 4 }); if (i % 4 === 2) T.put(i, "palmiye", -8.6, .85, { flip: i & 8 }); if (!m && i % 5 === 0) T.put(i, "palmiye", 14, .85); if (i % 3 === 0 && i < 215) T.put(i, "halk" + i % 3, 18.5, .9, { y: .2 }); if (i % 11 === 5) T.put(i, "bayrak", 12, .9); if (hash(i, 131) < .12) T.put(i, "bisiklet", 11, 1); } else { if (hash(i, 132) < .4) T.put(i, "zeytin", (hash(i, 133) < .7 ? -1 : 1) * (12 + hash(i, 134) * 12), .8 + hash(i, 135) * .3, { y: hash(i, 133) < .7 ? 1.4 : 0 }); if (hash(i, 136) < .9) T.put(i, "lavanta", -(8.6 + hash(i, 137) * 6), .8, { y: .3 }); if (hash(i, 138) < .1) T.put(i, "beyazev", -(24 + hash(i, 139) * 10), .9, { y: 4 }); if (hash(i, 140) < .4) T.put(i, "lavanta", 8.8, .7); } }
      T.put(150, "saatkulesi", 24, 1, { y: .2, self: .35 }); T.put(118, "lev_konak", 9.8, .9); T.put(256, "lev_alacati", 10); for (const [i, x, y] of [[276, -26, 5], [288, -34, 6], [300, -24, 5], [336, -28, 5], [350, -38, 7]]) T.put(i, "degirmen", x, 1.1, { y, self: .2 }); for (const [i, x, k, f] of [[50, 90, 1.3, 0], [100, 130, 1, 1], [190, 80, 1.2, 0], [220, 160, 1.2, 1]]) T.put(i, "vapur", x, k, { y: -1.8, flip: f, drift: 1 }); for (const [i, x] of [[30, 60], [80, 110], [128, 90], [176, 130], [212, 70], [270, 160], [320, 130]]) T.put(i, "gulet", x, 1.1, { y: i > 230 ? -18.3 : -1.8, drift: .5 }); T.put(0, "tak_izmir", 0);
    }
  },
  kas: {
    ad: "Kaş, D400", N: 400, bg0: 420, dist: 105, haze: 1000, fog: 0xc4e8f0, sun: [.5, 1.1, -.5], amb: [.56, .62, .74], lit: [.74, .64, .44], tint: [1.1, 1.06, .98], th: 242, bl: .35, get road() { return T.yol; }, roadLit: [1.3, 1.24, 1.14],
    curve: i => saw(i, 16, 44, -.0040) + saw(i, 48, 76, .0042) + saw(i, 96, 124, -.0036) + saw(i, 128, 150, .0036) + saw(i, 190, 218, -.0042) + saw(i, 222, 250, .0044) + saw(i, 300, 334, -.0032) + saw(i, 340, 374, .0030), hill: i => per(i, 400, 3) * 6 + per(i, 400, 7, 1) * 2 + 9, koy: i => smooth(140, 150, i) * (1 - smooth(168, 178, i)),
    prof(i, s) {
      const q = md(i, 400), j = (k, a) => jit(q + 200 * s, k, a), b = this.koy(q);
      if (s > 0) return [[RW, 0], [7, -.1, T.cakil], [14 + j(1, 4), -14, T.kirec], [lerp(20, 22, b) + j(2, 6), lerp(-38, -35, b), T.kirec], [lerp(21, 48, b) + j(2, 6), lerp(-38, -38.4, b), T.plaj], [lerp(70, 90, b) + j(3, 20), -38.5, T.turkuaz], [900, -38.5, T.deniz]];
      return [[RW, 0], [6.6, 0, T.cakil], [7.6, .5, T.cakil], [9.5 + j(1, 2), 8 + j(1, 4), T.kirec], [15 + j(2, 5), 16 + j(2, 6), T.maki], [20 + j(3, 5), 30 + j(3, 6), T.kirec], [44, 52 + j(4, 14), T.maki], [90, 100 + j(5, 30), T.maki]];
    },
    rail: i => [{ x: 6.2, y0: 0, y1: .85, t: T.tasduvar }],
    bg: { near: 1500, far: 9000, eye: 44, haze: 7000, sky: skyGrad([[0, 0x1470cc], [.5, 0x50b0e8], [1, 0xd4f0f4]]), paint(S) { clouds(S, 0xffffff, 0xe8f4fa, 0xacd0e8, 51, .59, 40, 124, 1.1); }, h: (x, z, d) => Math.max(0, ridge(x / 2100, z / 2100, 7) * 900 - 420), col: (h, l, x, z) => h < 1 ? H(0x3490c4) : ramp(RP([0x4e6a74, 0x7c9484, 0xc4c0a0, 0xecdcbc]), l) },
    traf: ["beyaz", "dolmus", "sari", "turkuaz", "kamyon", "gumus", "turuncu"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { const vil = BR(i, 255, 298), b = this.koy(i); if (hash(i, 151) < .5) T.put(i, "cam", -(18 + hash(i, 152) * 8), .7 + hash(i, 153) * .3, { y: 20 }); if (hash(i, 154) < .3) T.put(i, "selvi", -(30 + hash(i, 155) * 10), .9, { y: 36 }); if (hash(i, 156) < .45) T.put(i, "cali", -7.8, .6, { y: .3 }); if (hash(i, 157) < .16) T.put(i, "begonvil", 7.4, .7, { y: -.2 }); if (hash(i, 158) < .3 && b < .1) T.put(i, "cam", 13 + hash(i, 159) * 3, .6, { y: -14 }); if (vil && i % 7 === 0) T.put(i, "beyazev", -16.4, .95, { y: .4 }); if (vil && i % 7 === 3) T.put(i, "begonvil", -9.4, 1.3, { y: .3 }); if (b > .5 && i % 2) T.put(i, "halk" + i % 3, 34, .7, { y: -36.6 }); }
      T.put(132, "lev_kaputas", 9.6); T.put(20, "lev_kas", 9); for (const [i, x, k, f] of [[60, 90, 1.2, 0], [92, 150, 1.3, 1], [150, 110, 1.2, 0], [172, 200, 1.3, 1], [236, 120, 1.2, 0], [290, 90, 1.2, 1], [360, 160, 1.3, 0]]) T.put(i, "gulet", x, k, { y: -39, flip: f, drift: f ? -.6 : .6 }); T.put(0, "tak_kas", 0);
      for (const [a, b, d] of [[18, 44, -1], [50, 74, 1], [98, 122, -1], [130, 148, 1], [192, 216, -1], [224, 248, 1], [302, 332, -1]]) for (let i = a; i < b; i += 4) T.put(i, "viraj" + d, d > 0 ? -7 : 7.3);
    }
  },
  kapadokya: {
    ad: "Kapadokya", N: 360, bg0: 940, dist: 100, haze: 560, fog: 0xf8c8b0, sun: [-1, .7, -.3], amb: [.60, .50, .68], lit: [.68, .54, .32], tint: [1.04, .95, .92], th: 240, bl: .35, get road() { return T.yolSari; }, roadLit: [1.1, 1, 1],
    curve: i => saw(i, 30, 70, .002) + saw(i, 84, 130, -.0026) + saw(i, 160, 200, .0028) + saw(i, 214, 240, -.003) + saw(i, 270, 330, .0018), hill: i => per(i, 360, 3) * 7 + per(i, 360, 6, 1) * 3 + 10,
    prof(i, s) { const j = (k, a) => jit(md(i, 360) + 200 * s, k, a, .22), v = smooth(.2, .9, per(i, 360, 3, s)); return [[RW, 0], [7, 0, T.cimKuru], [12, .3 + j(1, 1), T.kum], [20, 1.4 + v * 4 + j(2, 3), T.kum], [30 + j(3, 6), 3 + v * 14 + j(3, 5), T.tuf], [44, 6 + v * 17 + j(4, 8), T.tuf], [90, 8 + v * 20 + j(5, 12), T.kum], [170, 16 + j(6, 24), T.kum]]; },
    bg: { near: 420, far: 6500, eye: 50, haze: 3000, sky: skyGrad([[0, 0x4468b8], [.4, 0x9890cc], [.72, 0xf4a4a8], [1, 0xffe0b0]]), paint(S) { sunDisc(S, 440, 118, 12, 0xfffbe8, 0xffe49a); clouds(S, 0xffecd0, 0xf8b8b0, 0xa88cbc, 21, .59, 20, 116); }, h: (x, z, d) => { const r = ridge(x / 1300, z / 1300, 7) * 420, t = Math.floor(r / 70) * 70 + smooth(0, 1, (r % 70) / 70 * 1.6) * 70, e = Math.max(0, 1 - Math.hypot(x - 5000 + 1050, z - 5000 + 5300) / 2100); return t - 150 + e * e * 1500; }, col: (h, l) => h > 620 ? ramp(RP([0x9c98cc, 0xffffff]), l) : ramp(RP([0x74547a, 0xb07484, 0xe8a488, 0xffdcb0]), l) },
    traf: ["sari", "dolmus", "beyaz", "gumus", "lacivert", "turkuaz", "dolmus"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { const s = hash(i, 60) < .5 ? -1 : 1, a = hash(i, 61); if (a < .42) T.put(i, "peri" + (1 + i % 3), s * (14 + hash(i, 62) * 18), .8 + hash(i, 63) * .7, { flip: i & 1 }); if (hash(i, 64) < .4) T.put(i, "calikuru", -s * (8 + hash(i, 65) * 6), .8); if (hash(i, 66) < .14) T.put(i, "kavak", s * (9.8 + hash(i, 67) * 3), .9); if (i % 12 === 4) T.put(i, "balon" + (1 + (i / 12 | 0) % 3), (hash(i, 68) - .5) * 160, 1.1 + hash(i, 70) * .4, { y: 26 + hash(i, 69) * 56, sway: .5, self: .3 }); }
      T.put(20, "lev_goreme", 9.8); T.put(0, "tak_kapadokya", 0);
    }
  },
  ankara: {
    ad: "Ankara", N: 420, bg0: 1280, dist: 105, haze: 600, fog: 0x6a4a86, sun: [-.5, .8, -.5], amb: [.62, .56, .86], lit: [.3, .24, .3], tint: [.92, .82, 1.0], night: 1, th: 226, bl: .6, get road() { return T.yolGece; }, roadLit: [1.1, 1.02, 1.18], wallL: [.88, .78, .98], wallR: [1.16, .98, 1.02], wallF: [.62, .54, .78], blok: "gece",
    curve: i => saw(i, 92, 116, -.0024) + saw(i, 118, 146, .0026) + saw(i, 210, 244, .0024) + saw(i, 252, 282, -.0026) + saw(i, 360, 396, .002), hill: i => per(i, 420, 3) * 5 + per(i, 420, 5, .6) * 2 + 7,
    prof(i, s) { return [[RW, 0], [5.8, .18, T.kaldirimtas], [13, .2, T.kaldirimtas], [15, .2, T.park], [40, .4, T.park], [90, 4 + noise(i * .2, s) * 6, T.park]]; },
    rail: i => { const q = md(i, 420), t = q < 92 || BR(q, 146, 212) || q > 284 ? T.kirmizibeyaz : T.sari, y = t === T.sari ? .6 : .2; return [{ x: -5.9, y0: y, y1: 1.05, t }, { x: 5.9, y0: y, y1: 1.05, t }]; },
    bg: { near: 1100, far: 7000, eye: 40, haze: 3800, sky: skyGrad([[0, 0x14123c], [.4, 0x3a2a72], [.72, 0x8a4a92], [.92, 0xe87c84], [1, 0xffb07c]]), paint(S) { for (let i = 0; i < 700; i++) S.set(hash(i, 1) * PW, hash(i, 2) * 170, H(hash(i, 3) > .7 ? 0xfff6e6 : 0x8c80c4)); clouds(S, 0xf49a94, 0x9a5694, 0x4c347a, 12, .57, 44, 136); sunDisc(S, 700, 34, 6, 0xfff6e6, 0xb8a0e8); }, h: (x, z) => fbm(x / 1500, z / 1500, 5) * 420 - 90, col: (h, l) => ramp(RP([0x342858, 0x6a5090]), l), front(M) { block(M, 330, 141, [0x54407e, 0x241c48], 1, .5, 90, 60); } },
    traf: ["sari", "lacivert", "beyaz", "turuncu", "turkuaz", "gumus", "yesil"],
    dress(T) {
      sehir(T, () => 0, (i, s) => s > 0 && BR(i, 4, 92) || s < 0 && BR(i, 148, 200) || s > 0 && BR(i, 286, 344), 15);
      for (let i = 0; i < T.N; i++) { if (i % 7 === 0) for (const s of [-1, 1]) T.put(i + (s > 0 ? 3 : 0), "lamba", s * 8.2, 1, { flip: s < 0, glow: [.18, .06, 5, 120, 88, 40] }); const pack = i < 90 || BR(i, 146, 214) || i > 284; if (pack && i % 2 === 0) for (const s of [-1, 1]) T.put(i, "halk" + md(i + s, 3), s * 9.8, 1, { y: .2 }); if (hash(i, 51) < .3 && !(BR(i, 150, 194) && !(i & 1))) T.put(i, "gece1", (i & 1 ? 1 : -1) * 13.4, .7, { y: .2 }); if (i % 24 === 12) T.put(i, "bayrak", i & 8 ? -11.6 : 11.6, 1, { y: .2 }); }
      T.put(86, "atakule", 27, .72, { self: .72, fog: .15 }); T.put(194, "anitkabir", -78, 1, { self: .8, fog: .2 }); T.put(340, "ankarakalesi", 66, 1, { self: .2, fog: .4 }); for (const i of [92, 96, 214, 218, 282]) for (const s of [-1, 1]) T.put(i, "kapali", s * 9.4, 1, { y: .2 }); T.put(30, "lev_atakule", -11, 1, { y: .2 }); T.put(142, "lev_anitkabir", 10.4, 1, { y: .2 }); T.put(284, "lev_akale", -11, 1, { y: .2 }); T.put(0, "tak_ankara", 0);
    }
  },
  eymir: {
    ad: "Eymir Gölü", N: 360, bg0: 700, dist: 95, haze: 520, fog: 0xf4d4a4, sun: [-.9, .6, -.3], amb: [.58, .50, .56], lit: [.74, .56, .32], tint: [1.08, .98, .88], th: 240, bl: .35, get road() { return T.yolSari; }, roadLit: [1.08, .98, .9],
    curve: i => saw(i, 18, 56, .0028) + saw(i, 64, 100, -.003) + saw(i, 120, 156, .003) + saw(i, 166, 200, -.0028) + saw(i, 226, 262, .003) + saw(i, 270, 310, -.0028) + saw(i, 320, 350, .0024), hill: i => per(i, 360, 4) * 2.4 + 5,
    prof(i, s) { const q = md(i, 360), j = (k, a) => jit(q + 200 * s, k, a); if (s > 0) return [[RW, 0], [7, 0, T.cimKuru], [10.6 + j(1, 1), -1.5, T.cimKuru], [150 + j(2, 30), -1.6, T.golkoyu], [160, .6, T.cimKuru], [210 + j(3, 20), 26 + j(3, 14), T.step], [330, 66 + j(4, 40), T.step]]; return [[RW, 0], [6.8, 0, T.cimKuru], [9 + j(1, 1.4), 1.4, T.kirmiziTas], [20 + j(2, 4), 6 + j(2, 3), T.step], [44, 20 + j(3, 8), T.step], [100, 50 + j(4, 20), T.step]]; },
    rail: () => [],
    bg: { near: 700, far: 6500, eye: 30, haze: 3600, sky: skyGrad([[0, 0x4a86c4], [.5, 0xa4c4d4], [.85, 0xfcdca8], [1, 0xffe8b8]]), paint(S) { sunDisc(S, 400, 120, 11, 0xfffbe8, 0xffe4a0, 8); clouds(S, 0xffffff, 0xfcdcc0, 0xc0a8b4, 61, .57, 14, 118, 1.3); }, h: (x, z) => fbm(x / 1300, z / 1300, 7) * 520 - 130, col: (h, l) => ramp(RP([0x74604c, 0xa88c58, 0xd8b878, 0xf4dca4]), l), front(M) { block(M, 40, 141, [0xe0ccb4, 0xd0b8a4], 0, 0, 100, 10); } },
    traf: ["beyaz", "gumus", "sari", "turkuaz", "turuncu", "yesil", "lacivert"],
    dress(T) {
      for (let i = 0; i < T.N; i++) { if (i % 2 === 0) T.put(i, hash(i, 161) < .7 ? "kavaksari" : "kavak", -(10 + hash(i, 162) * 3), .9 + hash(i, 163) * .3, { y: 1.2 }); if (hash(i, 164) < .4) T.put(i, "cam", -(18 + hash(i, 165) * 12), .8, { y: 5 }); if (hash(i, 166) < .2) T.put(i, "kayin" + (1 + i % 4), 9, .7, { y: -.4 }); if (hash(i, 167) < .6) T.put(i, "caliguz", 9.8, .7, { y: -1.2 }); if (hash(i, 168) < .5) T.put(i, hash(i, 169) < .5 ? "kavaksari" : "cam", 162 + hash(i, 170) * 24, 1.5, { y: 1 }); if (hash(i, 171) < .12) T.put(i, "bisiklet", -6.6, .9, { flip: 1 }); if (hash(i, 172) < .3) T.put(i, "calikuru", -7.6, .6, { y: .2 }); }
      T.put(16, "lev_eymir", 9.6); T.put(110, "iskele", 20, 1.1, { y: -1.7 }); T.put(214, "iskele", 20, 1.1, { y: -1.7 }); T.put(160, "kulube", -17, 1, { y: 3 }); T.put(0, "tak_eymir", 0);
    }
  }
};
// cadde boyunca bina sıraları
function sehir(T, yok, bos, x0) { const N = T.N; let id = 0; for (const s of [-1, 1]) for (let i = 2; i < N - 4;) { const n = 3 + (hash(i, s + 7) * 4 | 0); let bad = 0; for (let k = 0; k < n; k++) if (yok(i + k, s) || bos(i + k, s)) bad = 1; if (bad || hash(i, s + 90) < .06) { i += 1; continue; } const b = { i0: i, side: s, x: x0 + hash(i, s + 3) * 2, d: 16, h: (3 + (hash(i, s + 5) * 5 | 0)) * 3, k: id++ % 4 }; for (let k = 0; k < n; k++) T.blocks[(i + k) % N].push(b); i += n + (hash(i, 11 + s) < .3 ? 1 : 0); } for (const L of T.blocks) for (const b of L) if (!b.t) b.t = FC(T.S.blok)[b.k]; }
const TUR = ["kanyon", "arhavi", "coruh", "yedigoller", "bogaz", "kopru", "galata", "izmir", "kas", "kapadokya", "ankara", "eymir"];
// ---- mola yeri ve radar: her pistte bir istasyon cebi (sağ kenar genişler) ve bir radar direği
const YERLER = { kanyon: [212, 60], arhavi: [94, 300], coruh: [84, 270], yedigoller: [88, 280], bogaz: [228, 60], kopru: [378, 150], galata: [296, 120], izmir: [146, 340], kas: [256, 90], kapadokya: [329, 150], ankara: [292, 60], eymir: [198, 330] }, CEP = 8.6;
for (const n in SCENES) {
  const S = SCENES[n], [a, r] = YERLER[n], prof = S.prof, rail = S.rail, dress = S.dress, N = S.N, en = i => smooth(a, a + 4, md(i, N)) * (1 - smooth(a + 24, a + 28, md(i, N)));
  S.ist = a; S.radar = r; S.cep = i => CEP * en(i);
  S.prof = function (i, s) { const P = prof.call(this, i, s); if (s < 0) return P; const g = RW + .02 + CEP * en(i); return [P[0], [g, .01, T.beton], ...P.slice(1).map((q, k) => [Math.max(q[0], g + (g > RW + .1 ? .4 + k * .3 : 0)), q[1], q[2]])]; };
  if (rail) S.rail = function (i) { const R = rail.call(this, i), g = CEP * en(i); return g > .1 ? R.filter(q => q.x < 0) : R; };
  S.dress = function (T) {
    if (dress) dress.call(this, T);
    for (let i = a - 1; i < a + 32; i++) { const k = md(i, N); T.items[k] = T.items[k].filter(o => o.x < 0 || o.x - o.w / 2 > 26 || o.y > 4); T.blocks[k] = T.blocks[k].filter(b => b.side < 0); }
    const bos = (i, x) => { for (let k = -2; k <= 3; k++) { const j = md(i + k, N); T.items[j] = T.items[j].filter(o => o.w > 12 || Math.abs(o.x - x) > 3); } };
    T.put(a + 21, "istasyon", 14.9, 1); T.put(a + 25, "cayci", 7.2); for (const [d, ad] of [[-66, "lev_benzin"], [-14, "lev_benzin2"]]) { bos(a + d, 8); T.put(a + d, ad, 8, 1.15); }
    bos(r - 34, 8); T.put(r - 34, "lev_radar", 8, 1.15); bos(r, 7.4); T.put(r, "radar", 7.4, 1.1);
  };
}
