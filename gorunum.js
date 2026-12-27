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
  const pastelT = tablo((r, g, b) => { const l = isik(r, g, b), k = lerp(l, l * l * (3 - 2 * l), .75), L = .33 + .64 * Math.pow(k, .8), d = 1.02 - .3 * Math.abs(l - .45), s = (1 - k) ** 2; return [L + (r - l) * d + .015 * s, L + (g - l) * d - .035 * s, L + (b - l) * d * .9 + .085 * s]; });
  let tebesir; const pastel = V => {
    if (!tebesir) tebesir = Int8Array.from(kagit(), n => Math.round(n * 64)); leke(V); const T = pastelT(), K = tebesir, D = V.d, W = V.w, H = V.h; // tebeşir: ton basamakları kâğıdın pürüzüne göre kırılır
    for (let y = 0, p = 0; y < H; y++) { const ky = (y & 127) << 7; for (let x = 0; x < W; x++, p++) {
      const c = D[p], n = K[ky | x & 127], m = n * 3 >> 4; let r = (c & 255) + m, g = (c >> 8 & 255) + m, b = (c >> 16 & 255) + m; if (m < 0) { if (r < 0) r = 0; if (g < 0) g = 0; if (b < 0) b = 0; } else { if (r > 255) r = 255; if (g > 255) g = 255; if (b > 255) b = 255; }
      const q = T[r >> 3 | g >> 3 << 5 | b >> 3 << 10], h = (n * 11 >> 5) + 8, z = n * 7 >> 6; r = q & 255; g = q >> 8 & 255; b = q >> 16 & 255; r = ((r + h & 496) + r >> 1) + z; g = ((g + h & 496) + g >> 1) + z; b = ((b + h & 496) + b >> 1) + z;
      D[p] = (r < 0 ? 0 : r > 255 ? 255 : r) | (g < 0 ? 0 : g > 255 ? 255 : g) << 8 | (b < 0 ? 0 : b > 255 ? 255 : b) << 16 | 0xff000000;
    } }
  };
  // Amiga 500: 4096 renk, belirgin noktalama
  const amigaT = tablo((r, g, b) => { const l = isik(r, g, b), k = v => { v = l + (v - l) * 1.42; v = clamp((v - .5) * 1.16 + .5, 0, 1); return v; }; return [k(r), k(g), k(b)]; });
  const amiga = V => {
    const T = amigaT(), D = V.d, W = V.w, H = V.h;
    for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) { const c = D[p], q = T[(c >> 3 & 31) | (c >> 11 & 31) << 5 | (c >> 19 & 31) << 10], d = BAY[(y & 3) << 2 | x & 3] * 3; let r = (q & 255) + d, g = (q >> 8 & 255) + d, b = (q >> 16 & 255) + d; r = r > 255 ? 240 : r & 240; g = g > 255 ? 240 : g & 240; b = b > 255 ? 240 : b & 240; D[p] = r | r >> 4 | (g | g >> 4) << 8 | (b | b >> 4) << 16 | 0xff000000; }
  };
  // çizgi roman: düz renk, mürekkep çizgisi, gölgede nokta tarama
  const cizgiT = tablo((r, g, b) => { const l = isik(r, g, b), B = [.16, .36, .56, .77, .97]; const L = B[clamp(Math.floor(Math.pow(l, .85) * 5), 0, 4)], s = 1.5, k = l > .02 ? L / l * .75 + .25 : 1; const f = v => clamp(L + (v - l) * s * Math.min(k, 1.8), 0, 1); return [f(r) + .02, f(g), f(b) - .02]; });
  const cizgi = V => {
    const T = cizgiT(), D = V.d, W = V.w, H = V.h, O = kopya(V);
    const G = c => (c & 255) * .5 + (c >> 8 & 255) + (c >> 16 & 255) * .35;
    for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p++) {
      const c = O[p]; let q = T[(c >> 3 & 31) | (c >> 11 & 31) << 5 | (c >> 19 & 31) << 10];
      if (x && y && x < W - 1 && y < H - 1) { const a = G(O[p - 1]), b = G(O[p + 1]), e = G(O[p - W]), f = G(O[p + W]), m = G(c), k = Math.abs(b - a) + Math.abs(f - e); if (k > 92 && m > 90 && m < (a + b + e + f) / 4 + 5) { D[p] = k > 135 ? 0xff24121a : shade(q, .5); continue; } if (m < 62 && ((x + y) & 3) === 0 && ((x - y) & 3) === 0) q = shade(q, .6); }
      D[p] = q;
    }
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
    { id: "pastel", ad: "Pastel", ne: "Pastel boya, kâğıt dokusu", en: 1, ciz: { lv: 1, bant: .95, yum: false, duz: false }, isik: .7, son: pastel },
    { id: "gercek", ad: "Gerçekçi", ne: "Daha keskin, film renginde", en: 1.3, duz: true, ciz: { lv: 0, bant: .985, yum: true, duz: false }, isik: 1.1, son: gercek },
    { id: "amiga", ad: "1990", ne: "Lotus günleri, az renk, şeritli yol", en: .72, ciz: { lv: 4, bant: .74, yum: false, duz: true }, isik: .5, son: amiga },
    { id: "cizgi", ad: "Çizgi roman", ne: "Mürekkep çizgisi, düz renk", en: 1.2, ciz: { lv: 5, bant: .9, yum: false, duz: true }, isik: .4, son: cizgi }
  ];
  let simdi = L[0]; const sec = id => { simdi = L.find(g => g.id === id) || L[0]; Object.assign(CIZ, simdi.ciz); return simdi; };
  return { L, sec, get simdi() { return simdi; } };
})();
