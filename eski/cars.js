// Arabalar: küçük 3B modeller, 90'lardaki gibi önceden sprite'a basılır
"use strict";
const BLK = hex(0x14131a), RUB = hex(0x34323e), GLS = hex(0x22304a), GLS2 = hex(0x86a6c4), LMP = hex(0xe0202c), LMPH = hex(0xff7a5a), AMB = hex(0xff9a1c), PLT = hex(0xf4f0e2), CHR = hex(0xb4b6c0);
// istasyon: z, [ [yarı en, yükseklik], ... alttan üste ]
const loft = (st, col, out, cap = true) => {
  for (let s = 0; s + 1 < st.length; s++) for (let k = 0; k + 1 < st[s][1].length; k++) for (const m of [-1, 1]) {
    const a = st[s][1][k], b = st[s][1][k + 1], c = st[s + 1][1][k + 1], d = st[s + 1][1][k], q = typeof col === "function" ? col(s, k) : col; if (q == null) continue;
    out.push({ p: [[a[0] * m, a[1], st[s][0]], [b[0] * m, b[1], st[s][0]], [c[0] * m, c[1], st[s + 1][0]], [d[0] * m, d[1], st[s + 1][0]]], c: q });
  }
  if (cap) for (const e of [0, st.length - 1]) { const r = st[e][1], z = st[e][0]; for (let k = 0; k + 1 < r.length; k++) out.push({ p: [[-r[k][0], r[k][1], z], [r[k][0], r[k][1], z], [r[k + 1][0], r[k + 1][1], z], [-r[k + 1][0], r[k + 1][1], z]], c: typeof col === "function" ? col(e, k) || col(0, 0) : col }); }
};
const back = (o, x0, y0, x1, y1, z, c, e, sym = true) => { for (const m of sym ? [-1, 1] : [1]) o.push({ p: [[x0 * m, y0, z], [x1 * m, y0, z], [x1 * m, y1, z], [x0 * m, y1, z]], c, e }); };
const box = (o, x0, x1, y0, y1, z0, z1, c) => {
  const P = (x, y, z) => [x, y, z], f = (a, b, d, e) => o.push({ p: [a, b, d, e], c });
  f(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)); f(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)); f(P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)); f(P(x1, y0, z0), P(x1, y0, z1), P(x1, y1, z1), P(x1, y1, z0)); f(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1));
};
const wheel = (o, x, z, r, w) => { for (const m of [-1, 1]) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, b = (i + 1) / 12 * 6.2832, A = [r + Math.cos(a) * r, z + Math.sin(a) * r], B = [r + Math.cos(b) * r, z + Math.sin(b) * r]; o.push({ p: [[m * x, A[0], A[1]], [m * x, B[0], B[1]], [m * (x - w), B[0], B[1]], [m * (x - w), A[0], A[1]]], c: RUB }); o.push({ p: [[m * x, r, z], [m * x, A[0], A[1]], [m * x, B[0], B[1]], [m * x, B[0], B[1]]], c: RUB }); o.push({ p: [[m * (x + .012), r, z], [m * (x + .012), r + (A[0] - r) * .6, z + (A[1] - z) * .6], [m * (x + .012), r + (B[0] - r) * .6, z + (B[1] - z) * .6], [m * (x + .012), r, z]], c: i & 1 ? CHR : hex(0x6e707c) }); } };

const MODELS = {
  atmaca(c) { // kama hatlı süper spor
    const o = []; const dk = shade(c, .62);
    loft([[-2.12, [[.86, .34], [.95, .5], [.95, .82], [0, .86]]], [-1.5, [[.95, .2], [1.02, .5], [.97, .87], [0, .9]]], [-.3, [[.92, .18], [.98, .48], [.92, .8], [0, .82]]], [1.0, [[.95, .18], [1.0, .46], [.9, .68], [0, .7]]], [1.9, [[.88, .2], [.93, .38], [.86, .48], [0, .5]]], [2.2, [[.7, .22], [.78, .32], [.74, .38], [0, .4]]]], (s, k) => k === 0 ? BLK : k === 1 ? c : c, o);
    loft([[-1.55, [[.8, .86], [.72, .9], [0, .92]]], [-.42, [[.8, .8], [.6, 1.17], [0, 1.19]]], [.12, [[.8, .78], [.59, 1.16], [0, 1.18]]], [1.12, [[.76, .66], [.7, .69], [0, .71]]]], (s, k) => s === 1 ? (k ? c : GLS) : GLS, o, false);
    for (let i = 0; i < 4; i++) { const z = -1.42 + i * .27, y = .955 + i * .082; o.push({ p: [[-.66 + i * .025, y, z], [.66 - i * .025, y, z], [.64 - i * .025, y + .03, z + .13], [-.64 + i * .025, y + .03, z + .13]], c: dk }); } // panjur
    back(o, 0, .52, .9, .78, -2.135, BLK); back(o, .34, .56, .86, .74, -2.15, LMP, 1); back(o, .58, .56, .7, .74, -2.155, AMB, 1); back(o, .36, .68, .56, .72, -2.156, LMPH, 1);
    back(o, -.26, .56, .26, .7, -2.15, PLT, 0, false); back(o, 0, .34, .84, .48, -2.14, shade(c, .8)); back(o, .14, .3, .3, .4, -2.17, CHR);
    for (const m of [-1, 1]) box(o, m * .62 - .04, m * .62 + .04, .86, 1.06, -2.0, -1.8, BLK); box(o, -.98, .98, 1.06, 1.12, -2.16, -1.76, c);
    for (const m of [-1, 1]) o.push({ p: [[m * 1.03, .42, -1.0], [m * 1.02, .7, -.86], [m * 1.0, .66, -.45], [m * 1.0, .46, -.45]], c: BLK });
    for (const m of [-1, 1]) box(o, m * .98 - .08, m * .98 + .08, .84, .96, .42, .56, c);
    back(o, .4, .3, .66, .36, 2.215, AMB, 1); back(o, 0, .26, .36, .33, 2.215, BLK); for (const m of [-1, 1]) o.push({ p: [[m * .42, .545, 1.62], [m * .74, .53, 1.62], [m * .72, .47, 1.92], [m * .42, .485, 1.92]], c: dk });
    wheel(o, .99, -1.36, .34, .34); wheel(o, .97, 1.36, .31, .26); return o;
  },
  boga(c) { // köşeli, geniş, V8 kupe
    const o = [], dk = shade(c, .7);
    loft([[-2.3, [[.84, .32], [.92, .55], [.9, .96], [0, .98]]], [-1.5, [[.94, .22], [1.0, .6], [.95, 1.0], [0, 1.02]]], [.4, [[.92, .22], [.97, .6], [.93, .96], [0, .98]]], [1.4, [[.94, .22], [.98, .58], [.92, .92], [0, .96]]], [2.25, [[.88, .28], [.92, .5], [.9, .82], [0, .84]]]], (s, k) => k === 0 ? dk : c, o);
    loft([[-1.6, [[.82, .99], [.8, 1.01], [0, 1.03]]], [-.85, [[.84, .98], [.66, 1.4], [0, 1.42]]], [.2, [[.84, .97], [.66, 1.4], [0, 1.42]]], [.95, [[.82, .95], [.78, .98], [0, .99]]]], (s, k) => s === 1 ? (k ? c : GLS) : GLS, o, false);
    back(o, 0, .62, .88, .9, -2.32, BLK); for (const x of [.3, .5, .7]) back(o, x, .66, x + .15, .86, -2.335, LMP, 1); back(o, -.24, .4, .24, .54, -2.33, PLT, 0, false); back(o, 0, .3, .92, .4, -2.34, CHR); back(o, .5, .2, .68, .3, -2.36, hex(0x6e707c));
    box(o, -.86, .86, 1.0, 1.1, -2.3, -2.1, dk); o.push({ p: [[-.34, 1.43, -.85], [-.12, 1.43, -.85], [-.12, 1.43, .2], [-.34, 1.43, .2]], c: PLT }, { p: [[.34, 1.43, -.85], [.12, 1.43, -.85], [.12, 1.43, .2], [.34, 1.43, .2]], c: PLT });
    back(o, 0, .5, .88, .76, 2.265, BLK); back(o, .56, .54, .82, .72, 2.28, hex(0xfff2c0), 1); back(o, 0, .3, .9, .42, 2.29, CHR); back(o, -.24, .3, .24, .43, 2.3, PLT, 0, false); wheel(o, .98, -1.4, .36, .32); wheel(o, .97, 1.4, .36, .28); return o;
  },
  horon(c) { // küçük, çevik sıcak hatchback
    const o = [], dk = shade(c, .66);
    loft([[-1.75, [[.78, .32], [.86, .52], [.84, .88], [0, .9]]], [-1.2, [[.86, .22], [.93, .55], [.88, .92], [0, .92]]], [.5, [[.86, .22], [.9, .55], [.87, .88], [0, .9]]], [1.2, [[.88, .22], [.92, .54], [.84, .82], [0, .86]]], [1.75, [[.8, .28], [.84, .48], [.8, .7], [0, .72]]]], (s, k) => k === 0 ? BLK : c, o);
    loft([[-1.72, [[.8, .88], [.78, .9], [0, .92]]], [-1.32, [[.82, .9], [.66, 1.36], [0, 1.38]]], [.1, [[.8, .9], [.66, 1.4], [0, 1.42]]], [.85, [[.78, .87], [.74, .9], [0, .92]]]], (s, k) => s === 1 ? (k ? c : GLS) : k ? GLS : GLS, o, false);
    back(o, .56, .56, .82, .86, -1.765, LMP, 1); back(o, .56, .66, .82, .74, -1.775, AMB, 1); back(o, -.24, .62, .24, .76, -1.77, PLT, 0, false); back(o, 0, .32, .84, .5, -1.79, BLK); back(o, .4, .24, .54, .33, -1.8, CHR);
    back(o, 0, .46, .82, .66, 1.765, BLK); back(o, .5, .48, .76, .66, 1.78, hex(0xfff2c0), 1); back(o, 0, .28, .82, .42, 1.78, BLK); back(o, -.24, .3, .24, .42, 1.79, PLT, 0, false);
    box(o, -.7, .7, 1.38, 1.44, -1.6, -1.25, dk); wheel(o, .91, -1.1, .31, .26); wheel(o, .9, 1.12, .31, .24); return o;
  },
  dolmus(c) {
    const o = [], W = hex(0xf2ead6); loft([[-2.5, [[.92, .35], [.98, .6], [.98, 1.15], [.95, 1.2]]], [2.2, [[.92, .3], [.98, .6], [.98, 1.15], [.95, 1.2]]], [2.6, [[.85, .3], [.9, .6], [.88, 1.0], [.86, 1.05]]]], (s, k) => k === 0 ? shade(c, .7) : c, o); loft([[-2.48, [[.95, 1.2], [.86, 2.05], [0, 2.12]]], [1.6, [[.95, 1.2], [.86, 2.05], [0, 2.12]]], [2.3, [[.9, 1.1], [.84, 1.15], [0, 1.2]]]], (s, k) => s === 1 ? GLS : k ? W : GLS, o);
    back(o, 0, 1.28, .78, 1.9, -2.5, GLS); back(o, 0, 1.92, .84, 2.04, -2.5, c); back(o, 0, .36, .98, .52, -2.56, CHR); back(o, .7, .66, .94, 1.06, -2.53, LMP, 1); back(o, .7, .82, .94, .92, -2.54, AMB, 1); back(o, -.26, .62, .26, .78, -2.53, PLT, 0, false); back(o, .5, .66, .8, .88, 2.62, hex(0xfff2c0), 1); back(o, 0, .66, .44, .86, 2.62, BLK); back(o, 0, .32, .88, .48, 2.63, CHR); wheel(o, .97, -1.5, .36, .28); wheel(o, .97, 1.6, .36, .28); return o;
  },
  kamyon(c) { // çay kamyonu
    const o = [], G = hex(0x3f8f2e), Y = hex(0xffd23c), B = hex(0x2456c8); box(o, -1.12, 1.12, .95, 1.95, -3.2, 1.2, c); box(o, -1.05, 1.05, .7, 2.5, 1.35, 3, c); box(o, -1.0, 1.0, .5, .95, -3.1, 2.9, BLK);
    loft([[-3.1, [[1.08, 1.9], [.8, 2.5], [0, 2.75]]], [-1, [[1.08, 1.9], [.85, 2.7], [0, 2.95]]], [1.1, [[1.08, 1.9], [.8, 2.5], [0, 2.7]]]], (s, k) => k ? shade(G, 1.25) : G, o);
    back(o, .06, 1.05, 1.04, 1.85, -3.215, Y); back(o, .14, 1.14, .96, 1.76, -3.23, B); back(o, .3, 1.28, .8, 1.62, -3.24, hex(0xd8202c)); back(o, .44, 1.36, .66, 1.54, -3.25, PLT); back(o, .8, .62, 1.06, .84, -3.23, LMP, 1); back(o, -.28, .62, .28, .8, -3.23, PLT, 0, false); back(o, 0, 1.6, .94, 2.3, 3.015, GLS); back(o, 0, 2.32, .94, 2.46, 3.02, Y); back(o, 0, 1.0, .5, 1.45, 3.02, BLK); back(o, .62, 1.02, .92, 1.28, 3.02, hex(0xfff2c0), 1); back(o, 0, .55, 1.08, .8, 3.03, PLT); for (const m of [-1, 1]) o.push({ p: [[m * 1.06, 1.6, 1.8], [m * 1.06, 2.3, 1.8], [m * 1.06, 2.3, 2.8], [m * 1.06, 1.6, 2.8]], c: GLS });
    for (let i = 0; i < 4; i++) for (const m of [-1, 1]) o.push({ p: [[m * 1.13, 1.1, -3 + i * 1.03], [m * 1.13, 1.8, -3 + i * 1.03], [m * 1.13, 1.8, -2.15 + i * 1.03], [m * 1.13, 1.1, -2.15 + i * 1.03]], c: i & 1 ? B : Y });
    wheel(o, 1.06, -2.2, .48, .5); wheel(o, 1.04, 2.1, .48, .34); return o;
  }
};
const CARS = {
  kirmizi: ["atmaca", 0xd8202c], turkuaz: ["atmaca", 0x17a5a0], sari: ["boga", 0xf2b01e], lacivert: ["boga", 0x2456c8], beyaz: ["horon", 0xece6d8], turuncu: ["horon", 0xff7a1c], dolmus: ["dolmus", 0x2f7fc4], kamyon: ["kamyon", 0xc8382c]
};
const _m = {}, _s = new Map();
// yaw: 0 = arkadan görünüş. Sonuç: piksel sprite, 1 metre = ppm piksel
function carSprite(id, yaw, ppm, pitch = .2) {
  const key = id + "|" + yaw.toFixed(3) + "|" + ppm + "|" + pitch; if (_s.has(key)) return _s.get(key);
  const M = _m[id] || (_m[id] = MODELS[CARS[id][0]](hex(CARS[id][1]))), big = id === "kamyon" ? 3.6 : id === "dolmus" ? 2.9 : 2.5, W = Math.ceil(big * 2 * ppm), H = Math.ceil((id === "kamyon" ? 4 : id === "dolmus" ? 3 : 2.3) * ppm), S = new Spr(W, H), Z = new Float32Array(W * H).fill(1e9), E = S.em = new Uint8Array(W * H);
  const ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), CD = 7.5, base = H - Math.round(.35 * ppm);
  const lx = -.5, ly = .75, lz = -.42;
  // zemin gölgesi
  const P3 = p => { const x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1]; return [x, y * cp + z * sp, z * cp - y * sp, x, y, z]; };
  const pr = q => { const k = CD / (CD + q[2]); return [W / 2 + q[0] * k * ppm, base - (q[1] * k) * ppm - .35 * ppm * 0, q[2]]; };
  const L = id === "kamyon" ? 3.2 : id === "dolmus" ? 2.6 : 2.15, sh = [[-1.05, 0, -L], [1.05, 0, -L], [1.05, 0, L], [-1.05, 0, L]].map(p => pr(P3(p))); S.poly(sh, hex(0x0b0a10));
  for (const f of M) {
    const v = f.p.map(P3), a = v[0], b = v[1], c = v[2]; let nx = (b[4] - a[4]) * (c[5] - a[5]) - (b[5] - a[5]) * (c[4] - a[4]), ny = (b[5] - a[5]) * (c[3] - a[3]) - (b[3] - a[3]) * (c[5] - a[5]), nz = (b[3] - a[3]) * (c[4] - a[4]) - (b[4] - a[4]) * (c[3] - a[3]); const n = Math.hypot(nx, ny, nz) || 1; nx /= n; ny /= n; nz /= n; if (ny < -.02 || (Math.abs(ny) <= .02 && nz > 0)) { nx = -nx; ny = -ny; nz = -nz; }
    if (nz > 0 && Math.abs(ny) < .5) { nx = Math.abs(nx) * Math.sign(a[3] || 1); }
    const li = f.e ? 1 : .5 + .72 * Math.max(0, nx * lx + ny * ly + nz * lz); let col = shade(f.c, li); if (f.c === GLS && ny > .55) col = mix(GLS, GLS2, .5); if (!f.e && ny > .9 && f.c !== GLS && f.c !== BLK) col = mix(col, hex(0xffffff), .16);
    const q = v.map(pr);
    for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) {
      const A = q[i], B = q[j], C = q[k], ar = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(ar) < 1e-4) continue;
      const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + .5, py = y + .5, w1 = ((px - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (py - A[1])) / ar, w2 = ((B[0] - A[0]) * (py - A[1]) - (px - A[0]) * (B[1] - A[1])) / ar; if (w1 < -.001 || w2 < -.001 || w1 + w2 > 1.001) continue; const z = A[2] + (B[2] - A[2]) * w1 + (C[2] - A[2]) * w2, p = y * W + x; if (z < Z[p]) { Z[p] = z; S.d[p] = col; E[p] = f.e ? 1 : 0; } }
    }
  }
  S.base = base; if (_s.size > 400) _s.clear(); _s.set(key, S); return S;
}
function drawCar(V, id, yaw, X, Y, s, m, night, brake) {
  const y = Math.round(yaw / .1) * .1, ppm = s > 26 ? Math.round(s / 2) * 2 : s > 12 ? 20 : 12, S = carSprite(id, y, ppm), k = s / ppm; if (X < -120 || X > V.w + 120) return;
  const x0 = X - S.w / 2 * k, y0 = Y - S.base * k; V.blit(S, x0, y0, S.w * k, S.h * k, m);
  if (night || brake) { const w = (id === "kamyon" ? 1.3 : id === "dolmus" ? 1.15 : .84) * s, h = (id === "kamyon" ? .1 : .26) * s, r = Math.min((brake ? .5 : .34) * s, 24); for (const q of [-1, 1]) V.glow(X + q * w * Math.cos(y) - Math.sin(y) * 2.1 * s, Y - h, r, brake ? 170 : 110, 26, 16); }
}
