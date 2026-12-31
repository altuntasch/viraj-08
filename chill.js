// Chill mod: yarışsız gezinti. Rakip, benzin, radar, ceza yok; bir tur bitince sıradaki durağa geçilir.
"use strict";
const CHILL = (() => {
  const YER = { kanyon: ["CEHENNEM DERESİ", "ARDANUÇ, ARTVİN"], arhavi: ["ÇİFTE KÖPRÜ", "ARHAVİ, ARTVİN"], coruh: ["ÇORUH VADİSİ", "ARTVİN"], yedigoller: ["YEDİGÖLLER", "BOLU"], bogaz: ["BOĞAZ SAHİLİ", "İSTANBUL"], kopru: ["BOĞAZ KÖPRÜSÜ", "İSTANBUL"], galata: ["GALATA", "İSTANBUL"], izmir: ["KORDON", "İZMİR"], kas: ["KAPUTAŞ YOLU", "KAŞ, ANTALYA"], kapadokya: ["PERİBACALARI", "GÖREME, NEVŞEHİR"], ankara: ["BAŞKENT", "ANKARA"], eymir: ["EYMİR GÖLÜ", "ANKARA"] };
  const TEMPO = [[23.2, "AĞIR AĞIR"], [30.9, "KEYFİNE GÖRE"], [38.6, "RÜZGAR GİBİ"]], EL = 5; // EL: bu kadar saniye dokunulmazsa araba kendi sürer, yazılar çekilir
  const KEYIF = { cay: "TAVŞAN KANI", simit: "SUSAMI BOL", menemen: "EKMEK BANMALIK", kofte: "YANINDA PİYAZ", ayran: "BOL KÖPÜKLÜ" };
  const kur = E => { for (const p of E.P) p.elT = -9; E.tempo ??= 1; E.km ??= 0; E.perde = 1; E.degis = E.hazirla = false; E.cevap = null; E.bas0 = E.P[0].z; };
  const sifir = E => { E.tempo = 1; E.km = 0; };
  const el = (E, p) => E.time - p.elT < EL;
  const tempo = E => { E.tempo = (E.tempo + 1) % TEMPO.length; for (const p of E.P) E.mesaj(p, TEMPO[E.tempo][1], 1.3); E.olay("tik", 1, E.P[0]); };
  // korna: öndeki kenara çekilir, yakındaki araç cevap verir
  const korna = (E, p) => {
    if (E.time < (p.kornaT || 0)) return; p.kornaT = E.time + .5; E.olay("korna", 1, p); let en = 60, y = null; const T = E.S.T.len;
    for (const q of E.cpu) { const d = md(q.z - p.z + T / 2, T) - T / 2; if (d > 3 && d < 45 && Math.abs(q.x - p.x) < 2.6) { q.sx = (q.x > p.x || p.x < -1.5 ? 1 : -1) * 3.5; q.sinyal = 0; q.kac = E.time + 2.5; } if (Math.abs(d) < en) { en = Math.abs(d); y = q; } }
    if (y) E.cevap = { t: E.time + .55, ad: { koyunlu: "mee", dugun: "dugun", tupcu: "tupcu", otobus: "havali", tir: "havali", mikser: "havali", kamyon: "havali" }[y.car] || "bip", p };
  };
  // hedef hız: seçilen tempo, ama öndekine yaklaşınca onun hızına iner
  const hedef = (E, p, hepsi, ark, c) => { let g = p.brake ? 0 : TEMPO[E.tempo][0] - Math.min(5, Math.abs(c) * 900); for (const o of hepsi) { if (o === p || o.mola) continue; const d = ark(p.z, o.z) - OYUN.GOVDE[CARS[o.car]][1] - 2.3; if (d > -1 && d < 26 && Math.abs(o.x - p.x) < OYUN.GOVDE[CARS[o.car]][0] + 1.05) g = Math.min(g, Math.max(0, o.v + (d - 5) * .7)); } return g; };
  const adim = (E, dt) => {
    if (E.cevap && E.time > E.cevap.t) { E.olay(E.cevap.ad, .8, E.cevap.p); E.cevap = null; } for (const p of E.P) if (p.in || p.brake) p.elT = E.time; E.km += E.P[0].v * dt / 1000;
    const yol = Math.max(...E.P.map(p => p.z)) - E.bas0, T = E.S.T.len; if (yol > T * .7 && !E.hazirla) { E.hazirla = true; E.sahne(sonraki(E)); }
    E.perde = clamp(E.perde + (E.degis ? dt / .9 : -dt / 1.1), 0, 1); if (yol > T * .985 && !E.degis && !E.P.some(p => p.mola)) E.degis = true; if (E.degis && E.perde >= 1 && !E.gecti) git(E, sonraki(E));
  };
  const sonraki = E => TUR[(TUR.indexOf(E.name) + 1) % TUR.length];
  const git = async (E, n) => { E.gecti = true; try { if (await E.use(n)) E.durakta?.(n); } finally { E.gecti = E.hazirla = false; } };
  // sakin gösterge: durak adı, yol, hız; el çekilince kaybolur
  const WHT = hex(0xfff6e6), YEL = hex(0xffd23c), BLACK = hex(0x0b0a10);
  const hud = (E, O, p) => {
    const q = O.q, W = O.w, h = O.h, t = E.time, m = 8 * q, [ad, il] = YER[E.name] || ["", ""], orta = (s, y, c, b) => { while (b > 1 && tw(s, b) > W - 8) b--; const x = Math.round((W - tw(s, b)) / 2), e = Math.max(1, b >> 1); for (const [i, j] of [[-e, 0], [e, 0], [0, -e], [0, e], [b, b]]) text(O, s, x + i, y + j, BLACK, b, 0); text(O, s, x, y, c, b, 0); };
    if (E.mod === "bekle") return p === E.P[0] ? orta(E.bekleYazi, h * .3 | 0, YEL, q * 2) : 0; if (p.mola) return MOLA.menu(E, O, p); if (t < 4.2) { const y = h * .24 | 0; orta(ad, y, YEL, q * 3); orta(il, y + 28 * q, WHT, q * 2); return; }
    if (p.msj && t < p.msj[1]) orta(p.msj[0], h * .27 | 0, YEL, q * 2); const u = MOLA.uzak(E, p.z); if (u < 30 && u > 1 && !p.msj) orta("ÇAY OCAĞI SAĞDA", h * .3 | 0, WHT, q);
    if (!el(E, p) && !(p.msj && t < p.msj[1])) return; text(O, ad, m, m, YEL, q); text(O, il, m, m + 11 * q, WHT, q); const k = E.km.toFixed(1).replace(".", ",") + " KM", s = Math.round(p.v * 3.9) + " KM/SA"; text(O, k, W - tw(k, q) - m, m, WHT, q); text(O, s, W - tw(s, q) - m, m + 11 * q, YEL, q);
  };
  // kimse dokunmuyor: tuşlar da çekilir
  const bos = E => !!E.chill && E.time > 9 && E.P.every(p => !el(E, p) && !p.mola && !(p.msj && E.time < p.msj[1] + 2));
  return { bos, YER, KEYIF, TEMPO, EL, kur, sifir, el, tempo, korna, hedef, adim, git, sonraki, hud };
})();
