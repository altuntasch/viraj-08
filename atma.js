// Rakibe atılanlar: yoldaki bohçalar, altı eşya, isabet etkileri. Rakipler de aynı kurallarla toplar ve kullanır.
"use strict";
const ATMA = (() => {
  const L = [
    { id: "cay", ad: "SICAK ÇAY", ne: "ARKADAKİNİN CAMINA" }, { id: "karpuz", ad: "KARPUZ", ne: "ARKANA YUVARLANIR" }, { id: "tesbih", ad: "TESBİH", ne: "YOLA SAÇILIR" },
    { id: "zurna", ad: "ZURNA", ne: "ÖNDEKİNİ KAÇIRTIR" }, { id: "kolonya", ad: "KOLONYA", ne: "TEMİZLER, NİTRO +1" }, { id: "nazar", ad: "NAZAR BONCUĞU", ne: "GELENİ GERİ YOLLAR" }
  ], BUL = Object.fromEntries(L.map(e => [e.id, e]));
  // önde olana arkaya atılacak, geride kalana öne geçirecek eşya çıkar: [birinci, sonuncu]
  const PAY = { cay: [3, 1], karpuz: [3, 1.2], tesbih: [3, .8], zurna: [.4, 4], kolonya: [1.4, 3], nazar: [2.2, 1.6] };
  const resim = id => id === "cay" ? "ye_cay" : "at_" + id, insan = o => o instanceof OYUN.Player, yarisci = o => (o.rakip || insan(o)) && !o.done && !o.mola;
  const adi = (E, o) => insan(o) ? E.P.length > 1 ? E.P.indexOf(o) + 1 + ". OYUNCU" : "SEN" : OYUN.ISIM[o.car];
  const cek = (E, r) => { const n = E.sirala(), k = n.indexOf(r) / Math.max(1, n.length - 1), W = L.map(e => lerp(PAY[e.id][0], PAY[e.id][1], k)); let u = Math.random() * W.reduce((a, b) => a + b); return L[Math.max(0, W.findIndex(w => (u -= w) < 0))].id; };
  const ver = (E, r) => { r.esya = cek(E, r); r.esT = E.time + (insan(r) ? .25 : 1.5 + Math.random() * 4); return BUL[r.esya]; };

  // bohçalar turda iki yerde, üçü yan yana durur; istasyondan, radardan, tünelden ve keskin virajdan uzak
  const kur = E => {
    E.yer3 = []; if (E.mod !== "yaris") return; const S = E.S, N = S.T.N, uy = i => { i = md(i, N); const a = md(i - S.S.ist + 20, N), b = md(i - S.S.radar + 12, N); if (a < 62 || b < 24 || S.S.tun && S.S.tun(i)) return 1; let c = 0; for (let k = -4; k < 6; k++) c = Math.max(c, Math.abs(S.T.curve[md(i + k, N)])); return c; };
    for (const f of [.36, .8]) { let en = 9, y = 0; for (let k = -26; k <= 26; k++) { const i = Math.round(S.S.ist + N * f + k), c = uy(i) + Math.abs(k) * 1e-5; if (c < en) { en = c; y = md(i, N); } } for (const x of [-3, 0, 3]) E.yer3.push({ tip: "bohca", x, z: y * SL, kapa: 0 }); }
  };
  // kim: atan; geri: nazardan dönen tekrar dönmez
  const vur = (E, q, tip, kim, geri) => {
    const t = E.time, ben = insan(q); if (t < (q.mua || 0) || q.mola || q.done) return false;
    if (t < (q.nazar || 0)) { q.nazar = 0; q.mua = t + 1.2; E.olay("nazar", 1, q, kim); if (ben) E.mesaj(q, "NAZAR DEĞMEZ!", 1.5); if (kim && kim !== q && !geri) { if (vur(E, kim, tip, q, true) && insan(kim)) E.mesaj(kim, "NAZARDAN DÖNDÜ!", 1.6); } return false; }
    const s = ben && OYUN.secim.kolay ? .75 : 1; q.mua = t + (ben ? OYUN.secim.kolay ? 5 : 3.5 : 2.6);
    if (tip === "cay") q.camT = t + 2.4 * s; else if (tip === "karpuz") { q.savT = t + 1.15 * s; q.v *= ben ? .62 : .55; q.yak = 0; } else if (tip === "tesbih") q.kayT = t + 1.7 * s; else { q.irkT = t + .5; q.v = Math.max(20, q.v - 9 * s); q.vx = (q.x > (kim?.x ?? 0) ? 1 : -1) * 8 * s; }
    if (q.darbe != null) q.darbe = Math.max(q.darbe, .55); if (ben) q.yedigiT = t; if (!ben && kim) { q.hirs = 7; q.ref = insan(kim) ? kim : q.ref; }
    E.olay({ cay: "sicrat", karpuz: "patla", tesbih: "tane", zurna: "irkil" }[tip], 1, q, kim);
    if (ben) E.mesaj(q, kim && kim !== q ? `${adi(E, kim)}: ${BUL[tip].ad}!` : BUL[tip].ad + "!", 1.5); if (kim && insan(kim) && kim !== q) { kim.isabet = (kim.isabet || 0) + 1; kim.nit = Math.min(3, kim.nit + .35); E.mesaj(kim, "TAM İSABET! " + (E.P.length > 1 && ben ? adi(E, q) : OYUN.ISIM[q.car]), 1.5); }
    return true;
  };
  const arka = (E, r, en) => E.sirala().filter(q => q !== r && yarisci(q) && q.z < r.z - 1 && r.z - q.z < en).sort((a, b) => b.z - a.z), on = (E, r, en) => E.sirala().filter(q => q !== r && yarisci(q) && q.z > r.z + 1 && q.z - r.z < en).sort((a, b) => a.z - b.z);
  // rakipler bir oyuncuya art arda yüklenmez
  const olur = (E, q) => !insan(q) || E.time > (q.yedigiT ?? -9) + (OYUN.secim.kolay ? 9 : 5);
  const kullan = (E, r) => {
    if (r?.mola) { if (r.mola.f === "sec") r.mola.onay = true; return false; } if (!r || !r.esya || E.mod !== "yaris" || r.done || E.time < Math.max(3.6, r.esT)) return false; const id = r.esya, t = E.time, ben = insan(r);
    if (id === "cay") { const q = arka(E, r, ben ? 75 : 45)[0]; if (!q) { if (ben) { E.mesaj(r, "ARKANDA KİMSE YOK", 1); E.olay("bos", 1, r); r.esT = t + .5; } return false; } r.esya = null; E.olay("at", 1, r); E.yer3.push({ tip: "fincan", x: r.x, z: r.z - 2, h: 1.1, hedef: q, sahip: r, t, bit: t + 2.5 }); return true; }
    if (id === "karpuz") for (const [i, x] of [[0, 0], [1, 2.7], [2, -2.7]]) E.yer3.push({ tip: "karpuz", x: clamp(r.x + x, -4.3, 4.3), z: r.z - 2.4 - i * 2.2, v: Math.max(12, Math.min(r.v, 62) - 10 - i * 5), vx: (Math.random() - .5) * 1.6, sahip: r, t, bit: t + 9 });
    else if (id === "tesbih") { r.sac = t; E.yer3.push({ tip: "tane", x: clamp(r.x, -3, 3), z: r.z - 3, sahip: r, t, bit: t + 14 }); }
    else if (id === "zurna") { r.dalga = t; for (const q of on(E, r, 75)) if (ben || olur(E, q)) vur(E, q, "zurna", r); for (const q of E.cpu) if (!q.rakip && q.sx != null) { const d = md(q.z - r.z + 50, E.S.T.len) - 50; if (d > 2 && d < 100) { q.sx = (q.x > r.x ? 1 : -1) * 3.7; q.sinyal = 0; q.kac = t + 2.5; } } }
    else if (id === "kolonya") { r.camT = r.savT = r.kayT = 0; r.mua = t + 6; r.ferah = t; if (ben) { r.nit = Math.min(3, r.nit + 1); } else r.yak = 1.4; }
    else r.nazar = t + 20;
    r.esya = null; E.olay({ karpuz: "at", tesbih: "tane", zurna: "zurna", kolonya: "sicrat", nazar: "nazar" }[id], 1, r); return true;
  };
  // rakibin eşya kararı
  const dusun = (E, o) => {
    const t = E.time; if (t < o.esT || t < 9) return; const id = o.esya; let y = false; if (id === "kolonya") y = t < Math.max(o.camT || 0, o.savT || 0, o.kayT || 0) || t > o.esT + 7; else if (id === "nazar") y = true;
    else if (id === "zurna") { const q = on(E, o, 60)[0]; y = q && olur(E, q) && q.z - o.z > 6; } else { const q = arka(E, o, id === "cay" ? 42 : 50)[0]; y = q && olur(E, q) && o.z - q.z > (id === "cay" ? 3 : 9); }
    if (!y || !kullan(E, o)) o.esT = Math.max(o.esT, t + .3 - (id === "kolonya" ? .3 : 0));
  };
  const adim = (E, dt, hepsi, ark) => {
    const t = E.time, Y = [...E.P, ...E.cpu.filter(o => o.rakip)].filter(yarisci); for (const o of E.cpu) if (o.rakip && o.esya && yarisci(o)) dusun(E, o);
    for (const e of E.yer3) {
      if (e.tip === "bohca") { if (t < e.kapa) continue; for (const r of Y) if (!r.esya && Math.abs(ark(r.z, e.z)) < 2.4 && Math.abs(r.x - e.x) < 1.45) { e.kapa = t + 2; const y = ver(E, r); if (insan(r)) { E.mesaj(r, y.ad + "!", 1.3); E.olay("al", 1, r); } break; } continue; }
      if (e.tip === "fincan") { const q = e.hedef, d = q.z - e.z; e.z += (q.v - clamp(-d * 3 + 26, 26, 80)) * dt; e.x += (q.x - e.x) * Math.min(1, dt * 7); e.h = 1.1 + Math.max(0, Math.sin((t - e.t) * 5)) * .8; if (e.z <= q.z + 1.5 || !yarisci(q)) { e.bit = 0; if (yarisci(q)) vur(E, q, "cay", e.sahip); } continue; }
      if (e.tip === "karpuz") { e.v += (13 - e.v) * dt * 1.1; e.z += e.v * dt; e.x += e.vx * dt; if (Math.abs(e.x) > 4.6) e.vx = -Math.sign(e.x) * Math.abs(e.vx); for (const q of hepsi) { if (q.mola || q === e.sahip && t < e.t + 2) continue; const G = OYUN.GOVDE[CARS[q.car]]; if (Math.abs(ark(e.z, q.z)) < G[1] + .3 && Math.abs(q.x - e.x) < G[0] + .32) { e.bit = 0; E.yer3.push({ tip: "parca", x: e.x, z: e.z, t, bit: t + .7, v: q.v * .5 }); if (yarisci(q)) vur(E, q, "karpuz", e.sahip); break; } } }
      else if (e.tip === "tane") { for (const q of Y) if (!(q === e.sahip && t < e.t + 3) && Math.abs(ark(e.z, q.z)) < 2.6 && Math.abs(q.x - e.x) < 2.2) vur(E, q, "tesbih", e.sahip); }
      else if (e.tip === "parca") e.z += e.v * dt;
    }
    if (E.yer3.some(e => e.bit != null && t >= e.bit)) E.yer3 = E.yer3.filter(e => e.bit == null || t < e.bit);
  };
  // rakip boş eldeyken öndeki bohçaya yönelir
  const bohca = (E, o, ark) => { if (o.esya) return null; let b = null, en = 9; for (const e of E.yer3) if (e.tip === "bohca" && E.time > e.kapa - .6) { const d = ark(o.z, e.z); if (d > 3 && d < 60 && Math.abs(e.x - o.x) < en) { en = Math.abs(e.x - o.x); b = e; } } return b && b.x; };
  // rakip yerdekini geç fark eder: ağırlık
  const tehlike = (E, o, l, ark) => { let w = 0; for (const e of E.yer3) if (e.tip === "karpuz" || e.tip === "tane") { const d = ark(o.z, e.z); if (d > 0 && d < 9 + 14 * (o.huy || .5) && Math.abs(e.x - l) < 2.1 && e.sahip !== o) w += .06; } return w; };

  // ---- çizim
  const WHT = hex(0xfff6e6), BLACK = hex(0x0b0a10), YEL = hex(0xffd23c), RED = hex(0xe0283a), YES = hex(0x3a9a40);
  const kup = (V, S, x, y, w, m) => { const h = w * S.h / S.w; let T = S; while (T.w > w * 1.5 && T.w > 6) T = T.half(); V.blit(T, x - w / 2, y - h, w, h, m || null); };
  // yoldakiler motorun hareketli listesine katılır
  const yolda = E => E.yer3.filter(e => e.tip !== "bohca" || E.time > e.kapa).map(e => ({
    x: e.x, z: e.z + 7.2, ciz: (V, X, Y, s, m) => {
      const t = E.time; if (e.tip === "bohca") { V.glow(X, Y - .6 * s, s * 1.0, 46, 34, 8); kup(V, SPR.yol_bohca, X, Y - (.14 + .1 * Math.sin(t * 4 + e.x)) * s, 1.45 * s, m); }
      else if (e.tip === "karpuz") kup(V, SPR.yol_karpuz, X, Y - Math.abs(Math.sin(t * 9 + e.x)) * .12 * s, 1.15 * s, m); else if (e.tip === "tane") kup(V, SPR.yol_tane, X, Y + .22 * s, 4.2 * s, m);
      else if (e.tip === "fincan") { kup(V, SPR.ye_cay, X, Y - e.h * s, .8 * s, m); for (let i = 0; i < 4; i++) V.glow(X, Y - (e.h + .5 + i * .2) * s, .16 * s, 40, 40, 38); }
      else { const k = (t - e.t) / .7; for (let i = 0; i < 22; i++) { const a = hash(i, 3) * 6.283, r = (.3 + hash(i, 5) * 1.7) * k * s, q = Math.max(1, s * (.05 + hash(i, 7) * .09) * (1 - k * .5)); V.rect(Math.round(X + Math.cos(a) * r), Math.round(Y - .5 * s - Math.sin(a) * r * .5 - (1.6 * k - 2.6 * k * k) * s * hash(i, 9)), Math.ceil(q), Math.ceil(q), i % 5 ? RED : YES); } }
    }
  }));
  // arabanın üstündekiler: nazar kalkanı, savrulma yıldızları, buhar, zurna dalgası
  const ustunde = (E, V, o, X, Y, s, ben) => {
    const t = E.time; if (t < (o.nazar || 0) && s > 3) { const k = o.nazar - t < 3 && Math.sin(t * 18) > 0 ? .5 : 1; V.glow(X, Y - 1.6 * s, s * .5, 10 * k, 50 * k, 110 * k); kup(V, SPR.at_nazar, X + Math.sin(t * 2.4) * .3 * s, Y - 1.35 * s, .62 * s); }
    if (t < (o.camT || 0) && !ben && s > 3) for (let i = 0; i < 6; i++) { const k = (t * 1.6 + i / 6) % 1; V.glow(X + (hash(i, 2) - .5) * 1.1 * s, Y - (.9 + k * 1.1) * s, (.18 + k * .25) * s, 60 * (1 - k), 52 * (1 - k), 44 * (1 - k)); }
    if (t < (o.savT || 0) && s > 3) for (let i = 0; i < 5; i++) { const a = t * 9 + i * 1.257; const q = Math.max(1, Math.round(.07 * s)); V.rect(Math.round(X + Math.cos(a) * .8 * s), Math.round(Y - 1.55 * s + Math.sin(a) * .2 * s), q, q, i & 1 ? YEL : WHT); }
    if (t - (o.sac ?? -9) < .6) for (let i = 0; i < 26; i++) { const k = (t - o.sac) / .6, q = Math.max(1, Math.round(.075 * s * (1 + k))); V.rect(Math.round(X + (hash(i, 5) - .5) * (.6 + k * 3.4) * s), Math.round(Y - (1 - k * 1.5 + (1.6 * k - 1.9 * k * k) * hash(i, 6)) * s), q, q, i % 4 ? hex(0xf0a020) : WHT); }
    if (t - (o.dalga ?? -9) < .8) for (let j = 0; j < 3; j++) { const k = (t - o.dalga) * 1.6 - j * .16; if (k < 0 || k > 1) continue; const r = (.6 + k * 4) * s, a0 = 3.5, n = 22; let px, py; for (let i = 0; i <= n; i++) { const a = a0 + i / n * 2.42, x = X + Math.cos(a) * r, y = Y - .7 * s + Math.sin(a) * r * .55; if (i) V.seg(px, py, x, y, Math.max(2, .1 * s * (1 - k * .5)), j & 1 ? WHT : YEL, 1 - k * k); px = x; py = y; } }
    if (t - (o.ferah ?? -9) < .9) for (let i = 0; i < 16; i++) { const k = (t - o.ferah) / .9; V.glow(X + (hash(i, 4) - .5) * 2.4 * s, Y - (hash(i, 6) * 1.4 + k * .8) * s, .16 * s, 110 * (1 - k), 120 * (1 - k), 50 * (1 - k)); }
  };
  // cama dökülen çay: dağınık leke, aşağı süzülen ince damlalar; ortada görecek kadar aralık kalır
  const leke = (t0, w, h) => {
    const M = new Float32Array(w * h), R = i => hash(i, t0 * 97 | 0), B = []; for (let i = 0; i < 15; i++) { const a = R(i) * 6.283, d = .1 + R(i + 40) * .42; B.push([w * (.5 + Math.cos(a) * d * 1.15), h * (.40 + Math.sin(a) * d * .8), Math.min(w, h) * (.05 + R(i + 80) ** 1.6 * .15)]); }
    for (let i = 0; i < 46; i++) { const [x, y, r] = B[i % 15], a = R(i + 120) * 6.283, d = r * (1.1 + R(i + 170) * 1.3); B.push([x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.08 + R(i + 220) * .2)]); }
    for (const [x, y, r] of B) { const e = r * 2.2; for (let j = Math.max(0, y - e | 0); j < Math.min(h, y + e); j++) for (let i = Math.max(0, x - e | 0); i < Math.min(w, x + e); i++) { const n = 1 + .22 * Math.sin(Math.atan2(j - y, i - x) * 5 + x) + .12 * Math.sin(Math.atan2(j - y, i - x) * 9 + y), d2 = ((i - x) ** 2 + (j - y) ** 2) / (r * r * n * n); if (d2 < 4) M[j * w + i] += Math.max(0, 1 - d2 / 4) ** 3 * 1.9; } }
    return { M, w, h, D: B.slice(0, 13).map(([x, y, r], i) => [x + (R(i + 300) - .5) * r, y + r * .6, Math.max(1, r * .13), h * (.12 + R(i + 330) * .4)]) };
  };
  const cam = (E, V, p) => {
    const kal = (p.camT || 0) - E.time; if (kal <= 0) return; const D = V.d, W = V.w, H = V.h, w = W >> 1, h = H >> 1; let L = p.leke; if (!L || L.t !== p.camT || L.w !== w || L.h !== h) { L = p.leke = leke(p.camT, w, h); L.t = p.camT; L.t1 = E.time; }
    const yas = E.time - L.t1, k = Math.min(1, kal * 1.7), es = .55 + (1 - k) * .9, bu = .16 * k, M = L.M.slice(); for (const [x, y, r, u] of L.D) { const son = y + u * Math.min(1, yas / 1.7); for (let j = y | 0; j < Math.min(h, son); j++) { const q = r * (1 + .7 * Math.max(0, 1 - (son - j) / (r * 5))); for (let i = Math.max(0, x - q | 0); i <= Math.min(w - 1, x + q); i++) M[j * w + i] += .75; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = y * W + x, c = D[o], jj = Math.min(h - 1, y >> 1) * w, ii = Math.min(w - 1, x >> 1), m = M[jj + ii]; let R = (c & 255) * (1 - bu) + 240 * bu, G = (c >> 8 & 255) * (1 - bu) + 222 * bu, B = (c >> 16 & 255) * (1 - bu) + 200 * bu;
      if (m > es) { const kn = m < es + .16, ust = jj >= w && M[jj - w + ii] <= es, a = kn ? .9 : .74; if (ust) { R = R * .4 + 150; G = G * .4 + 110; B = B * .4 + 70; } else { R = R * (1 - a) + (kn ? 84 : 142) * a; G = G * (1 - a) + (kn ? 30 : 58) * a; B = B * (1 - a) + (kn ? 8 : 14) * a; } }
      D[o] = R | G << 8 | B << 16 | 0xff000000;
    }
  };
  // bilgisayarda eldeki eşya kutusu
  const kutu = (E, O, p, x, y, a) => { const q = O.q; O.rect(x, y, a, a, BLACK); O.rect(x + q, y + q, a - 2 * q, a - 2 * q, hex(p.esya ? 0x5a2a4a : 0x241c2a)); if (!p.esya) return; kup(O, SPR[resim(p.esya)], x + a / 2, y + a - q * 2, a - 4 * q); const s = BUL[p.esya].ad; text(O, s, x + a - tw(s, q), y - 10 * q, YEL, q); };
  return { L, BUL, resim, kur, kullan, adim, bohca, tehlike, ver, vur, yolda, ustunde, cam, kutu, kup };
})();
