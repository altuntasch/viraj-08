// Viraj 08 – yazılım tabanlı, düşük çözünürlüklü yol motoru (DOM'a bağlı değildir)
"use strict";
const SL = 6;                 // bir yol diliminin boyu, metre
const KV = 1.45;              // viraj keskinliği
const RW = 5.2;               // yolun yarı genişliği, metre
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hex = h => (h >> 16 & 255) | (h & 0xff00) | (h & 255) << 16 | 0xff000000;
const rgb = (r, g, b) => (clamp(r, 0, 255) | 0) | (clamp(g, 0, 255) | 0) << 8 | (clamp(b, 0, 255) | 0) << 16 | 0xff000000;
const mix = (a, b, t) => rgb(lerp(a & 255, b & 255, t), lerp(a >> 8 & 255, b >> 8 & 255, t), lerp(a >> 16 & 255, b >> 16 & 255, t));
const shade = (c, k) => rgb((c & 255) * k, (c >> 8 & 255) * k, (c >> 16 & 255) * k);

function hash(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
}
function fbm(x, y, o) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 17; y = y * 2.03 + 5; a *= .5; } return s; }
function ridge(x, y, o) { let s = 0, a = .55; for (let i = 0; i < o; i++) { s += a * (1 - Math.abs(2 * noise(x, y) - 1)); x = x * 2.07 + 31; y = y * 2.07 + 11; a *= .48; } return s; }

// ---- dokular: 64x64 + küçültülmüş kopyaları
class Tex {
  constructor(rep, fn, size = 64) {
    this.rep = rep; this.size = size; this.m = [];
    let a = new Uint32Array(size * size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) a[y * size + x] = fn(x, y, size);
    this.m.push(a);
    for (let s = size / 2; s >= 4; s /= 2) {
      const b = new Uint32Array(s * s);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const p = a[y * 4 * s + x * 2], q = a[y * 4 * s + x * 2 + 1], r = a[(y * 2 + 1) * 2 * s + x * 2], t = a[(y * 2 + 1) * 2 * s + x * 2 + 1];
        b[y * s + x] = !p && !q ? 0 : rgb(((p & 255) + (q & 255) + (r & 255) + (t & 255)) / 4, ((p >> 8 & 255) + (q >> 8 & 255) + (r >> 8 & 255) + (t >> 8 & 255)) / 4, ((p >> 16 & 255) + (q >> 16 & 255) + (r >> 16 & 255) + (t >> 16 & 255)) / 4);
      }
      this.m.push(b); a = b;
    }
  }
}

// ---- piksel tuvali: hem görüntü hem sprite için
class Spr {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  rect(x, y, w, h, c) { const f = typeof c === "function"; for (let j = y | 0; j < (y + h | 0); j++) for (let i = x | 0; i < (x + w | 0); i++) this.set(i, j, f ? c(i, j) : c); return this; }
  poly(p, c) {
    const f = typeof c === "function"; let a = 1e9, b = -1e9; for (const q of p) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); }
    for (let y = Math.max(0, Math.floor(a)); y <= Math.min(this.h - 1, b); y++) {
      const xs = [], yc = y + .5;
      for (let i = 0; i < p.length; i++) { const u = p[i], v = p[(i + 1) % p.length]; if ((u[1] <= yc) !== (v[1] <= yc)) xs.push(u[0] + (yc - u[1]) * (v[0] - u[0]) / (v[1] - u[1])); }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - .5); x < xs[i + 1] - .5; x++) this.set(x, y, f ? c(x, y) : c);
    }
    return this;
  }
  ell(cx, cy, rx, ry, c) {
    const f = typeof c === "function";
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b <= 1) this.set(x, y, f ? c(x, y, a, b) : c);
    } return this;
  }
  line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); return this; }
  // yarı boy kopya: uzaktaki nesneler titremesin
  half() { return this._h || (this._h = this.scaled(Math.max(1, this.w >> 1), Math.max(1, this.h >> 1))); }
  // alan ortalamalı küçültme (alfa ağırlıklı)
  scaled(w, h) {
    const S = new Spr(w, h), kx = this.w / w, ky = this.h / h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = x * kx, x1 = Math.min(this.w, x0 + kx), y0 = y * ky, y1 = Math.min(this.h, y0 + ky); let r = 0, g = 0, b = 0, A = 0, n = 0;
      for (let j = y0 | 0; j < y1; j++) { const v = Math.min(j + 1, y1) - Math.max(j, y0); for (let i = x0 | 0; i < x1; i++) { const q = v * (Math.min(i + 1, x1) - Math.max(i, x0)), c = this.d[j * this.w + i], a = (c >>> 24) * q; r += (c & 255) * a; g += (c >> 8 & 255) * a; b += (c >> 16 & 255) * a; A += a; n += q; } }
      if (A > 0) S.d[y * w + x] = (r / A & 255) | (g / A & 255) << 8 | (b / A & 255) << 16 | (A / n & 255) << 24;
    } return S;
  }
  each(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.d[y * this.w + x]; if (c) this.d[y * this.w + x] = fn(c, x, y); } return this; }
  outline(c) { const o = this.d.slice(); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!o[y * this.w + x] && (x && o[y * this.w + x - 1] || x < this.w - 1 && o[y * this.w + x + 1] || y && o[(y - 1) * this.w + x] || y < this.h - 1 && o[(y + 1) * this.w + x])) this.d[y * this.w + x] = c; return this; }
  // ölçekli sprite; m = [çarpan rgb, sis rgb ekleri]
  blit(s, x, y, w, h, m, flip) {
    const x0 = Math.max(0, Math.round(x)), x1 = Math.min(this.w, Math.round(x + w)), y0 = Math.max(0, Math.round(y)), y1 = Math.min(this.h, Math.round(y + h));
    if (x1 <= x0 || y1 <= y0) return; const kx = s.w / w, ky = s.h / h, D = this.d, S = s.d, W = this.w;
    for (let j = y0; j < y1; j++) {
      const r = clamp((j + .5 - y) * ky | 0, 0, s.h - 1) * s.w;
      for (let i = x0; i < x1; i++) {
        let u = clamp((i + .5 - x) * kx | 0, 0, s.w - 1); if (flip) u = s.w - 1 - u; const c = S[r + u];
        const al = c >>> 24; if (al < 24) continue; let a, b, e;
        if (m) { a = (c & 255) * m[0] + m[3]; b = (c >> 8 & 255) * m[1] + m[4]; e = (c >> 16 & 255) * m[2] + m[5]; if (a > 255) a = 255; if (b > 255) b = 255; if (e > 255) e = 255; } else { a = c & 255; b = c >> 8 & 255; e = c >> 16 & 255; }
        if (al < 215) { const q = D[j * W + i], k = al / 255; a = (q & 255) + (a - (q & 255)) * k; b = (q >> 8 & 255) + (b - (q >> 8 & 255)) * k; e = (q >> 16 & 255) + (e - (q >> 16 & 255)) * k; }
        D[j * W + i] = a | b << 8 | e << 16 | 0xff000000;
      }
    }
  }
  // kalınlığı olan doğru (kablo, askı halatı)
  seg(x0, y0, x1, y1, t, c, al = 1) {
    if (x0 < 0 && x1 < 0 || x0 > this.w && x1 > this.w) return; const n = Math.min(2000, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1))), h = t | 0;
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n | 0, y = y0 + (y1 - y0) * i / n | 0; for (let k = 0; k < h; k++) { const X = Math.abs(x1 - x0) > Math.abs(y1 - y0) ? x : x + k, Y = X === x && k ? y + k : y; if (X >= 0 && X < this.w && Y >= 0 && Y < this.h) { const p = Y * this.w + X; this.d[p] = al < .98 ? mix(this.d[p], c, al) : c; } } }
  }
  glow(cx, cy, r, R, G, B) {
    if (r < .7) return; const x0 = Math.max(0, cx - r | 0), x1 = Math.min(this.w - 1, cx + r | 0), y0 = Math.max(0, cy - r | 0), y1 = Math.min(this.h - 1, cy + r | 0), D = this.d;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const a = (x - cx) / r, b = (y - cy) / r; let k = 1 - a * a - b * b; if (k <= 0) continue; k *= k; const p = y * this.w + x, c = D[p];
      D[p] = Math.min(255, (c & 255) + R * k) | Math.min(255, (c >> 8 & 255) + G * k) << 8 | Math.min(255, (c >> 16 & 255) + B * k) << 16 | 0xff000000;
    }
  }
}

// görünümün çizime etkisi (gorunum.js değiştirir): lv doku sadeliği, bant yoldaki açık-koyu şerit, yum yumuşak doku, duz lekesiz asfalt
const CIZ = { lv: 0, bant: .94, yum: false, duz: false };

// ---- perspektif doğru üçgen
function tri(V, x0, y0, q0, s0, t0, x1, y1, q1, s1, t1, x2, y2, q2, s2, t2, tx, lv, m) {
  const ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (ar > -.02 && ar < .02) return;
  const W = V.w, H = V.h, mn = Math.min(y0, y1, y2), mx = Math.max(y0, y1, y2); if (mx < 0 || mn > H) return;
  const ia = 1 / ar, A = y2 - y0, B = y1 - y0, C = x1 - x0, E = x2 - x0;
  const qx = ((q1 - q0) * A - (q2 - q0) * B) * ia, qy = ((q2 - q0) * C - (q1 - q0) * E) * ia,
    sx = ((s1 - s0) * A - (s2 - s0) * B) * ia, sy = ((s2 - s0) * C - (s1 - s0) * E) * ia,
    ux = ((t1 - t0) * A - (t2 - t0) * B) * ia, uy = ((t2 - t0) * C - (t1 - t0) * E) * ia;
  const sz = tx.size >> lv, mk = sz - 1, sh = 31 - Math.clz32(sz), T = tx.m[lv], D = V.d;
  const mr = m[0], mg = m[1], mb = m[2], fr = m[3], fg = m[4], fb = m[5];
  const ya = Math.max(0, Math.ceil(mn - .5)), yb = Math.min(H - 1, Math.ceil(mx - .5) - 1);
  for (let y = ya; y <= yb; y++) {
    const yc = y + .5; let l = 1e9, r = -1e9, x;
    if ((y0 <= yc) !== (y1 <= yc)) { x = x0 + (yc - y0) * (x1 - x0) / (y1 - y0); if (x < l) l = x; if (x > r) r = x; }
    if ((y1 <= yc) !== (y2 <= yc)) { x = x1 + (yc - y1) * (x2 - x1) / (y2 - y1); if (x < l) l = x; if (x > r) r = x; }
    if ((y2 <= yc) !== (y0 <= yc)) { x = x2 + (yc - y2) * (x0 - x2) / (y0 - y2); if (x < l) l = x; if (x > r) r = x; }
    let xa = Math.max(0, Math.ceil(l - .5)), xb = Math.min(W - 1, Math.ceil(r - .5) - 1); if (xa > xb) continue;
    const ox = xa + .5 - x0, oy = yc - y0; let q = q0 + qx * ox + qy * oy, s = s0 + sx * ox + sy * oy, t = t0 + ux * ox + uy * oy, p = y * W + xa;
    if (CIZ.yum && !lv) { for (; xa <= xb; xa++, p++) { // yakın doku dört noktadan karışır, büyüyünce kare kare görünmez
      const z = 1 / q, tt = t * z * sz + mk + .5, ss = s * z * sz + mk + .5, ti = tt | 0, si = ss | 0, v = tt - ti, u = ss - si, ra = (ti & mk) << sh, rb = (ti + 1 & mk) << sh, ca = si & mk, cb = si + 1 & mk, c = T[ra | ca], d = T[ra | cb], g = T[rb | ca], h = T[rb | cb]; q += qx; s += sx; t += ux; const n = u < .5 ? v < .5 ? c : g : v < .5 ? d : h; if (!n) continue;
      let a, b, e; if (c && d && g && h) { const w1 = (1 - u) * (1 - v), w2 = u * (1 - v), w3 = (1 - u) * v, w4 = u * v; a = (c & 255) * w1 + (d & 255) * w2 + (g & 255) * w3 + (h & 255) * w4; b = (c >> 8 & 255) * w1 + (d >> 8 & 255) * w2 + (g >> 8 & 255) * w3 + (h >> 8 & 255) * w4; e = (c >> 16 & 255) * w1 + (d >> 16 & 255) * w2 + (g >> 16 & 255) * w3 + (h >> 16 & 255) * w4; } else { a = n & 255; b = n >> 8 & 255; e = n >> 16 & 255; }
      a = a * mr + fr; b = b * mg + fg; e = e * mb + fb; D[p] = (a > 255 ? 255 : a) | (b > 255 ? 255 : b) << 8 | (e > 255 ? 255 : e) << 16 | 0xff000000; } continue; }
    for (; xa <= xb; xa++, p++) {
      const z = 1 / q, c = T[((t * z * sz | 0) & mk) << sh | (s * z * sz | 0) & mk]; if (!c) { q += qx; s += sx; t += ux; continue; }
      const a = (c & 255) * mr + fr, b = (c >> 8 & 255) * mg + fg, e = (c >> 16 & 255) * mb + fb;
      D[p] = (a > 255 ? 255 : a) | (b > 255 ? 255 : b) << 8 | (e > 255 ? 255 : e) << 16 | 0xff000000;
      q += qx; s += sx; t += ux;
    }
  }
}

// ---- 15 bit renk (32.768 ton) + ince sıralı dither
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) * .5);
function quantize(src, W, H, out) {
  for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) {
    const c = src[p], d = BAY[(y & 3) << 2 | x & 3]; let r = (c & 255) + d, g = (c >> 8 & 255) + d, b = (c >> 16 & 255) + d; if (r > 255) r = 255; if (g > 255) g = 255; if (b > 255) b = 255;
    r &= 248; g &= 248; b &= 248; out[p] = (r | r >> 5) | (g | g >> 5) << 8 | (b | b >> 5) << 16 | 0xff000000;
  }
}
// parlak yerlerin çevresine ışık taşır
function bloom(V, th, k) {
  const W = V.w, H = V.h, D = V.d, w = Math.ceil(W / 4), h = Math.ceil(H / 4), n = w * h; if (!V.b || V.b.length !== n * 3) { V.b = new Float32Array(n * 3); V.b2 = new Float32Array(n * 3); } const B = V.b, C = V.b2, kt = 1 / (256 - th);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0; for (let e = 0; e < 4; e++) { const c = D[Math.min(H - 1, y * 4 + (e > 1 ? 3 : 1)) * W + Math.min(W - 1, x * 4 + (e & 1 ? 3 : 1))], R = c & 255, G = c >> 8 & 255, Q = c >> 16 & 255; let l = R > G ? R : G; if (Q > l) l = Q; if (l > th) { const q = (l - th) * kt; r += R * q; g += G * q; b += Q * q; } }
    const p = (y * w + x) * 3; B[p] = r / 4; B[p + 1] = g / 4; B[p + 2] = b / 4;
  }
  // kayan toplamla bulanıklaştırma: s komşu adımı, N uzunluk
  const blur = (S, T, dx, R) => { const N = dx ? w : h, L = dx ? h : w, a = (dx ? 1 : w) * 3, e = (dx ? w : 1) * 3, z = 1 / (2 * R + 1); for (let l = 0; l < L; l++) for (let c = 0; c < 3; c++) { const o = l * e + c, son = o + (N - 1) * a; let t = 0; for (let i = -R; i <= R; i++) t += S[o + clamp(i, 0, N - 1) * a]; for (let x = 0; x < N; x++) { T[o + x * a] = t * z; const y = x + R + 1, v = x - R; t += (y < N ? S[o + y * a] : S[son]) - (v > 0 ? S[o + v * a] : S[o]); } } };
  blur(B, C, 1, 3); blur(C, B, 0, 3); blur(B, C, 1, 2); blur(C, B, 0, 2);
  if (!V.bx || V.bx.length !== W) { V.bx = new Int32Array(W); V.bu = new Float32Array(W); for (let x = 0; x < W; x++) { const f = clamp(x / 4 - .5, 0, w - 1.001); V.bx[x] = (f | 0) * 3; V.bu[x] = f - (f | 0); } } const X = V.bx, U = V.bu;
  for (let y = 0, o = 0; y < H; y++) {
    const fy = clamp(y / 4 - .5, 0, h - 1.001), j = fy | 0, v = fy - j, s0 = j * w * 3;
    for (let x = 0; x < W; x++, o++) {
      const p = s0 + X[x], q = p + w * 3; if (B[p] + B[p + 1] + B[p + 2] + B[q] + B[q + 3] < 1) continue; const u = U[x], a = (1 - u) * (1 - v) * k, b = u * (1 - v) * k, c = (1 - u) * v * k, d = u * v * k, e = D[o];
      const R = (e & 255) + B[p] * a + B[p + 3] * b + B[q] * c + B[q + 3] * d, G = (e >> 8 & 255) + B[p + 1] * a + B[p + 4] * b + B[q + 1] * c + B[q + 4] * d, Q = (e >> 16 & 255) + B[p + 2] * a + B[p + 5] * b + B[q + 2] * c + B[q + 5] * d;
      D[o] = (R > 255 ? 255 : R) | (G > 255 ? 255 : G) << 8 | (Q > 255 ? 255 : Q) << 16 | 0xff000000;
    }
  }
}

// ---- arka plan panoraması: yükseklik alanını sütun sütun tarar
const PW = 2048, PH = 400, HZ = 300, FB = 420; // önceden çizilip dosyaya konur (panolar.js)
function panorama(S) {
  const sky = new Spr(PW, PH), mt = new Spr(PW, PH), b = S.bg;
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) sky.d[y * PW + x] = b.sky(x, y / HZ);
  if (b.paint) b.paint(sky);
  const fogc = hex(S.fog);
  for (let c = 0; c < PW; c++) {
    const a = c / PW * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a); let top = PH;
    for (let d = b.near; d < b.far && top > 0; d *= 1.009) {
      const X = dx * d + 5000, Z = dz * d + 5000, rp = smooth(b.near * .8, b.near * (b.ramp || 7), d), h = b.h(X, Z, d) * rp, y = Math.floor(HZ - (h - b.eye) * FB / d);
      if (y < top) {
        const e = d * .012 + 4, l = clamp((h - b.h(X - e * .8, Z + e * .3, d) * rp) / e * .55 + .5, 0, 1); // güneş soldan
        const f = 1 - Math.exp(-d / b.haze), col = mix(b.col(h, l, X, Z), fogc, f);
        for (let j = Math.max(0, y); j < top; j++) mt.d[j * PW + c] = j - y > 12 && d > b.near * 1.5 ? mix(col, fogc, Math.min(.35, (j - y) * .005)) : col;
        top = Math.max(0, y);
      }
    }
  }
  if (b.front) b.front(mt);
  return { sky, mt };
}

// ---- pist: kesitler, ışık ve nesneler önceden hesaplanır
class Track {
  constructor(S) {
    this.S = S; const N = this.N = S.N; this.curve = new Float32Array(N); this.y = new Float32Array(N); this.items = Array.from({ length: N }, () => []); this.blocks = Array.from({ length: N }, () => []);
    for (let i = 0; i < N; i++) { this.curve[i] = S.curve(i); this.y[i] = S.hill(i); }
    const mk = side => {
      const P = []; for (let i = 0; i < N; i++) P.push(S.prof(i, side)); const K = P[0].length, X = new Float32Array(N * K), Y = new Float32Array(N * K), U = new Float32Array(N * K), M = new Float32Array(N * K * 3), T = [];
      for (let i = 0; i < N; i++) { let len = 0; for (let k = 0; k < K; k++) { X[i * K + k] = P[i][k][0] * side; Y[i * K + k] = P[i][k][1]; if (k) len += Math.hypot(k === 1 && side > 0 && S.cep ? CEP : P[0][k][0] - P[0][k - 1][0], P[0][k][1] - P[0][k - 1][1]); U[i * K + k] = len; T.push(P[i][k][2] || null); } }
      const [lx, ly, lz] = S.sun, ln = Math.hypot(lx, ly, lz);
      for (let i = 0; i < N; i++) for (let k = 0; k < K - 1; k++) {
        const a = i * K + k, c = ((i + 1) % N) * K + k, e1x = X[a + 1] - X[a], e1y = Y[a + 1] - Y[a], e2x = X[c] - X[a], e2y = Y[c] - Y[a] + this.y[(i + 1) % N] - this.y[i];
        let nx = e1y * SL, ny = -e1x * SL, nz = e1x * e2y - e1y * e2x; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
        if (nx * -X[a] + ny * (25 - Y[a]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
        let d = Math.max(0, (nx * lx + ny * ly + nz * lz) / ln); if (S.shadow) d *= S.shadow(i, side, (Y[a] + Y[a + 1]) / 2);
        const am = S.dark ? S.dark(i) : 1; for (let j = 0; j < 3; j++) M[a * 3 + j] = am < 1 ? [.98, .7, .42][j] * (.62 + .38 * Math.abs(nx)) : S.amb[j] * (.86 + .14 * ny) + S.lit[j] * d;
      }
      return { K, X, Y, U, M, T };
    };
    this.L = mk(-1); this.R = mk(1);
    this.len = N * SL; if (S.dress) S.dress(this);
  }
  // ad: SPR içindeki sprite; k: gerçek boyun katı
  put(i, ad, x, k = 1, o = {}) { const s = SPR[ad]; if (!s) throw Error("sprite yok: " + ad); this.items[((i % this.N) + this.N) % this.N].push({ s, x, w: s.wm * k, h: s.hm * k, y: 0, ...o }); }
}
const SPR = {}, CARSPR = {}; // assets.js doldurur

// asfaltın lekesiz hali: çizgiler kalır, gerisi tek renk
const duzYol = t => { if (t._d) return t._d; const A = t.m[0], P = [...A].filter(c => c).sort((a, b) => (a >> 8 & 255) - (b >> 8 & 255)), o = P[P.length >> 1], e = (o >> 8 & 255) * 1.5 + 12; return t._d = new Tex(t.rep, (x, y, s) => { const c = A[y * s + x]; return c && (c >> 8 & 255) > e ? c : o; }, t.size); };
const _x = new Float32Array(400), _y = new Float32Array(400), _z = new Float32Array(400);
class Scene {
  constructor(S, pan) {
    this.S = S; this.T = new Track(S); this.pan = pan || panorama(S); this.t = 0;
    // en üst satır yukarı doğru uzar: yıldız ve bulut dikey çizgi olmasın diye tepe tek renge akar
    if (this.pan.sky) { const d = this.pan.sky.d, P = [...d.subarray(0, PW)].sort((a, b) => (a >> 8 & 255) - (b >> 8 & 255)), o = P[PW * .4 | 0]; for (let y = 0; y < 70; y++) { const k = smooth(0, 70, y); for (let x = 0; x < PW; x++) d[y * PW + x] = mix(o, d[y * PW + x], k); } }
  }
  render(V, cam, movers) {
    const { S, T } = this, W = V.w, H = V.h, N = T.N, hz = cam.hz || .5, F = Math.min(Math.max(W * .62, Math.min(H * .9, W * 1.06)), H * (.985 - hz) * 2.12) * (cam.fov || 1), cx = W / 2, D = Math.min(S.dist || 110, 390);
    const yag = S.rain ? 0 : this.yag || 0, haze = S.haze * (1 - .35 * yag), base = Math.floor(cam.z / SL), fr = cam.z / SL - base, at = i => ((i % N) + N) % N, b0 = at(base);
    const gy = lerp(T.y[b0], T.y[at(b0 + 1)], fr), slope = lerp(T.y[at(b0 + 5)] - T.y[at(b0 + 1)], T.y[at(b0 + 6)] - T.y[at(b0 + 2)], fr) / (4 * SL);
    const hy = H * hz + clamp(slope * F * .55, -H * .12, H * .12), cy = gy + (cam.h || 2.3);
    // gökyüzü + dağlar
    const { sky, mt } = this.pan, off = ((cam.bg | 0) % PW + PW) % PW, soff = ((cam.bg * .8 + this.t * 1.5 | 0) % PW + PW) % PW, bs = F / FB;
    for (let y = 0; y < H; y++) {
      const sy = clamp(Math.round(HZ + (y - hy) / bs), 0, PH - 1) * PW;
      for (let x = 0, p = y * W; x < W; x++, p++) { const u = ((x - cx) / bs | 0) + PW * 2, c = mt.d[sy + (u + off) % PW]; V.d[p] = c || sky.d[sy + (u + soff) % PW]; }
    }
    // kesit konumları
    // kamera parça içinde yolun yönüne sürekli döner; parça sınırında sıçrama olmaz
    let x = 0, dx = 0; const near = 1.6, h0 = fr * T.curve[b0] * SL * SL * KV;
    for (let k = 0; k <= D; k++) { const i = at(b0 + k); _x[k] = x - h0 * (k - fr) - cam.x; _y[k] = T.y[i] - cy; _z[k] = (k - fr) * SL; x += dx; dx += T.curve[i] * SL * SL * KV; }
    // çokgen yolun köşeleri arabanın hizasında dalga yapmasın: kaydırma yumuşak eğriye oturtulur
    { const u = fr + 5.05 / SL, j = u | 0, R = lerp(_x[j], _x[j + 1], u - j) + cam.x, e = lerp(T.curve[b0], T.curve[at(b0 + 1)], fr) * SL * SL * KV * .354, d = e - R; for (let k = 0; k <= D; k++) _x[k] += d; }
    const fogc = hex(S.fog), FR = fogc & 255, FG = fogc >> 8 & 255, FBl = fogc >> 16 & 255, m = [1, 1, 1, 0, 0, 0];
    const by = new Map(); if (movers) for (const o of movers) { let dz = o.z - cam.z; dz = ((dz % T.len) + T.len) % T.len; const big = BUYUK.has(o.car), e = dz - (o.ciz ? 0 : big ? 3 : 2.15), k = Math.max(0, Math.floor((e + fr * SL) / SL)), q = Math.max(0, k - 1); if (k < D && e > 1.6) { if (!by.has(q)) by.set(q, []); by.get(q).push([o, e, k, big]); } }
    const sections = [T.L, T.R];
    let sp1 = [1, 1, 1, 0, 0, 0];
    const arabalar = k => {
      const mv = by.get(k); if (mv) { mv.sort((a, b) => b[1] - a[1]); for (const [o, e, j, big] of mv) { if (o.ciz) { const t = clamp((e + fr * SL) / SL - j, 0, 1), s = F / e; o.ciz(V, cx + (lerp(_x[j], _x[j + 1], t) + o.x) * s, hy - lerp(_y[j], _y[j + 1], t) * s, s, sp1); continue; } // tampon hizası yere oturur; sprite 7,2 m (büyükler 14 m) uzaktan çekilmişti
        const d = big ? 14 : 7.2, r = big ? 3 : 2.15, t = clamp((e + fr * SL) / SL - j, 0, 1), se = F / e, s = se * (d - r) / d, X = cx + (lerp(_x[j], _x[j + 1], t) + o.x) * se, Y = hy - lerp(_y[j], _y[j + 1], t) * se - 2.3 * (d / (d - r) - 1) * s, y = o.yaw || 0; drawCar(V, o.car, clamp(y + (X - cx) / W * -.35, -.6, .6), X, Y, s, sp1, S.night, o.brake, o.memo); if (o.ust) o.ust(V, X, Y, s); } }
    };
    for (let k = D - 1; k >= 0; k--) {
      arabalar(k + 1);
      const i = at(b0 + k), j = at(i + 1); let za = _z[k], zb = _z[k + 1]; if (zb <= near) continue; let ta = 0; if (za < near) { ta = (near - za) / SL; za = near; }
      const qa = 1 / za, qb = 1 / zb, xa = lerp(_x[k], _x[k + 1], ta), xb = _x[k + 1], ya = lerp(_y[k], _y[k + 1], ta), yb = _y[k + 1];
      let f = clamp(1 - Math.exp(-Math.pow(za / haze, 1.6)), 0, 1); if (k > D - 12) f = Math.max(f, (k - D + 12) / 12 * .9); const g = 1 - f;
      m[3] = FR * f; m[4] = FG * f; m[5] = FBl * f; const ban = (i / 3 | 0) & 1 ? 1 : CIZ.bant, ua = i + ta, ub = i + 1;
      const quad = (x1, y1, x2, y2, x3, y3, x4, y4, u1, u2, u3, tex, vs, ek = CIZ.lv) => { // 1-2 yakın kenar, 3-4 uzak kenar
        const r = tex.rep, lv = clamp(Math.log2(tex.size / r * za / F) + .1 + ek | 0, 0, tex.m.length - 1), va = ua * SL / r + (vs || 0), vb = ub * SL / r + (vs || 0);
        const A = cx + (xa + x1) * F * qa, B = hy - (ya + y1) * F * qa, C = cx + (xa + x2) * F * qa, E = hy - (ya + y2) * F * qa, G = cx + (xb + x3) * F * qb, I = hy - (yb + y3) * F * qb, J = cx + (xb + x4) * F * qb, K = hy - (yb + y4) * F * qb;
        if (A < 0 && C < 0 && G < 0 && J < 0 || A > W && C > W && G > W && J > W) return;
        u1 /= r; u2 /= r; u1 += 64; u2 += 64;
        tri(V, A, B, qa, va * qa, u1 * qa, C, E, qa, va * qa, u2 * qa, J, K, qb, vb * qb, u2 * qb, tex, lv, m); tri(V, A, B, qa, va * qa, u1 * qa, J, K, qb, vb * qb, u2 * qb, G, I, qb, vb * qb, u1 * qb, tex, lv, m);
      };
      for (const s of sections) for (let p = s.K - 2; p >= 0; p--) {
        const a = i * s.K + p, c = j * s.K + p, tex = s.T[a + 1]; if (!tex) continue; const bb = p < 2 ? ban : 1;
        m[0] = s.M[a * 3] * g * bb; m[1] = s.M[a * 3 + 1] * g * bb; m[2] = s.M[a * 3 + 2] * g * bb;
        quad(lerp(s.X[a], s.X[c], ta), lerp(s.Y[a], s.Y[c], ta), lerp(s.X[a + 1], s.X[c + 1], ta), lerp(s.Y[a + 1], s.Y[c + 1], ta), s.X[c], s.Y[c], s.X[c + 1], s.Y[c + 1], s.U[a], s.U[a + 1], 0, tex, tex.flow ? this.t * tex.flow : 0);
      }
      const dk = S.dark ? S.dark(i) : 1;
      // yol: doku yolun enine bir tekrar eder
      { let t = typeof S.road === 'function' ? S.road(i) : S.road; if (CIZ.duz) t = duzYol(t); const L = S.roadLit || [1, 1, 1]; const ys = (1 - .3 * yag) * g * ban * dk; m[0] = L[0] * ys; m[1] = L[1] * ys; m[2] = L[2] * ys; const r = t.rep; quad(-RW, 0, RW, 0, -RW, 0, RW, 0, 0, r * .9999, 0, t, 0, CIZ.duz ? 0 : CIZ.lv); }
      const sp = [S.tint[0] * g * dk, S.tint[1] * g * dk, S.tint[2] * g * dk, m[3], m[4], m[5]]; sp1 = sp;
      if (S.rail) for (const r of S.rail(i)) { const q = r.c || [1, 1, 1]; m[0] = sp[0] * q[0]; m[1] = sp[1] * q[1]; m[2] = sp[2] * q[2]; quad(r.x, r.y0, r.x, r.y1, r.x, r.y0, r.x, r.y1, r.t.rep, 0, 0, r.t); }
      if (S.lines) for (const q of S.lines(i)) V.seg(cx + (xa + q[0]) * F * qa, hy - (ya + lerp(q[1], q[2], ta)) * F * qa, cx + (xb + q[0]) * F * qb, hy - (yb + q[2]) * F * qb, Math.max(1, q[3] * F * qa), mix(hex(q[4]), fogc, f), Math.min(1, q[3] * F * qa));
      for (const b of T.blocks[i]) {
        const L = b.side > 0 ? S.wallR : S.wallL; m[0] = L[0] * g; m[1] = L[1] * g; m[2] = L[2] * g; quad(b.x * b.side, 0, b.x * b.side, b.h, b.x * b.side, 0, b.x * b.side, b.h, 0, b.h, 0, b.t);
        if (i === b.i0) { m[0] = S.wallF[0] * g; m[1] = S.wallF[1] * g; m[2] = S.wallF[2] * g; const X1 = cx + (xa + b.x * b.side) * F * qa, X2 = cx + (xa + (b.x + b.d) * b.side) * F * qa, Y1 = hy - ya * F * qa, Y2 = hy - (ya + b.h) * F * qa, r = b.t.rep, lv = clamp(Math.log2(b.t.size / r * za / F) + .1 + CIZ.lv | 0, 0, 4), U = b.d / r, Vv = b.h / r; tri(V, X1, Y1, 1, 0, 9, X2, Y1, 1, U, 9, X2, Y2, 1, U, 9 + Vv, b.t, lv, m); tri(V, X1, Y1, 1, 0, 9, X2, Y2, 1, U, 9 + Vv, X1, Y2, 1, 0, 9 + Vv, b.t, lv, m); }
      }
      if (S.asky && _z[k] > near) { const h = S.asky(i); if (h > 1) for (const e of [-9.2, 9.2]) { const X = cx + (_x[k] + e) * F / _z[k]; V.seg(X, hy - (_y[k] + .5) * F / _z[k], X, hy - (_y[k] + h) * F / _z[k], 1, mix(hex(0xd8c8dc), fogc, f), clamp(.16 * F / _z[k], .16, 1)); } }
      if (_z[k] > near) for (const o of T.items[i]) this.item(V, o, cx + (_x[k] + o.x) * F / _z[k], hy - (_y[k] + o.y) * F / _z[k], F / _z[k], sp, g);
    }
    arabalar(0);
    this.F = F; this.hy = hy; this.cy = cy; this.cx = cx;
  }
  item(V, o, X, Y, s, sp, g) {
    if (o.fog != null) { const f = (1 - g) * o.fog, q = this.S.fog, t = this.S.tint; g = 1 - f; sp = [t[0] * g, t[1] * g, t[2] * g, (q >> 16) * f, (q >> 8 & 255) * f, (q & 255) * f]; }
    const w = o.w * s, h = o.h * s; if (w < 1 || X + w < 0 || X - w > V.w) return;
    const dr = o.drift ? ((this.t * o.drift + o.x * 7) % 60 - 30) * s : 0; X += dr; const sway = o.sway ? Math.sin(this.t * o.sway + o.x) * w * .05 : 0;
    let S = o.s; while (S.w > w * 1.5 && S.w > 6) S = S.half();
    V.blit(S, X - w / 2 + sway, Y - h, w, h, o.self ? [o.self * g + (1 - o.self) * sp[0], o.self * g + (1 - o.self) * sp[1], o.self * g + (1 - o.self) * sp[2], sp[3], sp[4], sp[5]] : sp, o.flip);
    if (o.glow) { const q = o.glow; V.glow(X + (q[0] - .5) * w * (o.flip ? -1 : 1), Y - h * (1 - q[1]), Math.min(q[2] * s * .8, V.w * .05), ...[q[3], q[4], q[5]].map(v => v * g * Math.min(1, .35 + 14 / s) * .8)); }
  }
}
