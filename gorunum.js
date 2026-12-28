// Görünümler: aynı sahne, beş ayrı çizim. "ciz" motorun yolu ve dokuyu nasıl çizeceğini, "son" bitmiş kareyi değiştirir.
"use strict";
const GORUNUM = (() => {
  // 32x32x32 renk tablosu: kare başına nokta başına tek bakış
  const tablo = f => { let t; return () => { if (t) return t; t = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { const [r, g, b] = f((i & 31) / 31, (i >> 5 & 31) / 31, (i >> 10 & 31) / 31); t[i] = rgb(r * 255, g * 255, b * 255); } return t; }; };
  const isik = (r, g, b) => r * .3 + g * .59 + b * .11;
  // kâğıt dokusu, 128x128, döşenir
  let _k; const kagit = () => { if (_k) return _k; _k = new Float32Array(16384); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const w = (a, b, f) => noise(a * f, b * f), u = x / 128, f = 1 - u, n = q => lerp(q(x, y), q(x - 128, y), 1 - f) ; _k[y * 128 + x] = clamp(n((a, b) => w(a + 200, b + 9, .55)) * .55 + n((a, b) => w(a + b * .7 + 400, b * .7 - a * .2 + 300, .28)) * .3 + hash(x, y) * .15, 0, 1) - .5; } return _k; };
  const kopya = V => { if (!V.l || V.l.length !== V.d.length) V.l = new Uint32Array(V.d.length); V.l.set(V.d); return V.l; };
  // komşu dört karenin en düzgün olanının ortalaması: fırça lekesi
  const leke = V => {
    const W = V.w, H = V.h, D = V.d, O = kopya(V), J = [-1 - W, 1 - W, W - 1, W + 1];
    for (let y = 2; y < H - 2; y++) for (let x = 2, p = y * W + 2; x < W - 2; x++, p++) {
      const a = O[p], ga = a & 0xff00; let en = 1 << 24, c0 = 0, c1 = 0, c2 = 0;
      for (let k = 0; k < 4; k++) {
        const j = J[k], dx = k & 1 ? 1 : -1, b = O[p + dx], c = O[p + j - dx], d = O[p + j], gb = b & 0xff00, gc = c & 0xff00, gd = d & 0xff00; let u = ga, v = ga; if (gb > u) u = gb; else if (gb < v) v = gb; if (gc > u) u = gc; else if (gc < v) v = gc; if (gd > u) u = gd; else if (gd < v) v = gd;
        if (u - v < en) { en = u - v; c0 = b; c1 = c; c2 = d; }
      }
      // dört noktanın ortalaması, iki kanal bir arada
      D[p] = ((a & 0xff00ff) + (c0 & 0xff00ff) + (c1 & 0xff00ff) + (c2 & 0xff00ff) >>> 2 & 0xff00ff) | (ga + (c0 & 0xff00) + (c1 & 0xff00) + (c2 & 0xff00) >> 2 & 0xff00) | 0xff000000;
    }
  };
  // pastel boya: her kare renkli kâğıda tebeşir vuruşlarıyla yeniden çizilir. Kâğıdın pürüzü vuruşun arasından görünür.
  const pastelT = tablo((r, g, b) => { const l = isik(r, g, b), k = lerp(l, l * l * (3 - 2 * l), .6), L = .2 + .74 * Math.pow(k, .72), d = 1.5 - .5 * Math.abs(l - .5), s = (1 - k) ** 2; return [L + (r - l) * d + .02 * s, L + (g - l) * d - .035 * s, L + (b - l) * d + .1 * s]; });
  const KAG = [226, 208, 178], YON = 16; let tebesir, vurus; // vurus[boy][yön]: [dx, dy, bastırma]
  const vurusKur = () => [[8.6, 2], [4.6, 1.15]].map(([u, e]) => [...Array(YON)].map((_, k) => { const a = k * Math.PI / YON, c = Math.cos(a), s = Math.sin(a), o = []; for (let y = -u - 1 | 0; y <= u + 1; y++) for (let x = -u - 1 | 0; x <= u + 1; x++) { const t = x * c + y * s, n = Math.abs(-x * s + y * c + .012 * t * t), m = Math.min((u - Math.abs(t)) / 3, 1) * clamp(e + .6 - n, 0, 1); if (m > .1) o.push(x, y, Math.round(m * 64)); } return Int8Array.from(o); }));
  const izgara = (W, H, a) => { const n = [], w = Math.ceil(W / a) + 1, h = Math.ceil(H / a) + 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) n.push([hash(x + 3, y + 7), (x + hash(x, y) - .5) * a | 0, (y + hash(y, x + 9) - .5) * a | 0, hash(x + 50, y + 80)]); n.sort((p, q) => p[0] - q[0]); const X = new Int16Array(n.length), Y = new Int16Array(n.length), J = new Float32Array(n.length); n.forEach((q, i) => { X[i] = clamp(q[1], 0, W - 1); Y[i] = clamp(q[2], 0, H - 1); J[i] = q[3]; }); return { X, Y, J, A: new Uint8Array(n.length).fill(255), n: n.length }; };
  const pastel = V => {
    if (!tebesir) { tebesir = Int8Array.from(kagit(), n => clamp(Math.round(n * 150), -64, 64)); vurus = vurusKur(); } const W = V.w, H = V.h, D = V.d, T = pastelT(), K = tebesir;
    if (!V.pas || V.pas.W !== W || V.pas.H !== H) { V.pas = { W, H, L: [izgara(W, H, 6.7), izgara(W, H, 3.8)], k: 0, kn: new Uint8Array(W * H) }; const m = Math.max(4, W * .014); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const e = Math.min(x, y, W - 1 - x, H - 1 - y), n = noise(x * .09, y * .09) * m * 1.5 + K[(y & 127) << 7 | x & 127] * .05; V.pas.kn[y * W + x] = e < n * .75 ? 1 : 0; } }
    const S = V.pas; leke(V); const O = kopya(V), taze = S.k++ % 5 === 0;
    // zemin: kâğıda sürülüp parmakla dağıtılmış renk
    for (let y = 0, p = 0; y < H; y++) { const ky = (y & 127) << 7; for (let x = 0; x < W; x++, p++) { const c = O[p], q = T[(c >> 3 & 31) | (c >> 11 & 31) << 5 | (c >> 19 & 31) << 10], n = K[ky | x & 127], a = n > 16 ? .22 : n > -8 ? .55 : .74, g = n * .16; D[p] = KAG[0] + ((q & 255) - KAG[0]) * a - g | (KAG[1] + ((q >> 8 & 255) - KAG[1]) * a - g) << 8 | (KAG[2] + ((q >> 16 & 255) - KAG[2]) * a - g) << 16 | 0xff000000; } }
    for (let b = 0; b < 2; b++) {
      const G = S.L[b], vb = vurus[b], ince = b === 1;
      for (let i = 0; i < G.n; i++) {
        const X = G.X[i], Y = G.Y[i], p0 = Y * W + X;
        if (taze || G.A[i] === 255) { const x1 = X < 3 ? 3 : X > W - 4 ? W - 4 : X, y1 = Y < 3 ? 3 : Y > H - 4 ? H - 4 : Y, q = y1 * W + x1, gx = (O[q + 2] >> 8 & 255) - (O[q - 2] >> 8 & 255) + (O[q + 2 + W] >> 8 & 255) - (O[q - 2 + W] >> 8 & 255), gy = (O[q + 2 * W] >> 8 & 255) - (O[q - 2 * W] >> 8 & 255) + (O[q + 2 * W + 1] >> 8 & 255) - (O[q - 2 * W + 1] >> 8 & 255), g = Math.abs(gx) + Math.abs(gy); G.A[i] = g > 34 ? md(Math.round((Math.atan2(gy, gx) / Math.PI + .5) * YON), YON) | (g > 60 ? 64 : 0) : md(Math.round((.80 + (G.J[i] - .5) * .16 + (Y > H * .5 ? -.62 : 0)) * YON), YON); } // kenarda kenarı izler, düzlükte çapraz tarar
        const A = G.A[i]; if (ince && !(A & 64) && G.J[i] > .16) continue; const c = O[p0], q = T[(c >> 3 & 31) | (c >> 11 & 31) << 5 | (c >> 19 & 31) << 10], j = G.J[i], e = (j - .5) * (ince ? 16 : 30), t = (j * 7 % 1 - .5) * 20; let r = (q & 255) + e + t, g = (q >> 8 & 255) + e, l = (q >> 16 & 255) + e - t; r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; l = l < 0 ? 0 : l > 255 ? 255 : l; const C = r | g << 8 | l << 16 | 0xff000000, M = vb[A & 15], bas = ince ? 16 : 26 + j * 14, U = C >>> 1 & 0x7f7f7f;
        for (let k = 0; k < M.length; k += 3) { const x = X + M[k], y = Y + M[k + 1]; if (x < 0 || y < 0 || x >= W || y >= H) continue; const n = M[k + 2] - K[(y & 127) << 7 | x & 127]; if (n > bas) { const p = y * W + x; D[p] = n > bas + 22 ? C : U + (D[p] >>> 1 & 0x7f7f7f) | 0xff000000; } }
      }
    }
    const kn = S.kn; for (let p = 0; p < D.length; p++) if (kn[p]) { const n = K[p & 16383] * .12; D[p] = KAG[0] + 8 - n | KAG[1] + 8 - n << 8 | KAG[2] + 8 - n << 16 | 0xff000000; } // kenarda boyanmamış kâğıt
  };
  // Amiga 500: 4096 renk, belirgin noktalama
  const amigaT = tablo((r, g, b) => { const l = isik(r, g, b), k = v => { v = l + (v - l) * 1.42; v = clamp((v - .5) * 1.16 + .5, 0, 1); return v; }; return [k(r), k(g), k(b)]; });
  const amiga = V => {
    const T = amigaT(), D = V.d, W = V.w, H = V.h;
    for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) { const c = D[p], q = T[(c >> 3 & 31) | (c >> 11 & 31) << 5 | (c >> 19 & 31) << 10], d = BAY[(y & 3) << 2 | x & 3] * 3; let r = (q & 255) + d, g = (q >> 8 & 255) + d, b = (q >> 16 & 255) + d; r = r > 255 ? 240 : r & 240; g = g > 255 ? 240 : g & 240; b = b > 255 ? 240 : b & 240; D[p] = r | r >> 4 | (g | g >> 4) << 8 | (b | b >> 4) << 16 | 0xff000000; }
  };
  // çizgi roman: gölge düz siyaha gömülür, ışık az sayıda düz renge iner, arası tarama ve noktayla geçilir
  const MUR = 0xff1a1012, BOYA = [0xf6ecd2, 0xffd24a, 0xf0962c, 0xd4322c, 0x8c1c2c, 0xe8a878, 0xa86a44, 0x5c3c30, 0x9cc4d0, 0x4a8cb4, 0x24507e, 0x1a2c50, 0x7a68a0, 0x3e2e5e, 0xc87a94, 0x8cb04c, 0x3f7440, 0x1f4434, 0x3aa89c, 0xb4b0a8, 0x787684, 0x44424e].map(h => [h >> 16 & 255, h >> 8 & 255, h & 255]);
  let boyaT; const boya = () => { if (boyaT) return boyaT; boyaT = new Uint32Array(32768); for (let i = 0; i < 32768; i++) { let r = (i & 31) / 31 * 255, g = (i >> 5 & 31) / 31 * 255, b = (i >> 10 & 31) / 31 * 255; const l = r * .3 + g * .59 + b * .11, k = 1.35; r = l + (r - l) * k; g = l + (g - l) * k; b = l + (b - l) * k; let en = 1e9, s = 0; BOYA.forEach((q, j) => { const L = q[0] * .3 + q[1] * .59 + q[2] * .11, a = (q[0] - L) - (r - l), c = (q[1] - L) - (g - l), d = (q[2] - L) - (b - l), u = a * a + c * c + d * d + 1.1 * (L - l) ** 2; if (u < en) { en = u; s = j; } }); const q = BOYA[s]; boyaT[i] = q[0] | q[1] << 8 | q[2] << 16 | 0xff000000; } return boyaT; };
  const kutu = (S, D, T, W, H, r) => { // hızlı kutu bulanığı
    const n = 1 / (2 * r + 1); for (let y = 0; y < H; y++) { const o = y * W; let t = S[o] * r; for (let x = 0; x < r; x++) t += S[o + x]; for (let x = 0; x < W; x++) { t += S[o + (x + r < W ? x + r : W - 1)]; T[o + x] = t * n; t -= S[o + (x > r ? x - r : 0)]; } }
    const t = new Float32Array(W); for (let x = 0; x < W; x++) t[x] = T[x] * r; for (let y = 0; y < r; y++) for (let x = 0; x < W; x++) t[x] += T[y * W + x]; for (let y = 0; y < H; y++) { const a = (y + r < H ? y + r : H - 1) * W, b = (y > r ? y - r : 0) * W, o = y * W; for (let x = 0; x < W; x++) { t[x] += T[a + x]; D[o + x] = t[x] * n; t[x] -= T[b + x]; } }
  };
  const cizgi = V => {
    const D = V.d, W = V.w, H = V.h, N = W * H, T = boya(), w2 = W + 1 >> 1, h2 = H + 1 >> 1; let R = V.rom; if (!R || R.N !== N || R.W !== W) R = V.rom = { N, W, K: [new Uint8Array(256), new Uint8Array(256), new Uint8Array(256)], l: new Uint8Array(N), k: new Float32Array(w2 * h2), b: new Float32Array(w2 * h2), t: new Float32Array(w2 * h2), poz: 0 };
    leke(V); const O = kopya(V), A = R.l; for (let p = 0; p < N; p++) { const c = O[p]; A[p] = (c & 255) * 77 + (c >> 8 & 255) * 143 + (c >> 16 & 255) * 36 >> 8; }
    let top = 0; for (let y = 0, i = 0; y < h2; y++) { const o = y * 2 * W, u = y * 2 + 1 < H ? W : 0; for (let x = 0; x < w2; x++, i++) { const p = o + x * 2; top += R.k[i] = (A[p] + A[p + 1] + A[p + u] + A[p + u + 1]) / 4; } } // çevre parlaklığı yarı boyda
    const ort = top / (w2 * h2); R.poz = R.poz ? R.poz + (ort - R.poz) * .06 : ort; kutu(R.k, R.b, R.t, w2, h2, 2); const kz = clamp(116 / R.poz, .75, 2), B = R.b, cer = Math.max(3, Math.round(W / 110)), e1 = 150 / kz, e2 = 96 / kz, [K1, K2, K3] = R.K; for (let i = 0; i < 256; i++) { const u = i * Math.min(kz, 1.7) / 8; K1[i] = Math.min(31, u * 1.16); K2[i] = Math.min(31, u); K3[i] = Math.min(31, u * .8); }
    for (let y = 0, p = 0; y < H; y++) { const yo = (y >> 1) * w2; for (let x = 0; x < W; x++, p++) {
      if (x < cer || y < cer || x >= W - cer || y >= H - cer) { D[p] = x < cer - 1 || y < cer - 1 || x > W - cer || y > H - cer ? 0xffd8ecf4 : MUR; continue; } // kare çerçevesi
      const a = A[p], g = B[yo + (x >> 1)], v = (a + (a - g) * 2.6) * kz, dl = a - g; // yerel kontrast: kenarın koyu yanı mürekkep olur
      if (v < 52 || dl < -13 && v < 150 || dl < -22) { D[p] = MUR; continue; }
      if (v < 82 && ((x + y) % 5 < (v < 66 ? 3 : 2))) { D[p] = MUR; continue; } // tarama
      const c = O[p], I = a > e1 ? K1 : a > e2 ? K2 : K3, q = T[I[c & 255] | I[c >> 8 & 255] << 5 | I[c >> 16 & 255] << 10];
      if (v < 112) { const X = (x + y) % 6 - 2.5, Y = (x - y + 6000) % 6 - 2.5, u = (112 - v) * .16; if (X * X + Y * Y < u) { D[p] = shade(q, .62); continue; } } // nokta
      D[p] = dl > 17 && v > 150 ? 0xffe8f8ff : q; // kenar ışığı
    } }
  };
  // gerçekçi: film eğrisi, sıcak ışık soğuk gölge, köşe kararması, ince film greni
  let egri, gren; const gercek = (V, o) => {
    const D = V.d, W = V.w, H = V.h, hiz = o.hiz, vy0 = H * .5;
    if (!egri) { egri = [0, 1, 2].map(k => new Float32Array(256).map((_, i) => { const x = i / 255, s = x * x * (3 - 2 * x), v = lerp(x, s, .5); return 255 * clamp(v * [1.06, 1.01, .94][k] + (1 - x) ** 2 * [.0, .012, .022][k], 0, 1); })); gren = Float32Array.from(kagit(), n => n * 5); }
    if (!V.kar || V.kar.length !== D.length) { V.kar = new Float32Array(D.length); V.aki = new Float32Array(D.length); for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) { const u = Math.abs(x / W - .5) * 2, v = (y / H - .5) * 2, b = y > vy0 * .5 ? Math.max(smooth(.8, 1, y / H), u > .58 ? (u - .58) * 2.2 : 0) : 0; V.kar[p] = 1.03 - .26 * ((u * u + v * v) * .5) ** 1.5; V.aki[p] = b > .08 ? b * .045 : 0; } }
    const [A, B, C] = egri, N = gren, KA = V.kar, AK = V.aki, ak = hiz > .2, O = ak ? kopya(V) : D;
    for (let y = 0, p = 0; y < H; y++) {
      const ny = (y * 5 & 127) << 7, dy = (y - vy0) * hiz;
      for (let x = 0; x < W; x++, p++) {
        const c = O[p], a = AK[p]; let r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255;
        if (a > 0 && ak) { const dx = (x - W / 2) * hiz * a, e = dy * a, d = O[(y - e | 0) * W + (x - dx | 0)], f = O[(y - e * 2 | 0) * W + (x - dx * 2 | 0)]; r = (r + (d & 255) + (f & 255)) / 3 | 0; g = (g + (d >> 8 & 255) + (f >> 8 & 255)) / 3 | 0; b = (b + (d >> 16 & 255) + (f >> 16 & 255)) / 3 | 0; } // hızda kenarlar akar
        r = A[r]; g = B[g]; b = C[b]; const k = KA[p], l = (r * .06 + g * .118 + b * .022) * k + N[ny | x * 7 & 127]; r = r * .8 * k + l; g = g * .82 * k + l; b = b * .79 * k + l;
        D[p] = (r < 0 ? 0 : r > 255 ? 255 : r) | (g < 0 ? 0 : g > 255 ? 255 : g) << 8 | (b < 0 ? 0 : b > 255 ? 255 : b) << 16 | 0xff000000;
      }
    }
  };
  const piksel = V => quantize(V.d, V.w, V.h, V.d);
  // en: çözünürlük katı; duz: büyütürken yumuşat
  const L = [
    { id: "piksel", ad: "Piksel", ne: "Oyunun asıl hali", en: 1, ciz: { lv: 0, bant: .94, yum: false, duz: false }, isik: 1, son: piksel },
    { id: "pastel", ad: "Pastel", ne: "Kâğıda tebeşir vuruşları", en: 1, ciz: { lv: 2, bant: .97, yum: false, duz: false }, isik: .7, but: 19, son: pastel },
    { id: "gercek", ad: "Gerçekçi", ne: "Daha keskin, film renginde", en: 1.3, duz: true, ciz: { lv: 0, bant: .985, yum: true, duz: false }, isik: 1.1, son: gercek },
    { id: "amiga", ad: "1990", ne: "Lotus günleri, az renk, şeritli yol", en: .72, ciz: { lv: 4, bant: .74, yum: false, duz: true }, isik: .5, son: amiga },
    { id: "cizgi", ad: "Çizgi roman", ne: "Bol siyah, mürekkep ve tarama", en: 1.18, but: 19, ciz: { lv: 2, bant: 1, yum: false, duz: true }, isik: .4, pat: true, son: cizgi }
  ];
  let simdi = L[0]; const sec = id => { simdi = L.find(g => g.id === id) || L[0]; Object.assign(CIZ, simdi.ciz); return simdi; };
  return { L, sec, get simdi() { return simdi; } };
})();
