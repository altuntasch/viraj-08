// Yol halleri: benzin, istasyonda mola ve yemek, radar, birden bastıran yağmur
"use strict";
const MOLA = (() => {
  // sn: yeme süresi; et: menüde görünen etki; sure: etkinin süresi
  const YEMEK = [
    { id: "cay", ad: "ÇAY", et: "NİTRO TAM DOLAR", sn: 1.5 },
    { id: "simit", ad: "SİMİT", et: "EN HIZLISI, NİTRO +1", sn: .6 },
    { id: "menemen", ad: "MENEMEN", et: "40 SN GÜÇLÜ MOTOR", sn: 2.6, sure: 40 },
    { id: "kofte", ad: "KÖFTE", et: "40 SN KİMSE İTEMEZ", sn: 2.3, sure: 40 },
    { id: "ayran", ad: "AYRAN", et: "40 SN YOLA YAPIŞIR", sn: 1.3, sure: 40 }
  ];
  const KOFTE = { bogaz: "SULTANAHMET KÖFTESİ", kopru: "SULTANAHMET KÖFTESİ", galata: "SULTANAHMET KÖFTESİ", izmir: "İZMİR KÖFTE", arhavi: "AKÇAABAT KÖFTESİ", kanyon: "AKÇAABAT KÖFTESİ", coruh: "AKÇAABAT KÖFTESİ", kas: "ŞİŞ KÖFTE", ankara: "KÖFTE EKMEK", eymir: "KÖFTE EKMEK" };
  // kamyon arkası yazıları
  const ARKA = ["HATALIYSAM ARA", "BABAM SAĞOLSUN", "RAMPALARIN USTASIYIM", "SOLLAMA BENİ, SOLLARIM SENİ", "GİDİŞİM SANA OLSUN", "ACELEN VARSA DÜN ÇIKSAYDIN", "KADERİM DİREKSİYONDA", "YAVAŞ GİT, BEKLEYENİN VAR", "MAZOT BİTER, YOL BİTMEZ", "SEN GEÇ, BEN GELİRİM"];
  const DOLUM = .5, RADAR = 46.8, CEZA = 1;
  const depo = () => OYUN.secim.kolay ? 2.5 : 2.3; // dolu depo kaç tur gider
  const etkin = (p, id, t) => p.yedi && p.yedi.id === id && t < p.yedi.son;
  // istasyona kalan yol (parça sayısı); geçtiyse tur kadar
  const uzak = (E, z) => { const N = E.S.T.N; return md(E.S.S.ist - z / SL, N); };
  // bu istasyonda durmazsa yolda kalır mı: bir sonraki istasyona ya da bitişe yetmiyorsa evet
  const yk = p => OYUN.OZ[p.car]?.yak || 1;
  const gerek = (E, p) => { const T = E.S.T.len, u = uzak(E, p.z), s = (u > E.S.T.N - 15 ? u - E.S.T.N : u) * SL + p.z, hedef = Math.min(E.bit, s + T + 60); return s + 120 < E.bit && p.bz * T * depo() / yk(p) * .93 < hedef - p.z; };
  const gir = (E, o, sira, ben) => { const N = E.S.T.N, i0 = Math.floor(o.z / SL) - md(Math.floor(o.z / SL) - E.S.S.ist, N); o.mola = { f: "gir", sira, t: 0, zs: (i0 + 19 - (ben ? sira * 1.1 : 0)) * SL - (ben ? 0 : sira * 6.5), xs: ben ? 8 : 11.6, sec: 0, y: 0, ben, sure: ben ? 0 : 1.8 + Math.random() * 1.8 }; o.yak = 0; };
  // mola boyunca araç kendi yürür: yanaşır, dolar, yer, yola çıkar
  const adim = (E, o, dt) => {
    const m = o.mola; m.t += dt; o.steer = (o.steer || 0) * (1 - Math.min(1, dt * 8)); let hx = 0;
    if (m.f === "gir") { const d = m.zs - o.z, a = o.v * o.v / (2 * Math.max(.4, d)); if (a > 38) m.fr = 1; o.v = Math.max(d > .8 ? 3 : 0, o.v - (m.fr ? a : 3) * dt); hx = clamp((m.xs - o.x) * 4, -1, 1) * Math.min(1, o.v / 10) * 9; o.brake = true; if (d < .8) { o.v = 0; m.f = m.ben ? "sec" : "ye"; m.t = 0; if (m.ben) E.olay("korna", 1, o); } }
    else if (m.f === "sec") { o.bz = Math.min(1, o.bz + DOLUM * dt); const y = Math.abs(o.in) > .5 ? Math.sign(o.in) : 0; if (y !== m.y) { m.y = y; if (y) { m.sec = md(m.sec + y, YEMEK.length); m.t = 0; E.olay("tik", 1, o); } } if (m.onay && m.t > .15 || m.t > (E.chill ? 9 : 2.8)) { m.f = "ye"; m.t = 0; m.sure = E.chill ? 4.5 : YEMEK[m.sec].sn; E.olay("ye", m.sec, o); } }
    else if (m.f === "ye") { if (m.ben) o.bz = Math.min(1, o.bz + DOLUM * dt); if (m.t > m.sure) { if (m.ben) { const y = YEMEK[m.sec]; if (y.id === "cay") o.nit = 3; if (y.id === "simit") o.nit = Math.min(3, o.nit + 1); o.yedi = y.sure && !E.chill ? { id: y.id, son: E.time + y.sure } : null; E.mesaj(o, E.chill ? "YOLUN AÇIK OLSUN" : o.esya ? "HAYDİ YOLA!" : "İKRAM: " + ATMA.ver(E, o).ad, 1.8); o.surt = 0; } m.f = "cik"; m.t = 0; o.brake = false; } }
    else { o.v = Math.min(52, o.v + 21 * dt); hx = clamp(3.2 - o.x, -1, 1) * Math.min(1, o.v / 14) * 6; const bos = [...E.P, ...E.cpu].every(q => { if (q === o || q.mola) return true; const d = q.z - o.z; return Math.abs(d) > 7 || Math.abs(q.x - o.x) > 2.3; }); if (o.x < 3.9 && (bos || m.t > 4)) { o.mola = null; o.pitti = true; if (o.sx != null) o.hedef = o.x; } }
    o.x += hx * dt; o.yaw = (o.yaw || 0) + (clamp(hx * .035, -.3, .3) - (o.yaw || 0)) * Math.min(1, dt * 8); o.z += o.v * dt; o.vx = 0;
  };
  // benzin yakar; biterse araba emekler
  const yak = (E, p, dt) => {
    const e = p.bz; p.bz = Math.max(0, p.bz - p.v * dt / (E.S.T.len * depo()) * (p.ruzgar ? .75 : 1) * yk(p) - (p.yak > 0 ? .014 * dt : 0));
    if (e > .2 && p.bz <= .2) { E.mesaj(p, "BENZİN AZALDI", 1.6); E.olay("az", 1, p); } if (e > 0 && !p.bz) { E.mesaj(p, "BENZİN BİTTİ", 2); E.olay("bos", 1, p); }
  };
  const radar = (E, o, z0) => { const T = E.S.T.len, r = E.S.S.radar * SL; if (Math.floor((z0 - r) / T) === Math.floor((o.z - r) / T) || o.v <= RADAR) return; const ben = E.P.includes(o), uyari = ben && OYUN.secim.kolay && !o.uyari; if (uyari) o.uyari = true; else o.ceza = (o.ceza || 0) + CEZA; if (ben) { o.flas = 1; E.mesaj(o, `RADAR! ${Math.round(o.v * 3.9)} KM/SA` + (uyari ? ", BU SEFERLİK UYARI" : `, +${CEZA} SN CEZA`), 2); E.olay("flas", 1, o); } };
  // yağmur planı: bazı yarışlarda birden bastırır, sonra diner
  const havaKur = E => { E.yag = E.S.S.rain ? 1 : 0; const b = E.mod !== "yaris" ? 1e9 : E.S.S.rain ? 1e9 : Math.random() < .45 ? 22 + Math.random() * 50 : 1e9; E.hava = [b, b + 30 + Math.random() * 25]; };
  const hava = (E, dt) => { if (E.S.S.rain) return; const t = E.time, h = t > E.hava[0] && t < E.hava[1] ? 1 : 0; if (h && !E.yag) for (const p of E.P) E.mesaj(p, E.chill ? "YAĞMUR BAŞLADI" : "YAĞMUR! YOL KAYGAN", 2); E.yag = clamp(E.yag + (h ? dt / 4 : -dt / 6), 0, 1); };

  // ---- ekrana çizim
  const YEL = hex(0xffd23c), WHT = hex(0xfff6e6), BLACK = hex(0x0b0a10), RED = hex(0xf04038), KREM = hex(0xf4e4c4), YES = hex(0x58c878);
  const pompa = (O, x, y, q, c) => { O.rect(x, y, 4 * q, 7 * q, c); O.rect(x + q, y + q, 2 * q, 2 * q, BLACK); O.rect(x + 5 * q, y + 2 * q, q, 4 * q, c); O.rect(x + 4 * q, y + 5 * q, q, q, c); };
  const ibre = (O, p, x, y, w, q, t) => { const az = p.bz < .2, c = az ? Math.sin(t * 10) > -.2 ? RED : BLACK : p.bz < .45 ? YEL : YES; pompa(O, x, y, q, az ? c : WHT); O.rect(x + 8 * q, y, w, 7 * q, BLACK); O.rect(x + 9 * q, y + q, Math.round((w - 2 * q) * p.bz), 5 * q, c); };
  const orta = (O, s, y, c, q, cx = O.w / 2) => text(O, s, Math.round(cx - tw(s, q) / 2), y, c, q);
  const menu = (E, O, p) => {
    const m = p.mola, q = O.q, W = O.w, h = O.h, n = YEMEK.length; if (!m || m.f !== "sec" && m.f !== "ye") return;
    const g = Math.min(56 * q, (W - 12 * q) / n), en = g * n + 8 * q, x0 = Math.round((W - en) / 2), dar = h < 210 * q, y0 = Math.round(h * (dar ? .16 : .2)), ye = m.f === "ye", rk = g * .94, bh = Math.round(rk * .9 + 44 * q);
    for (let y = y0; y < y0 + bh; y++) for (let x = Math.max(0, x0); x < Math.min(W, x0 + en); x++) { const i = y * W + x, c = O.d[i]; O.d[i] = (c & 255) * .16 + 20 | ((c >> 8 & 255) * .16 + 14) << 8 | ((c >> 16 & 255) * .16 + 18) << 16 | 0xff000000; }
    for (let x = x0, k = 0; x < x0 + en; x += 6 * q, k++) O.rect(x, y0 - 4 * q, Math.min(6 * q, x0 + en - x), 4 * q, k & 1 ? WHT : RED); // tente
    orta(O, "ÇAY OCAĞI", y0 + 4 * q, YEL, q); const s = YEMEK[m.sec]; p.kutu = [];
    YEMEK.forEach((y, i) => { const x = x0 + 4 * q + i * g, sec = i === m.sec, S = SPR["ye_" + y.id], k = sec ? 1 + (ye ? .1 * Math.sin(m.t * 18) : .06 * Math.sin(E.time * 6)) : .82, w = rk * k, hh = w * .9, cy = y0 + 15 * q + rk * .45; p.kutu.push([x / W, (y0 - 4 * q) / h, g / W, (bh + 4 * q) / h]); if (ye && !sec) return; let T = S; while (T.w > w * 1.5) T = T.half(); if (sec) O.rect(x + g * .2, cy + rk * .47, g * .6, 2 * q, YEL); O.blit(T, x + g / 2 - w / 2, cy - hh / 2, w, hh, sec ? null : [.62, .62, .66, 0, 0, 0]); });
    const y1 = y0 + 17 * q + Math.round(rk * .9), ad = s.id === "kofte" && KOFTE[E.name] || s.ad; orta(O, ye ? "AFİYET OLSUN" : ad, y1, WHT, q); const et = E.chill ? CHILL.KEYIF[s.id] : s.et; orta(O, et, y1 + 10 * q, KREM, tw(et, q) > W - 8 ? Math.max(1, q - 1) : q);
    const bw = en - 16 * q; O.rect(x0 + 8 * q, y1 + 20 * q, bw, 3 * q, BLACK); O.rect(x0 + 8 * q, y1 + 20 * q, Math.round(bw * clamp(ye ? m.t / m.sure : 1 - m.t / (E.chill ? 9 : 2.8), 0, 1)), 3 * q, ye ? YES : YEL);
  };
  // gösterge: benzin, yemeğin etkisi, istasyon çağrısı
  const hud = (E, O, p, X, Y, w) => {
    const q = O.q, t = E.time; ibre(O, p, X, Y, w, q, t); if (p.done) return;
    if (p.yedi && t < p.yedi.son && !p.mola) { let S = SPR["ye_" + p.yedi.id], k = 20 * q; while (S.w > k * 1.5) S = S.half(); const kx = X + 8 * q + w - k, ky = Y + 10 * q; O.blit(S, kx, ky, k, k * .9); O.rect(kx, ky + k * .9 + q, k, 2 * q, BLACK); O.rect(kx, ky + k * .9 + q, Math.round(k * (p.yedi.son - t) / 40), 2 * q, YES); }
    if (p.mola) return menu(E, O, p); const u = uzak(E, p.z);
    if ((u < 66 || u > E.S.T.N - 13) && gerek(E, p) && t > 8 && !(p.msj && t < p.msj[1])) { const s = "BENZİN VE ÇAY", b = q, x = Math.round(O.w / 2 - (tw(s, b) + 24 * q) / 2), y = O.h * .3 | 0, c = u < 16 || u > 100 ? YEL : WHT; text(O, s, x, y, c, b); for (let i = 0; i < 3; i++) if ((t * 6 | 0) % 4 > i) { const a = x + tw(s, b) + (4 + i * 7) * q; for (let j = 0; j < 7; j++) O.rect(a + (3 - Math.abs(3 - j)) * q, y + j * q, 2 * q, q, YEL); } if (u < 16 || u > 100) orta(O, "SAĞA YANAŞ", y + 11 * q, WHT, q); }
    const r = md(E.S.S.radar - p.z / SL, E.S.T.N); if (r < 34 && t > 4) { const hz = p.v > RADAR, y = O.h * .3 + 24 * q | 0; if (hz) orta(O, "RADAR: 180'İ GEÇME", y, Math.sin(t * 16) > 0 ? RED : WHT, q); }
  };
  // tesisteki dokunuş: menüdeki resme basınca seçer, seçiliye basınca onaylar
  const dokun = (E, p, fx, fy) => { const m = p?.mola; if (!m || m.f !== "sec" || !p.kutu) return false; const i = p.kutu.findIndex(k => fx >= k[0] && fx < k[0] + k[2] && fy >= k[1] && fy < k[1] + k[3]); if (i < 0) return false; if (i !== m.sec) E.olay("tik", 1, p); m.sec = i; m.onay = true; m.t = Math.max(m.t, .16); return true; };
  return { YEMEK, ARKA, gerek, RADAR, etkin, uzak, gir, adim, yak, radar, havaKur, hava, hud, menu, dokun, orta };
})();
