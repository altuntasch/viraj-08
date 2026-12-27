// Beş pist: arazi kesiti, ışık, hava, yol kenarı
"use strict";
const DEFPAL = [0x0b0a10, 0xfff6e6, 0x8a8a96, 0x3a3a46, 0xd8202c, 0x8a1226, 0xff7a1c, 0xffd23c, 0x2456c8, 0x17a5a0];
const TX = {
  asfalt: roadTex(H(0x5c5864), H(0xf4ead4)), asfaltIslak: roadTex(H(0x4c5a62), H(0xe6f0ea), 1), asfaltGece: roadTex(H(0x4a4664), H(0xf0e2d0)), asfaltSari: roadTex(H(0x7a6a74), H(0xfff2d4)),
  cakil: grain(8, H(0x8a6a54), H(0xd8b088), 32, 1), kaya: rockTex(H(0xc87e54), H(0xf0bc84), H(0xffdca4), .55), kaya2: rockTex(H(0xb06e50), H(0xe0a470), H(0xf6cc96), .4, 20), kayaGri: rockTex(H(0x7e7870), H(0xb8ae9c), H(0xdcd0b8), .25, 40),
  dere: (() => { const t = new Tex(14, (x, y, s) => { const n = tnoise(x, y * 2, s, 16, 60) * .6 + tnoise(x, y, s, 8, 61) * .5; return n > .74 ? H(0xeafcf4) : mix(H(0x1c7a86), H(0x62d0c4), clamp(n * 1.4 - .2, 0, 1)); }); t.flow = .25; return t; })(),
  gol: (() => { const t = new Tex(70, (x, y, s) => { const n = tnoise(x * 3, y, s, 16, 62) * .5 + tnoise(x, y, s, 8, 63) * .5; return n > .7 ? H(0x9cecdc) : mix(H(0x128a94), H(0x3cc0b4), n); }); t.flow = .02; return t; })(),
  cim: grain(9, H(0x2f6a2a), H(0x7eb83c), 16, 3), orman: new Tex(26, (x, y, s) => { const n = tnoise(x, y, s, 16, 8), m = tnoise(x, y + 2, s, 16, 8), l = clamp((n - m) * 3 + .5 + (tnoise(x, y, s, 32, 9) - .5) * .5, 0, 1); return l > .62 ? H(0x5c9c3a) : l > .4 ? H(0x2f6e38) : H(0x143c2c); }),
  cay: new Tex(9, (x, y, s) => { const v = (y + tnoise(x, 0, s, 4, 12) * 5) % 16, n = hash(x, y); if (v < 3.2) return n > .5 ? H(0x24482a) : H(0x3a5a2e); return v > 11 ? (n > .3 ? H(0xb4e04c) : H(0x7ec03a)) : v > 7 ? (n > .4 ? H(0x5ca832) : H(0x7ec03a)) : (n > .5 ? H(0x3a8230) : H(0x2f6a2a)); }),
  beton: grain(6, H(0xa8a298), H(0xd0c8b8), 16, 6), tunel: new Tex(6, (x, y, s) => shade(H(0xb4a898), x < 3 ? .7 : .9 + hash(x, y) * .14)),
  bariyer: new Tex(4, (x, y, s) => (x % 32) < 3 ? H(0x6e707c) : H(0xd8dce0)), kirmizibeyaz: new Tex(6, (x) => x < 32 ? H(0xd8202c) : H(0xfff6e6)), sari: new Tex(6, (x) => (x % 32) < 3 ? H(0x8a6a1c) : H(0xffd23c)),
  kaldirim: new Tex(4, (x, y) => x % 16 === 0 || y % 16 === 0 ? H(0x6a6278) : H(0x9a90a4)), park: grain(12, H(0x2a4a44), H(0x4a7a54), 16, 9), kum: new Tex(18, (x, y, s) => { const n = tnoise(x, y, s, 8, 14), w = tnoise(x, y, s, 32, 15); return mix(H(0xc88a70), H(0xf6cc9c), clamp(n * .7 + w * .5 - .1, 0, 1)); }), tuf: rockTex(H(0xe0a080), H(0xffdcb0), H(0xfff0d0), .7, 60), ot: grain(9, H(0xa89048), H(0xe0c468), 32, 16)
};
const FC = [facade(H(0x8a6a84), H(0x2a2444), H(0xffd87a), .42, 1), facade(H(0xa8808a), H(0x2e2848), H(0xffc45a), .36, 2), facade(H(0x6e6490), H(0x221e40), H(0xffe49a), .5, 3), facade(H(0x9a7478), H(0x30284a), H(0xffb84a), .3, 4)];
const SP = {}; const spr = (k, f) => SP[k] || (SP[k] = f());
const saw = (i, a, b, h) => i > a && i < b ? h * Math.sin((i - a) / (b - a) * Math.PI) : 0; // tek viraj
const per = (i, N, k, p = 0) => Math.sin(i / N * Math.PI * 2 * k + p);
const skyGrad = st => (x, t) => { let i = 0; while (i < st.length - 2 && t > st[i + 1][0]) i++; const a = st[i], b = st[i + 1]; return mix(H(a[1]), H(b[1]), clamp((t - a[0]) / (b[0] - a[0]), 0, 1)); };
const clouds = (S, c1, c2, c3, o, th = .56, y0 = 8, y1 = 120) => { for (let y = y0; y < y1; y++) for (let x = 0; x < PW; x++) { const wx = Math.min(x, PW - x) / 90, py = y / 16, f = (a, b) => { const t = clamp((x - PW + 120) / 120, 0, 1); return lerp(fbm(a, b, 5), fbm(a - PW / 46, b, 5), t); }, n = f(x / 46, py + o), e = th + Math.abs((y - (y0 + y1) / 2) / (y1 - y0)) * .22; if (n > e) { const u = f((x - 5) / 46, (y - 4) / 16 + o), l = clamp((n - u) * 5 + .45, 0, 1), c = l > .55 ? c1 : l > .35 ? c2 : c3; S.set(x, y, mix(S.get(x, y), H(c), clamp((n - e) * 11, 0, .95))); } } };
const sunDisc = (S, x, y, r, c, g) => { for (let j = -r * 5; j < r * 5; j++) for (let i = -r * 5; i < r * 5; i++) { const d = Math.hypot(i, j) / r, X = (x + i + PW) % PW, Y = y + j; if (Y < 0 || Y >= PH) continue; if (d < 1) S.set(X, Y, H(c)); else if (d < 5) S.set(X, Y, mix(S.get(X, Y), H(g), .75 * (1 - d / 5) ** 2)); } };

const SCENES = {
  kanyon: {
    bg0: 505, N: 400, dist: 90, haze: 330, fog: 0xf0a878, sun: [-1, .75, -.25], amb: [.46, .36, .52], lit: [.95, .8, .55], tint: [1, .86, .8], road: TX.asfalt, roadLit: [1.02, .88, .88],
    curve: i => (saw(i, 24, 62, .0026) + saw(i, 75, 105, -.0036) + saw(i, 118, 170, .0028) + saw(i, 178, 200, -.003) + saw(i, 262, 300, -.0032) + saw(i, 310, 335, .0036) + saw(i, 345, 385, -.0022)) , hill: i => per(i, 400, 3) * 5 + per(i, 400, 5, 1) * 2.4 + 8,
    open: i => smooth(196, 216, i) * (1 - smooth(252, 268, i)),
    prof(i, s) {
      const o = this.open(i), j = (k, f, a) => (noise(((i % 400) + 400) % 400 * f + 50 * s, k * 7.7) - .5) * a, tight = 1 - .22 * smooth(.6, 1, per(i, 400, 6)), h = (1 - .72 * o), w = x => x * tight * (1 + o * 1.5);
      if (s > 0) return [[RW, 0], [6.4, 0, TX.cakil], [7.4, -1.5, TX.kayaGri], [w(13.5), -1.5, TX.dere], [w(15.5) + j(1, .5, 3), 3 + j(1, .7, 3), TX.kayaGri], [w(17) + j(2, .4, 6), 17 * h, TX.kaya], [w(22) + j(3, .35, 8), 21 * h, TX.kaya2], [w(23) + j(4, .3, 8), 48 * h, TX.kaya], [w(31) + j(5, .3, 9), 84 * h, TX.kaya], [w(46), 104 * h, TX.kaya2]];
      return [[RW, 0], [6.8, .1, TX.cakil], [8.4 + j(1, .6, 1.5), 1.2, TX.cakil], [w(10.5) + j(2, .5, 3), 6, TX.kaya2], [w(12) + j(3, .4, 5), 20 * h, TX.kaya], [w(16.5) + j(4, .35, 6), 24 * h, TX.kaya2], [w(17) + j(5, .3, 7), 52 * h, TX.kaya], [w(25) + j(6, .3, 9), 86 * h, TX.kaya], [w(40), 108 * h, TX.kaya2]];
    },
    shadow: (i, s, y) => s < 0 ? 1 : .35 + .65 * smooth(2, 34, y),
    rail: i => (i % 400 > 60 && i % 400 < 130) || i % 400 > 262 ? [{ x: 5.9, y0: .35, y1: .8, t: TX.bariyer }] : [],
    bg: { near: 260, far: 5200, eye: 40, haze: 2600, sky: skyGrad([[0, 0x3a3f8c], [.35, 0x8a62a4], [.65, 0xf08a78], [.88, 0xffc078], [1, 0xffdc9c]]), paint(S) { sunDisc(S, 490, 96, 11, 0xfff6d8, 0xffe08a); clouds(S, 0xffe0a8, 0xf49c84, 0xa8648c, 3, .58, 10, 104); }, h: (x, z, d) => ridge(x / 1500, z / 1500, 6) ** 2 * 860 - 60 + smooth(1200, 3800, d) * 160, col: (h, l) => H(l > .62 ? 0xe89a80 : l > .5 ? 0xb06a72 : l > .38 ? 0x7c4c74 : 0x4c3868) },
    dress(T) {
      const N = T.N, B = i => spr("bk" + i, () => boulder(i)), bu = i => spr("bkb" + i, () => bush(i, 0x4a4a2c, 0x7e8a3a, 0xc8c25a)), tr = i => spr("bkt" + i, () => spruce(i + 5, 0x2e3a34, 0x4e6a3c, 0xa8a850));
      for (let i = 0; i < N; i++) { const r = hash(i, 1), o = this.open(i); if (r < .3) T.put(i, bu(i % 3), -(7.4 + hash(i, 2) * 2), 2.4 + r * 3, { y: .4 }); else if (r < .38) T.put(i, B(i % 3), -(8 + hash(i, 3)), 2.6, { y: .5 }); if (r > .8) T.put(i, B(i % 3), 8.2 + hash(i, 4) * 4, 1.4 + hash(i, 5) * 1.6, { y: -1.5 }); if (o > .5 && hash(i, 6) < .5) T.put(i, tr(i % 3), (hash(i, 7) < .5 ? -1 : 1) * (16 + hash(i, 8) * 12), 4.6, { y: hash(i, 7) < .5 ? 4 : 0 }); if (o < .1 && hash(i, 9) < .16) T.put(i, bu(i % 3), (hash(i, 10) < .5 ? -15.5 : 19), 4, { y: hash(i, 10) < .5 ? 22 : 19 }); }
      for (const [a, b, d] of [[24, 58, 1], [78, 102, -1], [122, 164, 1], [266, 296, -1], [312, 332, 1]]) for (let i = a; i < b; i += 5) T.put(i, spr("ch" + d, () => chevron(d)), d > 0 ? -6.6 : 6.6, 1.7);
      T.put(12, spr("s1", () => sign(["CEHENNEM DERESİ", "KANYONU"])), 9.6, 6.4, { y: 0 }); T.put(190, spr("s2", () => sign(["ARDANUÇ", "GEVHERNİK KALESİ"])), 9.8, 6.4); T.put(246, spr("kale", castleRock), -60, 112, { y: 4, self: .9, fog: .3 }); T.put(0, spr("gA", () => gantry("ARTVİN GP")), 0, 15);
      for (let i = 214; i < 250; i += 9) T.put(i, spr("ev" + (i & 1), () => house(i & 1)), 24 + i % 7, 9);
    }
  },
  arhavi: {
    bg0: 300, N: 360, dist: 95, haze: 240, fog: 0xb4ccc4, sun: [-.6, 1, -.4], amb: [.62, .72, .74], lit: [.42, .44, .36], tint: [.86, .96, .9], road: TX.asfaltIslak, roadLit: [1, 1.04, 1.06], rain: 1,
    curve: i => saw(i, 14, 50, -.0026) + saw(i, 58, 92, .0032) + saw(i, 130, 166, -.0034) + saw(i, 176, 206, .003) + saw(i, 214, 240, -.003) + saw(i, 262, 300, .0028) + saw(i, 306, 340, -.0024), hill: i => per(i, 360, 4) * 4 + per(i, 360, 7, 2) * 1.6 + 6,
    prof(i, s) {
      const j = (k, a) => (noise(i * .3 + 80 * s, k * 5.1) - .5) * a, t = i % 360 > 170 && i % 360 < 330 ? 1 : 0;
      if (s > 0) return [[RW, 0], [6.6, 0, TX.cim], [9, -3.4, TX.kayaGri], [27 + j(1, 3), -3.6, TX.dere], [30 + j(2, 3), -.5, TX.kayaGri], [38, 6 + j(3, 4), TX.cim], [58 + j(4, 9), 28 + j(4, 12), TX.orman], [96, 74 + j(5, 30), TX.orman]];
      return [[RW, 0], [6.4, 0, TX.cim], [7.2, .3, TX.cim], [8, 1.9, TX.kayaGri], [17 + j(2, 2), 6.4, TX.cay], [18, 8.2, TX.cay], [30 + j(3, 5), 15 + j(3, 3), TX.cay], [48 + j(4, 6), 34 + j(4, 9), t ? TX.cay : TX.orman], [84, 78 + j(5, 30), TX.orman]];
    },
    rail: i => [{ x: 6, y0: .35, y1: .8, t: TX.bariyer }],
    bg: { near: 240, far: 4200, eye: 20, haze: 1100, sky: skyGrad([[0, 0x6e8a9c], [.5, 0x9cb8bc], [1, 0xd4e4d8]]), paint(S) { clouds(S, 0xe4f0ea, 0xb8ccca, 0x8aa4ac, 8, .44, 0, 128); }, h: (x, z) => ridge(x / 900, z / 900, 6) ** 1.8 * 760 - 40, col: (h, l, x, z) => H(l > .58 ? 0x7cac4e : l > .46 ? 0x3e7a44 : 0x1c4a3c), front(M) { for (let x = 0; x < PW; x++) for (const [y0, k] of [[104, 1], [122, 2]]) { const a = fbm(Math.abs(x - 512) / 40 + k * 20, k, 4), y = y0 + (a - .5) * 34, h = 5 + a * 9; for (let j = -h; j < h; j++) { const p = (y + j | 0) * PW + x, c = M.d[p]; if (c) M.d[p] = mix(c, H(0xdcebe2), .82 * (1 - Math.abs(j) / h)); } } } },
    dress(T) {
      const N = T.N, L = i => spr("al" + i, () => leafy(i + 1)), P = i => spr("as" + i, () => spruce(i, 0x143c30, 0x2c6c40, 0x6aa84c)), Bz = i => spr("ab" + i, () => bush(i, 0x1c4a26, 0x3f8f2e, 0xa4d848));
      for (let i = 0; i < N; i++) { const br = i > 96 && i < 128, a = hash(i, 21); if (a < .3) T.put(i, L(i % 4), -(19 + hash(i, 22) * 8), 7 + a * 8, { y: 8.6 }); if (hash(i, 23) < .7) T.put(i, P(i % 4), -(34 + hash(i, 24) * 12), 7, { y: 20 }); if (hash(i, 25) < .5) T.put(i, Bz(i % 3), -6.9, 2.2, { y: 0 }); if (!br && hash(i, 26) < .55) T.put(i, hash(i, 27) < .5 ? L(i % 4) : P(i % 4), 33 + hash(i, 28) * 6, 9, { y: 1.4 }); if (hash(i, 31) < .25) T.put(i, spr("abo" + i % 3, () => boulder(i % 3, 0x3e4a48, 0x7a8880, 0xb8c4b4)), 11 + hash(i, 29) * 13, 2.6, { y: -3.7 }); if (hash(i, 33) < .08) T.put(i, spr("pick", picker), -(11 + hash(i, 34) * 3), 1.7, { y: 4 }); }
      T.put(112, spr("kopru", ciftekopru), 22.5, 42, { y: -3.8, self: .3, fog: .45 }); T.put(76, spr("s3", () => sign(["ÇİFTE KÖPRÜ", "ORTACALAR"])), 8.8, 5); T.put(60, spr("ev0", () => house(0)), -14, 9, { y: 5 }); T.put(140, spr("ev1", () => house(1)), -15, 9, { y: 5.4 }); T.put(168, spr("selale", waterfall), 39, 15, { y: 0 }); T.put(230, spr("cami", mosque), -22, 14, { y: 8 }); T.put(290, spr("selale", waterfall), 40, 15, { y: 0 }); T.put(330, spr("ev0", () => house(0)), -15, 9, { y: 5 }); T.put(0, spr("gB", () => gantry("ARHAVİ", 0x2f7040)), 0, 15);
      for (const [a, b, d] of [[18, 46, -1], [62, 90, 1], [134, 162, -1], [180, 202, 1], [266, 296, 1]]) for (let i = a; i < b; i += 5) T.put(i, spr("ch" + d, () => chevron(d)), d > 0 ? -6.5 : 6.9, 1.6);
    }
  },
  coruh: {
    bg0: 200, N: 420, dist: 105, haze: 620, fog: 0xb8dce0, sun: [.75, .9, -.5], amb: [.5, .56, .72], lit: [.72, .62, .42], tint: [1, .98, .92], road: TX.asfalt, roadLit: [1.18, 1.12, 1.02],
    tun: i => { i = (i % 420 + 420) % 420; return i > 176 && i < 226; }, dark(i) { return this.tun(i) ? .5 : 1; },
    curve: i => saw(i, 20, 46, -.0042) + saw(i, 50, 78, .0044) + saw(i, 120, 160, -.0022) + saw(i, 186, 220, .002) + saw(i, 236, 262, -.0046) + saw(i, 266, 294, .0046) + saw(i, 298, 326, -.0044) + saw(i, 350, 400, .0024), hill: i => per(i, 420, 2) * 9 + per(i, 420, 5, 1) * 3 + 12,
    prof(i, s) {
      const q = (i % 420 + 420) % 420, j = (k, a) => (noise(q * .3 + 60 * s, k * 4.3) - .5) * a, lake = smooth(170, 178, q) * (1 - smooth(398, 419, q)), y = lerp(-62, -20, lake);
      if (this.tun(i)) return s > 0 ? [[RW, 0], [6.2, .2, TX.beton], [6.3, 2.6, TX.tunel], [5.6, 4.6, TX.tunel], [3.4, 6, TX.tunel], [0, 6.5, TX.tunel], [0, 6.5, TX.tunel], [0, 6.5, TX.tunel]] : [[RW, 0], [6.2, .2, TX.beton], [6.3, 2.6, TX.tunel], [5.6, 4.6, TX.tunel], [3.4, 6, TX.tunel], [0, 6.5, TX.tunel], [0, 6.5, TX.tunel], [0, 6.5, TX.tunel]];
      if (s > 0) return [[RW, 0], [7, -.1, TX.cakil], [15 + j(1, 3), y * .45, TX.kayaGri], [30 + j(2, 6), y, TX.kayaGri], [130 + j(3, 20), y, TX.gol], [160 + j(4, 20), y + 45 + j(4, 20), TX.kayaGri], [230 + j(5, 30), 60 + j(5, 40), TX.orman], [330, 150 + j(6, 60), TX.orman]];
      return [[RW, 0], [6.6, 0, TX.cakil], [7.6, .5, TX.cakil], [9.5 + j(1, 2), 9 + j(1, 4), TX.kayaGri], [13 + j(2, 4), 20 + j(2, 6), TX.kayaGri], [20 + j(3, 5), 25, TX.cim], [27 + j(4, 6), 48 + j(4, 10), TX.kayaGri], [56, 92 + j(5, 20), TX.orman]];
    },
    rail(i) { return this.tun(i) ? [] : [{ x: 6.1, y0: 0, y1: .85, t: TX.kirmizibeyaz }]; },
    bg: { near: 380, far: 7000, eye: 60, haze: 3800, sky: skyGrad([[0, 0x2474c4], [.5, 0x5cb0dc], [1, 0xc8ecec]]), paint(S) { clouds(S, 0xffffff, 0xd8ecf4, 0x9cc4dc, 5, .57, 20, 112); }, h: (x, z, d) => ridge(x / 1900, z / 1900, 7) ** 2 * 1500 - 120 + smooth(2500, 6000, d) * 260, col: (h, l, x, z) => { const sn = h > 860 + noise(x / 60, z / 60) * 260; if (sn) return H(l < .42 ? 0x9cb8dc : 0xffffff); if (h > 560 + noise(x / 90, z / 90) * 240) return H(l < .42 ? 0x6a6c84 : l < .55 ? 0x9c948c : 0xd0c0a0); return H(l < .42 ? 0x1e4c44 : l < .55 ? 0x3e7a44 : 0x84b04c); } },
    dress(T) {
      const N = T.N, P = i => spr("cs" + i, () => spruce(i + 9, 0x163e34, 0x2f7040, 0x82b44a)), Bz = i => spr("cb" + i, () => bush(i, 0x2f5a2c, 0x5c9c3a, 0xb8d04c));
      for (let i = 0; i < N; i++) { if (this.tun(i) || this.tun(i + 1)) { if (this.tun(i) && i % 4 === 0) T.put(i, spr("tl", () => { const S = new Spr(12, 3); S.d.fill(H(0xffe08a)); return S; }), 0, 1.5, { y: 6.1, self: 1.8, glow: [.5, .5, 5, 130, 78, 20] }); continue; } const a = hash(i, 41); if (a < .75) T.put(i, P(i % 4), -(17 + hash(i, 42) * 5), 5.4, { y: 21 + hash(i, 43) * 3 }); if (hash(i, 44) < .4) T.put(i, Bz(i % 3), -7.4, 2, { y: .3 }); if (hash(i, 45) < .3) T.put(i, P(i % 4), 13 + hash(i, 46) * 4, 5, { y: -16 }); }
      T.put(168, spr("baraj", dam), 92, 176, { y: -64, self: .35 }); T.put(104, spr("s5", () => sign(["DERİNER BARAJI", "ÇORUH NEHRİ"])), 9.2, 5.6); T.put(0, spr("gC", () => gantry("ÇORUH", 0x1a6a8a)), 0, 15);
      for (const [a, b, d] of [[22, 46, -1], [52, 76, 1], [238, 260, -1], [268, 292, 1], [300, 324, -1]]) for (let i = a; i < b; i += 3) T.put(i, spr("ch" + d, () => chevron(d)), d > 0 ? -6.9 : 7.1, 1.9);
      T.put(340, spr("boga", bull), -8, 3.4, { y: .4 }); T.put(344, spr("s6", () => sign(["KAFKASÖR", "YAYLASI"])), -9.4, 4.4);
    }
  },
  ankara: {
    bg0: 640, N: 380, dist: 105, haze: 560, fog: 0x6a4a86, sun: [-.5, .8, -.5], amb: [.62, .56, .86], lit: [.3, .24, .3], tint: [.86, .76, .96], night: 1, road: TX.asfaltGece, roadLit: [1.02, .96, 1.12], wallL: [.8, .72, .92], wallR: [1.1, .94, .98], wallF: [.62, .54, .78],
    curve: i => saw(i, 88, 112, -.0024) + saw(i, 114, 142, .0026) + saw(i, 210, 244, .0024) + saw(i, 256, 290, -.0028) + saw(i, 312, 350, .002), hill: i => per(i, 380, 3) * 5 + per(i, 380, 5, .6) * 2 + 7,
    prof(i, s) { return [[RW, 0], [5.8, .18, TX.kaldirim], [13, .2, TX.kaldirim], [15, .2, TX.park], [40, .4, TX.park], [90, 4 + noise(i * .2, s) * 6, TX.park]]; },
    rail: i => { i = (i % 380 + 380) % 380; return i < 60 || i > 140 && i < 210 ? [{ x: -5.9, y0: .2, y1: 1.05, t: TX.kirmizibeyaz }, { x: 5.9, y0: .2, y1: 1.05, t: TX.kirmizibeyaz }] : [{ x: -5.9, y0: .6, y1: 1, t: TX.sari }, { x: 5.9, y0: .6, y1: 1, t: TX.sari }]; },
    bg: { near: 500, far: 6500, eye: 40, haze: 3600, sky: skyGrad([[0, 0x14123c], [.4, 0x3a2a72], [.72, 0x8a4a92], [.92, 0xe87c84], [1, 0xffb07c]]), paint(S) { for (let i = 0; i < 260; i++) S.set(hash(i, 1) * PW, hash(i, 2) * 80, H(hash(i, 3) > .7 ? 0xfff6e6 : 0x9c8cd0)); clouds(S, 0xf49a94, 0x9a5694, 0x54387e, 12, .58, 50, 134); sunDisc(S, 700, 34, 6, 0xfff6e6, 0xc8b0f0); }, h: (x, z, d) => fbm(x / 1500, z / 1500, 5) * 420 - 90, col: (h, l) => H(l > .52 ? 0x5c4482 : 0x3c2e66),
      front(M) { const roof = new Int32Array(PW).fill(200); for (let i = 0; i < 260; i++) { const x = hash(i, 5) * PW | 0, w = 7 + hash(i, 6) * 11 | 0, h = 5 + hash(i, 7) ** 3 * 24 | 0, k = i / 260, c = mix(H(0x54407e), H(0x241c48), k), y = 140 + k * 12 - h | 0; for (let a = 0; a < w; a++) for (let b = y; b < PH; b++) { const lit = a % 3 === 1 && (b - y) % 4 === 2 && hash(i * 7 + a, b) < .5; M.d[b * PW + (x + a) % PW] = lit ? H(hash(a, b) > .5 ? 0xffd87a : 0xffa85a) : a > w * .7 ? shade(c, .8) : c; } } } },
    dress(T) {
      const N = T.N, gap = i => i > 150 && i < 200, sq = i => i > 4 && i < 92; let id = 0;
      for (const s of [-1, 1]) for (let i = 2; i < N - 4;) { const n = 3 + (hash(i, s + 7) * 4 | 0); if (s < 0 && gap(i) || s > 0 && sq(i) || hash(i, s + 90) < .1) { i += 2; continue; } const b = { i0: i, side: s, x: 15 + hash(i, s + 3) * 3, d: 16, h: (3 + (hash(i, s + 5) * 6 | 0)) * 3, t: FC[id++ % 4] }; for (let k = 0; k < n; k++) T.blocks[(i + k) % N].push(b); i += n + (hash(i, 11 + s) < .3 ? 1 : 0); }
      for (let i = 0; i < N; i++) { if (i % 7 === 0) { const g = [.24, .06, 5, 120, 92, 40]; T.put(i, spr("lamba", lampPost), -8.4, 3.4, { flip: 1, glow: g }); T.put(i + 3, spr("lamba", lampPost), 8.4, 3.4, { glow: g }); } const pack = i < 60 || i > 140 && i < 212 || i > 360; if (pack && i % 2 === 0) for (const s of [-1, 1]) T.put(i, spr("halk" + (i + s & 3), () => crowd(i + s & 3)), s * 9.6, 6.6, { y: .2 }); if (hash(i, 51) < .3 && !(gap(i) && !(i & 1) === false)) T.put(i, spr("at" + i % 3, () => leafy(i % 3 + 3, 0x1c3440, 0x2f5a4c, 0x6a9a5c)), (i & 1 ? -1 : 1) * 12.6, 5, { y: .2 }); if (i % 24 === 12) T.put(i, spr("bayrak", flag), i & 8 ? -11 : 11, 5, { y: .2 }); if (i % 5 === 0 && gap(i) && i > 193) T.put(i, spr("ap" + i % 3, () => spruce(i % 3 + 2, 0x16303a, 0x2a5a4c, 0x5a8a5c)), -(17 + hash(i, 5) * 9), 5.4, { y: .2 }); }
      T.put(86, spr("atakule", atakule), 27, 26, { y: 0, self: .95, fog: .15, glow: [.5, .2, 22, 70, 46, 24] }); T.put(192, spr("anitkabir", anitkabir), -74, 124, { y: 0, self: .95 }); T.put(0, spr("gD", () => gantry("ANKARA GP")), 0, 15);
      for (const i of [64, 68, 214, 218, 292]) for (const s of [-1, 1]) T.put(i, spr("kapali", () => barrier("YOL KAPALI")), s * 9.4, 5.2, { y: .2 }); T.put(30, spr("s7", () => sign(["ÇANKAYA", "ATAKULE"], 0x1c4a9c, 1)), -10.4, 4.6); T.put(146, spr("s8", () => sign(["ANITKABİR"], 0x7a4420)), 10.4, 4.6);
    }
  },
  kapadokya: {
    bg0: 470, N: 360, dist: 100, haze: 520, fog: 0xf8c8b0, sun: [-1, .7, -.3], amb: [.62, .52, .68], lit: [.62, .5, .3], tint: [1, .93, .9], road: TX.asfaltSari, roadLit: [1.08, .98, .98],
    curve: i => saw(i, 30, 70, .002) + saw(i, 84, 130, -.0026) + saw(i, 160, 200, .0028) + saw(i, 214, 240, -.003) + saw(i, 270, 330, .0018), hill: i => per(i, 360, 3) * 7 + per(i, 360, 6, 1) * 3 + 10,
    prof(i, s) { const j = (k, a) => (noise(i * .22 + 70 * s, k * 6.1) - .5) * a, v = smooth(.2, .9, per(i, 360, 3, s)); return [[RW, 0], [7, 0, TX.ot], [12, .3 + j(1, 1), TX.kum], [20, 1.4 + v * 4 + j(2, 3), TX.kum], [30 + j(3, 6), 3 + v * 14 + j(3, 5), TX.tuf], [44, 6 + v * 17 + j(4, 8), TX.tuf], [90, 8 + v * 20 + j(5, 12), TX.kum], [170, 16 + j(6, 24), TX.kum]]; },
    bg: { near: 420, far: 6500, eye: 50, haze: 3000, sky: skyGrad([[0, 0x4a6cb8], [.4, 0x9c94cc], [.72, 0xf4a8a8], [1, 0xffe0b0]]), paint(S) { sunDisc(S, 440, 118, 12, 0xfffbe8, 0xffe49a); clouds(S, 0xffe8cc, 0xf8b8b0, 0xb898c0, 21, .6, 24, 110); }, h: (x, z, d) => { const r = ridge(x / 1300, z / 1300, 6) * 420, t = Math.floor(r / 70) * 70 + smooth(0, 1, (r % 70) / 70 * 1.6) * 70; const e = Math.max(0, 1 - Math.hypot(x - 5000 + 1050, z - 5000 + 5300) / 2100); return t - 150 + e * e * 1500; }, col: (h, l) => h > 620 ? H(l > .45 ? 0xffffff : 0xb8b4dc) : H(l > .6 ? 0xffd8a8 : l > .48 ? 0xe8a488 : l > .36 ? 0xb87a84 : 0x84607e) },
    dress(T) {
      const N = T.N, C = i => spr("kc" + i, () => chimney(i)), cl = [[0xd8202c, 0xffd23c], [0x2456c8, 0xff7a1c], [0x17a5a0, 0xffd23c, 0xd8202c], [0x8a1226, 0xff7a1c], [0xffd23c, 0x2456c8]];
      for (let i = 0; i < N; i++) { const s = hash(i, 60) < .5 ? -1 : 1, a = hash(i, 61); if (a < .34) T.put(i, C(i % 4), s * (13 + hash(i, 62) * 16), 6 + hash(i, 63) * 5, { y: 0, flip: 0 }); if (hash(i, 64) < .3) T.put(i, spr("kb" + i % 3, () => bush(i % 3, 0x6a5a34, 0xa08c40, 0xe0c468)), -s * (8 + hash(i, 65) * 6), 2.4); if (hash(i, 66) < .1) T.put(i, spr("kp" + i % 3, () => poplar(i % 3)), s * (9.5 + hash(i, 67) * 3), 3); if (i % 13 === 4) { const k = i / 13 | 0; T.put(i, spr("bal" + k % 5, () => balloon(...cl[k % 5])), (hash(i, 68) - .5) * 150, 15 + hash(i, 70) * 5, { y: 26 + hash(i, 69) * 52, sway: .5, self: .3 }); } }
      T.put(20, spr("s9", () => sign(["GÖREME", "PERİBACALARI"])), 9.6, 5.4); T.put(0, spr("gE", () => gantry("KAPADOKYA", 0xc85a2c)), 0, 15);
    }
  }
};
