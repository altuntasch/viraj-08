// Araba içi kamera: konsol, dönen direksiyon, ibreler, dikiz aynası ve aynaya asılı tesbih
"use strict";
const KOKPIT = (() => {
  const KR = hex(0xfff6e6), IBRE = hex(0xff5a28), TAVAN = hex(0x1c171f), TAVAN2 = hex(0x2c2530), CITA = hex(0x4a3c30), SARI = hex(0xe8b040), KIR = hex(0xb8202c);
  const disk = (V, cx, cy, r, c) => { for (let y = Math.max(0, Math.ceil(cy - r)); y <= Math.min(V.h - 1, cy + r); y++) { const e = Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)), a = Math.max(0, Math.round(cx - e)), b = Math.min(V.w - 1, Math.round(cx + e)); for (let x = a; x <= b; x++) V.d[y * V.w + x] = c; } };
  const kat = (c, m) => rgb((c & 255) * m[0], (c >> 8 & 255) * m[1], (c >> 16 & 255) * m[2]);
  // döndürülmüş sprite
  const don = (V, s, cx, cy, R, a, m) => {
    let S = s; while (S.w > R * 3 && S.w > 40) S = S.half(); const c = Math.cos(a), n = Math.sin(a), k = S.w / (2 * R), D = V.d;
    for (let y = Math.max(0, cy - R | 0); y < Math.min(V.h, cy + R); y++) for (let x = Math.max(0, cx - R | 0); x < Math.min(V.w, cx + R); x++) {
      const X = x + .5 - cx, Y = y + .5 - cy, u = (X * c + Y * n) * k + S.w / 2 | 0, v = (Y * c - X * n) * k + S.h / 2 | 0; if (u < 0 || v < 0 || u >= S.w || v >= S.h) continue; const q = S.d[v * S.w + u], al = q >>> 24; if (al < 24) continue;
      const p = y * V.w + x, e = kat(q, m); D[p] = al < 215 ? mix(D[p], e, al / 255) : e;
    }
  };
  // tesbih: iki ucu aynaya bağlı ilmek, alttan imame ve püskül. Viraj ve çarpma savurur.
  const N = 23, tesbih = (E, V, p, hx, hy, L, m) => {
    let T = p.tes; const t = E.time; if (!T || T.L !== L || t < T.t) { T = p.tes = { L, t, a: 0, P: [] }; for (let i = 0; i < N + 4; i++) { const k = i < N ? i / (N - 1) : .5, y = i < N ? 1 - Math.abs(k * 2 - 1) : 1 + (i - N + 1) * .09; T.P.push([Math.sin(k * 6.283) * -.12 * L, y * L, Math.sin(k * 6.283) * -.12 * L, y * L]); } }
    const dt = Math.min(.05, t - T.t); T.t = t; const b = 2 * L / (N - 1) * 1.04, i0 = N >> 1, ax = -(p.steer * Math.min(1, p.v / 20) * 11 + (p.vx || 0) * 2.2) + (p.off ? Math.sin(t * 31) * 6 : 0), n = Math.max(1, Math.ceil(dt * 120)), h = dt / n || 0, g = 9.8;
    const ivme = (p.v - (T.v ?? p.v)) / Math.max(.004, dt); T.v = p.v; T.ob = (T.ob || 0) + (clamp(ivme, -30, 12) - (T.ob || 0)) * Math.min(1, dt * 6);
    for (let s = 0; s < n; s++) {
      T.a += (ax - T.a) * Math.min(1, h * 9); const px2 = L / .32; // tesbih 32 cm
      for (const q of T.P) { const vx = (q[0] - q[2]) * .992, vy = (q[1] - q[3]) * .992; q[2] = q[0]; q[3] = q[1]; q[0] += vx + T.a * px2 * h * h; q[1] += vy + (g + Math.sin(t * 27 + q[1]) * p.darbe * 18) * px2 * h * h; }
      for (let r = 0; r < 14; r++) { const bag = (i, j, u) => { const A = T.P[i], B = T.P[j], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1e-3, e = (d - u) / d / 2; A[0] += dx * e; A[1] += dy * e; B[0] -= dx * e; B[1] -= dy * e; }; for (let i = 0; i < N - 1; i++) bag(i, i + 1, b); for (let i = 1; i < i0; i++) { const A = T.P[i], B = T.P[N - 1 - i], u = .26 * L * Math.sin(Math.PI * Math.min(1, i / i0 * .96)) ** .8, e = u - (B[0] - A[0]); if (e > 0) { A[0] -= e * .3; B[0] += e * .3; } } bag(i0, N, b * .9); for (let i = N; i < N + 3; i++) bag(i, i + 1, b * .8); T.P[0][0] = -.03 * L; T.P[0][1] = 0; T.P[N - 1][0] = .03 * L; T.P[N - 1][1] = 0; }
    }
    const X = q => hx + q[0], Y = q => hy + q[1] * (1 - clamp(T.ob * .004, -.08, .05)), r = Math.max(1.2, L * .036), K = kat(hex(0xd8861c), m), K2 = kat(hex(0x7a3c08), m), PR = kat(KIR, m), PS = kat(SARI, m);
    const son = T.P[N + 3], im = T.P[N + 1]; for (let i = -3; i <= 3; i++) V.seg(X(im), Y(im), X(son) + i * r * .55 + (X(son) - X(im)) * .5, Y(son) + r * 3.2 - Math.abs(i) * r * .25, Math.max(1, r * .5 | 0), i & 1 ? PS : PR);
    disk(V, X(T.P[N]), Y(T.P[N]), r * 1.25, PS); disk(V, X(im), Y(im), r * .9, PS);
    for (let i = 0; i < N; i++) { const q = T.P[i]; disk(V, X(q), Y(q), r, K2); disk(V, X(q) - r * .15, Y(q) - r * .15, r * .78, K); if (r > 1.6) V.set(X(q) - r * .4, Y(q) - r * .4, kat(hex(0xffe0a0), m)); }
  };
  // ayna: arkadaki araçlar renkleriyle görünür
  const ayna = (E, V, p, cx, y, w, h, m, q) => {
    const x0 = Math.round(cx - w / 2), x1 = x0 + Math.round(w), y1 = y + Math.round(h), C = kat(hex(0x141017), [1, 1, 1]); V.rect(Math.round(cx) - 2 * q, 0, 4 * q, y, C); V.rect(x0 - 2 * q, y - 2 * q, x1 - x0 + 4 * q, y1 - y + 4 * q, C); const S = E.S.S, f = S.fog, sis = hex(f), hy = y + h * .36, G = kat(hex(0x5a5862), S.tint);
    for (let j = y; j < y1; j++) { const k = (j - hy) / (h * .64), zemin = k > 0, gen = zemin ? (.04 + k * .62) * w : 0; for (let i = x0; i < x1; i++) { let c; if (!zemin) c = mix(shade(sis, .82), sis, clamp((j - y) / (hy - y), 0, 1)); else c = Math.abs(i - cx) < gen ? Math.abs(i - cx) < Math.max(.6, gen * .03) && ((1 / (k + .06) * 2 + p.z * .09 | 0) & 1) ? KR : G : mix(shade(sis, .55), sis, .25); if (i - x0 + (j - y) * .8 < w * .2 && i - x0 + (j - y) * .8 > w * .12) c = mix(c, KR, .16); if (i >= 0 && i < V.w) V.d[j * V.w + i] = c; } }
    const A = [...E.cpu, ...E.P].filter(o => o !== p).map(o => { let d = p.z - o.z; const T = E.S.T.len; if (!o.rakip) d = md(d + T / 2, T) - T / 2; return [d, o]; }).filter(a => a[0] > 2 && a[0] < 110).sort((a, b) => b[0] - a[0]);
    for (const [d, o] of A) { const s = h * 3.3 / (d + 4), X = cx + (o.x - p.x) * s * 1.0, Y = hy + 1.5 * s, g = OYUN.GOVDE[CARS[o.car]], B = kat(hex(OYUN.RENKH[o.car] || 0x9a98a0), S.tint), yk = g[1] > 2.5 ? 2.3 : 1.15, bx = (a, b, c, e, r) => { const l = Math.max(x0, Math.round(X + a * s)), t = Math.max(y, Math.round(Y - b * s)), R = Math.min(x1, Math.round(X + c * s)), u = Math.min(y1, Math.round(Y - e * s)); if (R > l && u > t) V.rect(l, t, R - l, u - t, r); }; bx(-g[0], .8, g[0], .1, B); bx(-g[0] * .82, yk, g[0] * .82, .78, B); bx(-g[0] * .7, yk - .1, g[0] * .7, .82, kat(hex(0x222a38), S.tint)); const L = hex(0xfff2c0); bx(-g[0] * .92, .62, -g[0] * .5, .42, L); bx(g[0] * .5, .62, g[0] * .92, .42, L); }
  };
  const ciz = (E, V, p) => {
    const W = V.w, H = V.h, q = V.q, S = E.S.S, dik = H > W * 1.15, gece = S.night ? .72 : 1, y = 1 - .25 * (E.yag || 0), m = [S.tint[0] * gece * y, S.tint[1] * gece * y, S.tint[2] * gece * y, 0, 0, 0], sars = Math.round((p.darbe * Math.sin(E.time * 40) * 3 + (p.off && p.v > 8 ? Math.sin(E.time * 37) * 1.2 : 0)) * q);
    const s = SPR.ic_konsol, dx = 355, cx = Math.round(W * (dik ? .42 : .38)), k = Math.max(cx / dx, (W - cx) / (s.w - dx), H * (dik ? .25 : .37) / s.h), X0 = cx - dx * k, Y0 = H - s.h * k + sars + (dik ? 0 : s.h * k * .06);
    // direkler ve tavan
    const T1 = kat(TAVAN, m), T2 = kat(TAVAN2, m), tv = Math.round(H * (dik ? .012 : .025)), pr = W * (dik ? .035 : .05);
    V.poly([[0, 0], [pr * 1.5, 0], [pr * .35, H], [0, H]], T1); V.poly([[pr * 1.5, 0], [pr * 1.5 + 2 * q, 0], [pr * .35 + 2 * q, H], [pr * .35, H]], T2); V.poly([[W, 0], [W - pr * 1.1, 0], [W - pr * .2, H], [W, H]], T1); V.poly([[W - pr * 1.1, 0], [W - pr * 1.1 - 2 * q, 0], [W - pr * .2 - 2 * q, H], [W - pr * .2, H]], T2); V.rect(0, 0, W, tv, T1);
    { const P1 = kat(KIR, m), P2 = kat(SARI, m), a = 5 * q, u = 6 * q; for (let i = 0, x = 0; x < W; i++, x += a) for (let j = 0; j < u; j++) { const e = Math.round(a * .5 * (j / u)); V.rect(x + e, tv + j, a - 2 * e, 1, j > u * .6 ? P2 : i & 1 ? P1 : P2); } } // cam üstü püsküllü şerit
    const aw = Math.min(W * (dik ? .34 : .24), 150 * q), ah = aw * .25, ax = Math.round(W * (dik ? .53 : .56)), ay = Math.round(tv + 11 * q + (E.ustte && dik ? H * .062 : E.ustte && E.P.length > 1 ? H * .05 : 0)); ayna(E, V, p, ax, ay, aw, ah, m, q); tesbih(E, V, p, ax, ay + ah + 2 * q, Math.min(H * .17, aw * .85), m);
    let K = s; while (K.w > s.w * k * 1.5) K = K.half(); V.blit(K, X0, Y0, s.w * k, s.h * k, m); V.rect(0, Math.round(Y0 + s.h * k), W, H, T1);
    // ibreler
    const kad = (gx, gy, r, v, n, kir) => { const x = X0 + gx * k, y = Y0 + gy * k; r *= k; for (let i = 0; i <= n; i++) { const a = (-225 + 270 * i / n) * Math.PI / 180; V.seg(x + Math.cos(a) * r * .74, y + Math.sin(a) * r * .74, x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92, 1, kir && kir(i) ? IBRE : KR, .8); } const a = (-225 + 270 * clamp(v, 0, 1)) * Math.PI / 180; V.seg(x, y, x + Math.cos(a) * r * .84, y + Math.sin(a) * r * .84, Math.max(1, k * 3.4 | 0), IBRE); disk(V, x, y, Math.max(1, r * .11), KR); };
    const vites = [15, 27, 40, 53, 90], n = vites.findIndex(a => p.v < a), dv = clamp((p.v - (n ? vites[n - 1] - 5 : 0)) / (vites[n] - (n ? vites[n - 1] - 5 : 0)), 0, 1); kad(270, 126, 52, p.v * 3.9 / 280, 7); kad(414, 126, 52, p.v < 1 ? .12 : .25 + dv * .62 + Math.sin(E.time * 60) * .006, 8, i => i > 6); kad(510, 140, 27, p.bz ?? 1, 2, i => !i);
    don(V, SPR.ic_direksiyon, X0 + 342 * k, Y0 + 296 * k, 245 * k, p.steer * 1.15 + p.yaw * .8, m);
  };
  return { ciz };
})();
