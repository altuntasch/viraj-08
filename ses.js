// Radyo, motor ve efektler. Kayıt yok: bütün sesler WebAudio ile o an üretilir.
// Ezgiler bu oyun için yazıldı; yörelerin usulünü, dizisini ve çalgısını taklit eder, var olan bir türkü değildir.
"use strict";
const SES = (() => {
  // diziler: karardan yarım ses uzaklıkları (1.5 = koma sesi)
  const Z = { huseyni: [0, 1.5, 3, 5, 7, 8.8, 10], dor: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10], nihavent: [0, 2, 3, 5, 7, 8, 11], hicaz: [0, 1, 4, 5, 7, 8, 10], kurdi: [0, 1, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11] };
  // ezgi yazımı: "derece/süre", süre yazılmazsa 1 birim; "." es, "|" ölçü çizgisi; 8 = üst karar, 0 ve altı = kararın altı
  const PARCA = [
    { id: "ata", ad: "Ata Diyarı", tur: "Artvin barı", yer: ["kanyon"], birim: .176, olcu: 6, kok: 57, dizi: "dor", calgi: "akordeon", iki: "kemence", bas: "D..a..",
      A: "1 3 4 5/2 5 | 6 5 4 5/3 | 5 4 3 4/2 4 | 3 2 1 2/3 | 1 3 4 5/2 5 | 8 7 6 5/3 | 4 3 2 3 2 1 | 1/3 1/3", Aa: "1 4 4 5 1 5 4 1",
      B: "8/2 8 8 7 6 | 7/2 7 7 6 5 | 6/2 6 6 5 4 | 5/3 5/3 | 8/2 8 9 8 7 | 7 6 5 6/3 | 5 4 3 4 3 2 | 1/3 1/3", Ba: "1 7 4 1 1 4 7 1",
      C: "5 5 5 5 4 3 | 4 4 4 4 3 2 | 3 3 3 3 2 1 | 2/3 5/3 | 5 6 5 4 3 4 | 4 5 4 3 2 3 | 3 4 3 2 1 2 | 1/6", Ca: "1 7 1 5 1 7 5 1",
      form: "AABBCCAABB", vur: ["D..tD.", "k.kk.k"], vur2: ["D.tDtt", "s.ss.s"] },
    { id: "horon", ad: "Çay Horonu", tur: "Karadeniz horonu", yer: ["arhavi", "coruh"], birim: .098, olcu: 7, kok: 62, dizi: "dor", calgi: "kemence", iki: "kemence", bas: "D.D.D..",
      A: "5 5 6 5 4 5/2 | 5 5 6 5 4 3/2 | 4 4 5 4 3 4/2 | 3 3 4 3 2 1/2 | 5 5 6 5 4 5/2 | 8 7 6 5 4 5/2 | 4 5 4 3 2 3/2 | 2 3 2 1 1 1/2", Aa: "1 1 4 1 1 1 7 1",
      B: "8 8 7 8 9 8/2 | 7 7 6 7 8 7/2 | 6 6 5 6 7 6/2 | 5 6 5 4 5 5/2 | 8 8 7 8 9 8/2 | 7 8 7 6 5 6/2 | 5 6 5 4 3 4/2 | 3 2 3 2 1 1/2", Ba: "1 7 4 1 1 4 7 1",
      C: "1 3 1 3 5 3/2 | 1 3 1 3 4 3/2 | 1 3 1 3 5 3/2 | 2 4 3 2 1 1/2 | 5 8 5 8 9 8/2 | 5 8 5 8 7 6/2 | 5 6 5 4 3 4/2 | 3 2 3 2 1 1/2", Ca: "1 1 1 7 1 4 7 1",
      form: "AABBCCAABBCC", vur: ["D.t.D.t", "s.s.s.."], vur2: ["D.D.Dtt", "sksksks"] },
    { id: "gol", ad: "Yedi Göl", tur: "Sakin, orman yolu", yer: ["yedigoller", "eymir"], birim: .25, olcu: 6, kok: 64, dizi: "nihavent", calgi: "ney", iki: "cingirak", bas: "D..a..", arp: "135853",
      A: "5/3 6 5 4 | 3/3 2/3 | 3/2 4 5/2 3 | 2/6 | 4/3 5 4 3 | 2/3 1/3 | 0 1 2 3/2 2 | 1/6", Aa: "1 5 1 5 4 1 5 1",
      B: "8/3 9 8 7 | 8/3 5/3 | 6/3 7 6 5 | 5/6 | 6/2 5 4/2 6 | 5/2 4 3/2 1 | 2 3 4 3 2 0 | 1/6", Ba: "1 1 4 1 4 1 5 1",
      form: "AABBAABB", vur: ["k.....", "...k.."], vur2: ["D..k..", "s.ss.s"] },
    { id: "bogaz", ad: "Boğaz Ekspresi", tur: "İstanbul pop", yer: ["bogaz"], birim: .119, olcu: 16, kok: 57, dizi: "minor", calgi: "synth", iki: "yayli", bas: "D..DD..aD..DD.a.", akor: true,
      A: "5/3 5/3 4/2 5/4 ./4 | 6/3 6/3 5/2 4/4 3/4 | 4/3 4/3 3/2 4/4 5/4 | 3/3 2/3 1/2 1/8 | 5/3 5/3 4/2 5/4 8/4 | 7/3 6/3 5/2 6/4 ./4 | 4/2 5/2 6/2 5/2 4/2 3/2 2/4 | 1/12 ./4", Aa: "1 6 4 1 1 4 7 1",
      B: "8/6 7/2 8/4 9/4 | 10/6 9/2 8/4 7/4 | 8/6 7/2 6/4 5/4 | 7/12 ./4 | 6/6 5/2 6/4 8/4 | 7/6 6/2 5/4 4/4 | 5/2 4/2 3/2 4/2 5/4 2/4 | 1/12 ./4", Ba: "1 3 6 7 4 3 5 1",
      form: "AABBAABB", vur: ["K...S...K...S..k", "h.h.h.h.h.h.h.hh", "D..t..t.D...t.k."], vur2: ["K..kS...K.K.S..k", "hhshhhshhhshhhsh", "D.tkD.t.D.tkt.tk"] },
    { id: "kopru", ad: "Köprü Işıkları", tur: "İstanbul, gece sinti", yer: ["kopru", "galata"], birim: .125, olcu: 16, kok: 55, dizi: "minor", calgi: "yayli", iki: "synth", bas: "D.D.D.D.D.D.D.D.", akor: true, arp: "1358531585135853",
      A: "1/8 5/8 | 6/12 5/4 | 5/8 3/8 | 4/8 2/8 | 1/8 5/8 | 8/12 6/4 | 5/8 7/8 | 9/12 7/4", Aa: "1 6 3 7 1 6 3 7",
      B: "8/4 7/4 8/4 10/4 | 8/12 6/4 | 7/4 5/4 3/4 5/4 | 4/12 2/4 | 8/4 7/4 8/4 10/4 | 12/12 10/4 | 9/8 7/8 | 8/16", Ba: "1 6 3 7 1 3 7 1",
      form: "AABBAABB", vur: ["K...K...K...K...", "..h...h...h...h."], vur2: ["K...S...K...S...", "hhHhhhHhhhHhhhHh"] },
    { id: "efe", ad: "Efe Yolu", tur: "Ege zeybeği", yer: [], birim: .205, olcu: 18, kok: 57, dizi: "huseyni", calgi: "zurna", iki: "baglama", bas: "D...D...D...D.a...",
      A: "5/3 6 5/2 4/2 5/4 4 3 2/2 1/2 | 1/2 2 3 4/2 5/2 4 3 4/2 3 2 1/4 | 8/3 7 6/2 5/2 6/4 5 4 5/4 | 4/2 5 4 3/2 2/2 3 2 1 2 1/6", Aa: "1 4 1 1",
      B: "8/4 9 8 7/2 8/4 7/2 6 5 6/2 | 7/3 6 5/2 6/2 5/4 4 3 4/4 | 5/2 6 5 4/2 5/2 4/2 3/2 4 3 2/4 | 3/2 4 3 2/2 1/2 2 1 0/2 1/6", Ba: "1 4 7 1",
      form: "AABBAABB", vur: ["D...t.D.t...D.t.t.", "..k...k...k....k.k"], vur2: ["D..tt.D.tt..D.tttt", "s.s.s.s.s.s.s.s.s."] },
    { id: "kordon", ad: "Kordon Akşamı", tur: "Ege pop", yer: ["izmir"], birim: .148, olcu: 8, kok: 60, dizi: "major", calgi: "buzuki", iki: "akordeon", bas: "D.a.D.a.", akor: true,
      A: "5 5 3 5 6 5 4 3 | 4/2 2/2 2/4 | 4 4 2 4 5 4 3 2 | 3/2 1/2 1/4 | 5 5 3 5 8 7 6 5 | 6/2 4/2 4/4 | 5 4 3 2 4 3 2 0 | 1/2 1/2 1/4", Aa: "1 5 5 1 1 4 5 1",
      B: "8/2 8 9 8/2 5/2 | 6 7 8 6 5/4 | 4/2 4 5 6/2 4/2 | 3 4 5 3 2/4 | 8/2 8 9 10/2 8/2 | 9 8 7 6 5/4 | 4 5 4 2 5 4 2 0 | 1/2 3/2 1/4", Ba: "1 1 4 5 1 5 5 1",
      form: "AABBAABB", vur: ["K...S...", "h.hhh.hh", "..k...k."], vur2: ["K..kS..k", "hhhhhhhh", "t.kkt.kk"] },
    { id: "dokuz", ad: "Dokuz Sekiz", tur: "Trakya, roman havası", yer: [], birim: .075, olcu: 18, kok: 58, dizi: "hicaz", calgi: "klarnet", iki: "akordeon", bas: "D...a...D...D.a...",
      A: "5/2 5/2 6/2 5/2 4/2 5/2 4/2 3/2 4/2 | 4/2 4/2 5/2 4/2 3/2 4/2 3/2 2/2 3/2 | 3/2 3/2 4/2 3/2 2/2 3/2 2 3 2/2 1/2 | 1/4 5/4 1/4 ./6", Aa: "1 1 7 1",
      B: "8/4 8/4 8/2 7/2 6 7 6/2 5/2 | 7/4 7/4 7/2 6/2 5 6 5/2 4/2 | 6/4 6/4 6/2 5/2 4 5 4/2 3/2 | 5/4 4/4 5/4 ./6", Ba: "1 7 4 1",
      C: "5/6 4 5 6 5 4/2 5/2 3/4 | 4/6 3 4 5 4 3/2 4/2 2/4 | 3/2 4/2 5/2 6/2 5/2 4/2 3 4 3/2 2/2 | 1/4 5/4 1/4 ./6", Ca: "1 4 7 1",
      form: "AABBCCAABBCC", vur: ["D...t...D...t.t.t.", "..k...k...k....k.k"], vur2: ["D.tkt.tkD.tkt.tktk", "s.s.s.s.s.s.s.s.s."] },
    { id: "d400", ad: "D400", tur: "Anadolu rock", yer: ["kas", "kapadokya"], birim: .121, olcu: 16, kok: 52, dizi: "dor", calgi: "fuzz", iki: "org", bas: "D.DD..D.D.DD..a.",
      A: "1/2 1 1 3/2 1/2 4/2 3/2 1/2 0/2 | 1/2 1 1 3/2 1/2 5/2 4/2 3/4 | 1/2 1 1 3/2 1/2 4/2 3/2 1/2 0/2 | 5/2 4/2 3/2 4/2 3/2 2/2 1/4", Aa: "1 1 1 1",
      B: "8/6 7/2 8/2 9/2 8/4 | 7/6 6/2 5/4 7/4 | 6/6 5/2 6/2 7/2 6/4 | 5/12 ./4 | 8/6 7/2 8/2 10/2 9/4 | 8/4 7/4 6/4 5/4 | 4/2 5/2 6/2 5/2 4/2 3/2 2/4 | 1/12 ./4", Ba: "1 7 4 1 1 4 7 1",
      form: "AAAABBAAAABB", vur: ["K..KS..k..K.S...", "h.h.h.h.h.h.h.hh"], vur2: ["K..KS..k.KK.S.ss", "h.h.h.h.h.h.H.h."] },
    { id: "baskent", ad: "Başkent Havası", tur: "Ankara oyun havası", yer: ["ankara"], birim: .112, olcu: 8, kok: 57, dizi: "huseyni", calgi: "baglama", iki: "synth", bas: "D..DD.a.",
      A: "5 5 5 4 5/2 5/2 | 6 5 4 5 4/2 3/2 | 4 4 4 3 4/2 4/2 | 5 4 3 4 3/2 2/2 | 3 3 3 2 3/2 3/2 | 4 3 2 3 2/2 1/2 | 2 3 4 3 2 1 2 0 | 1/2 1/2 1/4", Aa: "1 1 4 1 1 7 7 1",
      B: "8/2 8 7 8/2 8/2 | 9 8 7 8 7/2 6/2 | 7/2 7 6 7/2 7/2 | 8 7 6 7 6/2 5/2 | 6/2 6 5 6/2 5/2 | 5 6 5 4 5/2 5/2 | 4 5 4 3 2 3 2 1 | 1/2 1/2 1/4", Ba: "1 1 7 7 4 1 7 1",
      C: "1 1 3 1 4/2 3/2 | 1 1 3 1 5/2 4/2 | 5 5 6 5 4 4 5 4 | 3 3 4 3 2/2 1/2 | 1 1 3 1 4/2 3/2 | 1 1 3 1 5/2 8/2 | 7 6 5 4 5 4 3 2 | 1/2 1/2 1/4", Ca: "1 1 1 1 1 1 7 1",
      form: "AABBCCAABBCC", vur: ["D.tkD.t.", "K...K...", "..s...s."], vur2: ["DtktD.tk", "K..KK...", "..S...S."] },
    // Ay, By: yaylıların ezgiye verdiği cevap
    { id: "uzunyol", ad: "Uzun Yol Şoförü", tur: "Arabesk, ağır", yer: [], birim: .168, olcu: 16, kok: 57, dizi: "kurdi", calgi: "keman", iki: "yayli", bas: "D...a.D.D...a...", akor: true,
      A: "5/4 ./2 5 6 5/2 4/2 3/4 | 4/4 ./2 4 5 4/2 3/2 2/4 | 3/4 ./2 3 4 3/2 2/2 1/4 | 2 3 2 1 2/4 ./8 | 8/4 ./2 8 9 8/2 7/2 6/4 | 7/4 ./2 7 8 7/2 6/2 5/4 | 6/2 5/2 4/2 5/2 4/2 3/2 2/4 | 1/8 ./8", Aa: "1 7 6 2 4 7 2 1",
      Ay: "./16 | ./16 | ./16 | ./8 5 6 7 8 7 6 5 4 | ./16 | ./16 | ./16 | ./8 8 7 6 5 4 3 2 1",
      B: "8/6 9 8 7/4 8/4 | 9/6 10 9 8/8 | 10/4 9/2 8/2 9/4 8/2 7/2 | 8/8 ./8 | 6/6 7 6 5/4 6/4 | 7/6 8 7 6/8 | 5/2 6/2 5/2 4/2 3/2 4/2 3/2 2/2 | 1/10 ./6", Ba: "1 7 6 1 4 7 2 1",
      By: "./16 | ./12 12 11 10 9 | ./16 | ./8 8 9 10 9 8 7 6 5 | ./16 | ./12 10 9 8 7 | ./16 | ./10 5 4 3 2 1/2",
      form: "AABBAABB", vur: ["D.t...t.D...t.kk", "h...h...h...h..."], vur2: ["D.t.tkt.D.D.t.kk", "h.hhs.h.h.hhs.h."] },
    { id: "gurbet", ad: "Gurbet Otobüsü", tur: "Arabesk, fantezi", yer: [], birim: .134, olcu: 16, kok: 55, dizi: "hicaz", calgi: "elektro", iki: "yayli", bas: "D..aD.a.D..aD.a.", akor: true,
      A: "1 2 3 4 5/2 5/2 4 5 4 3 4/2 ./2 | 3 4 3 2 3/2 3/2 2 3 2 1 2/2 ./2 | 1 2 3 4 5/2 6/2 7 6 5 4 5/2 ./2 | 4 3 2 3 2 1 0 1 1/4 ./4", Aa: "1 2 1 1", Ay: "./14 5 6 | ./14 3 4 | ./14 8 7 | ./12 5 6 7 8",
      B: "8/4 7/2 8/2 9/4 8/4 | 7/4 6/2 7/2 8/4 5/4 | 6/4 5/2 6/2 7/4 6/4 | 5/8 ./8 | 4/4 5/2 6/2 5/4 4/4 | 3/4 4/2 5/2 4/4 3/4 | 2 3 4 5 4/2 3/2 2/2 3/2 2/2 1/2 | 1/8 ./8", Ba: "1 1 4 1 4 2 2 1",
      By: "./16 | ./16 | ./16 | ./8 5 6 7 8 9 8 7 6 | ./16 | ./16 | ./16 | ./8 8 7 6 5 4 3 2 1",
      form: "AABBAABB", vur: ["D.t.t.D.D.t.t.kk", "K...S...K...S..."], vur2: ["D.tkt.D.D.tkt.tk", "K..kS...K.K.S..k", "h.h.h.h.h.h.h.hh"] },
    { id: "halay", ad: "Halay Başı", tur: "Davul zurna, halay", yer: [], birim: .124, olcu: 8, kok: 57, dizi: "huseyni", calgi: "zurna", iki: "zurna", bas: "D...D...",
      A: "5/2 5 4 5/2 6/2 | 5 4 3 4 5/2 5/2 | 4/2 4 3 4/2 5/2 | 4 3 2 3 4/2 4/2 | 3/2 3 2 3/2 4/2 | 3 2 1 2 3/2 3/2 | 2 3 2 1 2/2 0/2 | 1/4 1/4", Aa: "1 1 4 4 1 1 7 1",
      B: "8/2 8 7 8 9 8/2 | 7/2 7 6 7 8 7/2 | 6/2 6 5 6 7 6/2 | 5 6 5 4 5/4 | 8/2 8 7 8 9 8/2 | 7 8 7 6 5/2 6/2 | 5 4 3 4 3 2 1 2 | 1/4 1/4", Ba: "1 7 4 1 1 7 4 1",
      form: "AABBAABB", vur: ["D..DD.t.", "K..K....", "..k..k.k"], vur2: ["D..DD.tk", "K..KK...", "s.s.s.ss"] },
    { id: "gazino", ad: "Sahil Gazinosu", tur: "Seksenler, disko", yer: [], birim: .121, olcu: 16, kok: 57, dizi: "nihavent", calgi: "org", iki: "yayli", bas: "D.a.D.a.D.a.D.a.", akor: true,
      A: "5/2 5 5 6/2 5/2 4/4 3/4 | 4/2 4 4 5/2 4/2 3/4 2/4 | 3/2 3 3 4/2 3/2 2/4 1/4 | 2/2 3/2 4/2 2/2 5/4 ./4 | 5/2 5 5 6/2 5/2 8/4 7/4 | 6/2 6 6 7/2 6/2 5/4 4/4 | 3/2 4/2 3/2 2/2 4/2 3/2 2/2 0/2 | 1/8 ./8", Aa: "1 4 1 5 1 4 5 1", Ay: "./16 | ./16 | ./16 | ./12 5 6 7 8 | ./16 | ./16 | ./16 | ./8 8/2 7/2 8/4",
      B: "8/6 9/2 8/4 7/4 | 8/6 5/2 5/8 | 6/6 7/2 6/4 5/4 | 4/12 ./4 | 4/6 5/2 6/4 8/4 | 7/6 6/2 5/4 3/4 | 4/2 3/2 2/2 3/2 2/4 0/4 | 1/12 ./4", Ba: "1 1 4 5 4 1 5 1",
      form: "AABBAABB", vur: ["K...K...K...K...", "....S.......S...", "..H...H...H...H."], vur2: ["K...K...K...K.k.", "....S..s....S.ss", "hhHhhhHhhhHhhhHh"] }
  ];
  const coz = s => s.split("|").map(b => b.trim().split(/\s+/).map(t => { const [d, u] = t.split("/"); return [d === "." ? null : +d, +(u || 1)]; }));
  for (const p of PARCA) for (const k of "ABC") { if (p[k]) p["n" + k] = coz(p[k]); if (p[k + "y"]) p["y" + k] = coz(p[k + "y"]); }
  const frek = m => 440 * 2 ** ((m - 69) / 12), nota = (p, d) => { const z = Z[p.dizi], i = d - 1; return p.kok + z[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); };

  // ---- çalgılar (c: ses bağlamı, o: çıkış, t: an, f: frekans, u: süre)
  let gurultu; const beyaz = c => { if (gurultu && gurultu.r === c.sampleRate) return gurultu.b; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; gurultu = { r: c.sampleRate, b }; return b; };
  const zarf = (c, o, t, a, tepe, u, r) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(tepe, t + a); g.gain.setValueAtTime(tepe, Math.max(t + a, t + u - r)); g.gain.linearRampToValueAtTime(0, t + u + r); g.connect(o); return g; };
  const vuruz = (c, o, t, tepe, u) => { const g = c.createGain(); g.gain.setValueAtTime(tepe, t); g.gain.exponentialRampToValueAtTime(.0008, t + u); g.connect(o); return g; };
  const osc = (c, tip, f, o, t, u, det = 0) => { const s = c.createOscillator(); s.type = tip; s.frequency.value = f; s.detune.value = det; s.connect(o); s.start(t); s.stop(t + u); return s; };
  const suz = (c, tip, f, q, o) => { const b = c.createBiquadFilter(); b.type = tip; b.frequency.value = f; b.Q.value = q; b.connect(o); return b; };
  const titret = (c, hedef, t, u, hiz, cent) => { const l = c.createOscillator(), g = c.createGain(); l.frequency.value = hiz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(cent, t + Math.min(.25, u * .7)); l.connect(g); for (const h of hedef) g.connect(h.detune); l.start(t); l.stop(t + u); };
  const kirp = c => { if (c._k) return c._k; const e = new Float32Array(257); for (let i = 0; i < 257; i++) e[i] = Math.tanh((i / 128 - 1) * 5); return c._k = e; };
  const CAL = {
    akordeon(c, o, t, f, u) { const g = zarf(c, suz(c, "lowpass", 3400, .5, o), t, .018, .1, u * .92, .03); const L = [osc(c, "square", f, g, t, u + .1, -7), osc(c, "sawtooth", f, g, t, u + .1, 8), osc(c, "square", f * 2, g, t, u + .1, 3)]; if (u > .3) titret(c, L, t, u, 6, 7); },
    kemence(c, o, t, f, u) { const b = suz(c, "peaking", 1700, 1.2, o); b.gain.value = 8; const g = zarf(c, suz(c, "highpass", 420, .5, b), t, .01, .085, u * .95, .02); const L = [osc(c, "sawtooth", f, g, t, u + .1), osc(c, "sawtooth", f * 2 ** (-5 / 12), g, t, u + .1, 5)]; L[0].frequency.setValueAtTime(f * .955, t); L[0].frequency.linearRampToValueAtTime(f, t + .03); if (u > .16) titret(c, L, t, u, 7.5, 22); },
    ney(c, o, t, f, u) { const g = zarf(c, o, t, .07, .17, u, .09); const L = [osc(c, "triangle", f, g, t, u + .2), osc(c, "sine", f * 2, g, t, u + .2)]; titret(c, L, t, u, 5, 16); const n = c.createBufferSource(); n.buffer = beyaz(c); n.loop = true; n.connect(suz(c, "bandpass", f * 2, 3, zarf(c, o, t, .05, .035, u, .08))); n.start(t); n.stop(t + u + .2); },
    synth(c, o, t, f, u) { const l = suz(c, "lowpass", 1200, 3, o); l.frequency.setValueAtTime(5200, t); l.frequency.exponentialRampToValueAtTime(1500, t + Math.min(.4, u)); const g = zarf(c, l, t, .008, .1, u * .9, .04), L = [osc(c, "square", f, g, t, u + .1, -5), osc(c, "sawtooth", f, g, t, u + .1, 6)]; if (u > .4) titret(c, L, t, u, 5.6, 12); },
    yayli(c, o, t, f, u) { const g = zarf(c, suz(c, "lowpass", 2600, .4, o), t, .06, .06, u, .12), L = [-11, 0, 11].map(d => osc(c, "sawtooth", f, g, t, u + .3, d)); osc(c, "sawtooth", f * 2, g, t, u + .3, 4); titret(c, L, t, u, 5.4, 9); },
    zurna(c, o, t, f, u) { const b = suz(c, "peaking", 1500, 1.4, suz(c, "lowpass", 4200, .5, o)); b.gain.value = 9; const g = zarf(c, b, t, .03, .062, u * .96, .04), L = [osc(c, "sawtooth", f, g, t, u + .1), osc(c, "square", f, g, t, u + .1, 6)]; for (const x of L) { x.frequency.setValueAtTime(f * .94, t); x.frequency.linearRampToValueAtTime(f, t + .06); } if (u > .3) titret(c, L, t, u, 5.2, 28); },
    baglama(c, o, t, f, u, b) { const n = u >= b * 2 - .01 ? Math.round(u / b) : 1; for (let i = 0; i < n; i++) { const s = t + i * u / n, l = suz(c, "lowpass", 5200, 1, o); l.frequency.setValueAtTime(6200, s); l.frequency.exponentialRampToValueAtTime(900, s + .28); const g = vuruz(c, l, s, i ? .12 : .2, .34); osc(c, "sawtooth", f, g, s, .36, -4); osc(c, "sawtooth", f, g, s, .36, 5); osc(c, "triangle", f / 2, g, s, .36); const v = c.createBufferSource(); v.buffer = beyaz(c); v.connect(suz(c, "highpass", 3500, 1, vuruz(c, o, s, .05, .02))); v.start(s, Math.random() * .5, .03); } },
    buzuki(c, o, t, f, u, b) { const n = u > b * 1.5 ? Math.round(u / b * 1.5) : 1; for (let i = 0; i < n; i++) { const s = t + i * u / n, l = suz(c, "lowpass", 4200, 1, o), g = vuruz(c, l, s, i ? .1 : .17, .3); osc(c, "triangle", f, g, s, .32); osc(c, "sawtooth", f, g, s, .32, 6); osc(c, "square", f * 2, g, s, .32, -5); } },
    keman(c, o, t, f, u) { const b = suz(c, "peaking", 2300, 1.1, suz(c, "lowpass", 5200, .5, o)); b.gain.value = 6; const g = zarf(c, b, t, .045, .095, u * .97, .06), L = [osc(c, "sawtooth", f, g, t, u + .15, -3), osc(c, "sawtooth", f, g, t, u + .15, 4)]; for (const x of L) { x.frequency.setValueAtTime(f * .915, t); x.frequency.exponentialRampToValueAtTime(f, t + Math.min(.11, u * .5)); } if (u > .25) titret(c, L, t, u, 5.8, 38); },
    elektro(c, o, t, f, u, b) { const n = u >= b * 2 - .01 ? Math.round(u / b) : 1, w = c.createWaveShaper(); w.curve = kirp(c); const son = c.createGain(); son.gain.value = .1; w.connect(suz(c, "lowpass", 3600, .8, son)); son.connect(o); for (let i = 0; i < n; i++) { const s = t + i * u / n, g = vuruz(c, w, s, i ? .22 : .42, .36); osc(c, "sawtooth", f, g, s, .38, -5); osc(c, "sawtooth", f, g, s, .38, 6); osc(c, "triangle", f / 2, g, s, .38); } },
    klarnet(c, o, t, f, u) { const l = suz(c, "lowpass", 2700, .8, o), g = zarf(c, l, t, .016, .13, u * .94, .025), L = [osc(c, "square", f, g, t, u + .1), osc(c, "triangle", f, g, t, u + .1, 4)]; for (const x of L) { x.frequency.setValueAtTime(f * (Math.random() < .3 ? .89 : .965), t); x.frequency.exponentialRampToValueAtTime(f, t + .045); } if (u > .25) titret(c, L, t, u, 6.2, 34); },
    fuzz(c, o, t, f, u) { const w = c.createWaveShaper(); w.curve = kirp(c); const son = c.createGain(); son.gain.value = .11; w.connect(suz(c, "lowpass", 3000, .7, son)); son.connect(o); const g = zarf(c, w, t, .005, .5, u * .92, .03), L = [osc(c, "sawtooth", f, g, t, u + .1), osc(c, "sawtooth", f * 1.5, g, t, u + .1, 3)]; if (u > .4) titret(c, L, t, u, 5.5, 20); },
    org(c, o, t, f, u) { const g = zarf(c, o, t, .01, .045, u * .95, .03), L = [1, 2, 3, 4].map(k => osc(c, "sine", f * k, g, t, u + .1)); titret(c, L, t, u, 6.5, 9); },
    cingirak(c, o, t, f, u) { const g = vuruz(c, o, t, .09, .9); osc(c, "sine", f * 2, g, t, .95); osc(c, "sine", f * 5.4, vuruz(c, o, t, .03, .3), t, .35); }
  };
  const bas = (c, o, t, f, u) => { const g = zarf(c, suz(c, "lowpass", 620, 1, o), t, .008, .085, Math.max(.07, u * .8), .04); osc(c, "triangle", f, g, t, u + .1); osc(c, "square", f, g, t, u + .1, 4); };
  const ses1 = (c, o, t, tip, f, q, g, u) => { const n = c.createBufferSource(); n.buffer = beyaz(c); n.connect(suz(c, tip, f, q, vuruz(c, o, t, g, u))); n.start(t, Math.random() * .7, u + .02); };
  const in_ = (c, o, t, f0, f1, g, u) => { const s = osc(c, "sine", f0, vuruz(c, o, t, g, u), t, u + .02); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + u * .5); };
  const VUR = {
    D: (c, o, t) => { in_(c, o, t, 190, 88, .24, .2); ses1(c, o, t, "bandpass", 800, 1, .16, .05); }, t: (c, o, t) => { ses1(c, o, t, "bandpass", 2600, 2.5, .3, .06); in_(c, o, t, 520, 400, .1, .06); }, k: (c, o, t) => ses1(c, o, t, "bandpass", 3600, 3, .15, .04),
    K: (c, o, t) => { in_(c, o, t, 190, 52, .3, .16); ses1(c, o, t, "highpass", 3000, 1, .06, .012); }, S: (c, o, t) => { ses1(c, o, t, "bandpass", 1900, .8, .42, .15); in_(c, o, t, 240, 170, .2, .09); }, h: (c, o, t) => ses1(c, o, t, "highpass", 8000, 1, .1, .035), H: (c, o, t) => ses1(c, o, t, "highpass", 7000, 1, .11, .16), s: (c, o, t) => ses1(c, o, t, "bandpass", 6200, 2, .1, .05)
  };
  // bir ölçüyü çalar; n: baştan kaçıncı ölçü
  const plan = p => { const L = []; [...p.form].forEach((k, b) => p["n" + k].forEach((nt, i) => L.push([k, i, nt, b]))); return L; };
  const olcu = (c, o, eko, p, t, n) => {
    const P = p._p || (p._p = plan(p)), [k, i, nt, b] = P[n % P.length], tekrar = b % 2, dolu = b >= 2, B = p.birim, ak = p["" + k + "a"].split(" "), kd = +ak[i % ak.length]; let u = 0;
    for (const [d, s] of nt) { if (d != null) { const f = frek(nota(p, d)); CAL[p.calgi](c, eko, t + u * B, f, s * B, B); if (dolu && tekrar && p.iki) { const e = p.iki === "cingirak" || p.iki === "synth" || p.iki === "baglama" ? 0 : p.calgi === p.iki ? 12 : 0; const g = c.createGain(); g.gain.value = .5; g.connect(eko); CAL[p.iki](c, g, t + u * B, f * 2 ** (e / 12), s * B, B); } } u += s; }
    if (p["y" + k] && b) { let u = 0; const g = c.createGain(); g.gain.value = 1.15; g.connect(eko); for (const [d, s] of p["y" + k][i]) { if (d != null) CAL.yayli(c, g, t + u * B, frek(nota(p, d)), s * B, B); u += s; } }
    const kb = (kd - 1) % 7, kokB = z => frek(nota(p, z) - (p.kok > 56 ? 24 : 12)); [...p.bas].forEach((h, j) => { if (h !== ".") { let s = 1; while (j + s < p.bas.length && p.bas[j + s] === "." && s < 4) s++; bas(c, o, t + j * B, h === "a" ? kokB(kb + 1) * 1.4983 : kokB(kb + 1), s * B); } });
    if (p.akor && dolu) for (const e of [0, 2, 4]) { const g = c.createGain(); g.gain.value = .45; g.connect(eko); CAL.yayli(c, g, t, frek(nota(p, kb + 1 + e)), p.olcu * B * .96, B); }
    if (p.arp) [...p.arp].forEach((h, j) => { if (p.id === "gol" || b >= 1) { const g = c.createGain(); g.gain.value = p.id === "gol" ? .55 : .3; g.connect(eko); CAL[p.id === "gol" ? "cingirak" : "synth"](c, g, t + j * B, frek(nota(p, kb + +h)) * (p.id === "gol" ? .5 : 1), B * .8, B); } });
    const V = b % 4 >= 2 ? p.vur2 : p.vur; if (b || p.form.length < 5 || i >= p["n" + k].length / 2) for (const s of V) [...s].forEach((h, j) => { if (VUR[h]) VUR[h](c, o, t + j * B); });
    return p.olcu * B;
  };
  const zincir = (c, cikis) => { const ana = c.createGain(), eko = c.createGain(), d = c.createDelay(.6), g = c.createGain(), s = c.createDynamicsCompressor(); s.threshold.value = -9; s.ratio.value = 5; s.attack.value = .004; s.release.value = .14; const ez = c.createGain(); ez.gain.value = 1.25; const son = c.createGain(); son.gain.value = .85; ana.connect(s); eko.connect(ez); ez.connect(s); ez.connect(d); d.delayTime.value = .23; d.connect(g); g.gain.value = .22; g.connect(d); g.connect(s); s.connect(son); son.connect(cikis); return [ana, eko]; };

  // ---- canlı çalma
  let c, muzikG, motorG, efektG, kanal, pc = null, n = 0, an = 0, sayac; const D = { muzik: .7, motor: .5, istasyon: "oto" }; let pist = "kanyon", degisti = () => {}; try { Object.assign(D, JSON.parse(localStorage.getItem("viraj-ses") || "{}")); } catch {} if (D.istasyon !== "oto" && D.istasyon !== "kapali" && !PARCA.some(p => p.id === D.istasyon)) D.istasyon = "oto";
  const sakla = () => { try { localStorage.setItem("viraj-ses", JSON.stringify(D)); } catch {} };
  // telefon görüşmesi, bildirim, kulaklık değişimi sesi uyutabilir ya da dondurabilir; bekci fark eder, ilk dokunuş uyandırır
  let istek = false, denendi = 0, saat = 0, saatT = 0, sessizT = 0, kuruldu = 0, olcum, gozT = 0; const ORN = new Float32Array(1024), simdi_ = () => performance.now();
  const kurC = () => { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A({ latencyHint: "interactive" }); muzikG = c.createGain(); motorG = c.createGain(); efektG = c.createGain(); olcum = c.createAnalyser(); olcum.fftSize = 1024; for (const g of [muzikG, motorG, efektG]) g.connect(c.destination); kanal = null; M.length = 0; saat = -1; saatT = sessizT = kuruldu = simdi_(); denendi = 0; seviye(); if (!sayac) sayac = setInterval(ilerle, 60); };
  const yenile = () => { const e = c; kurC(); if (e && e !== c) try { e.close().catch(() => {}); } catch {} };
  const ac = () => { istek = true; if (!c) kurC(); if (!c || c.state === "running") return; const t = simdi_(); if (denendi && t - denendi > 700) yenile(); denendi = denendi || t; c.resume().then(() => { denendi = 0; }, () => {}); };
  for (const ad of ["pointerup", "touchend", "click", "keydown"]) addEventListener(ad, () => { if (istek && !document.hidden && c && c.state !== "running") ac(); }, { capture: true, passive: true });
  const bekci = () => { const t = simdi_(); if (t - gozT < 400) return; const uzun = t - gozT > 1500; gozT = t; if (!istek || document.hidden || c.state !== "running" || uzun) { saat = -1; saatT = sessizT = t; return; }
    if (c.currentTime !== saat) { saat = c.currentTime; saatT = t; } else if (t - saatT > 1500 && t - kuruldu > 4000) { yenile(); c.resume().catch(() => {}); return; }
    if (!kanal || !pc) { sessizT = t; return; } olcum.getFloatTimeDomainData(ORN); let m = 0; for (const x of ORN) { if (x !== x) { m = 0; break; } m = Math.max(m, Math.abs(x)); } if (m > 1e-4) sessizT = t; else if (t - sessizT > 2500) { const p = pc; sec(null, true); sec(p, true); sessizT = t; } };
  const seviye = () => { if (!c) return; muzikG.gain.setTargetAtTime(D.muzik * .8, c.currentTime, .05); motorG.gain.setTargetAtTime(D.motor * .34, c.currentTime, .05); efektG.gain.setTargetAtTime(D.motor * .9, c.currentTime, .05); };
  const uygun = () => D.istasyon === "kapali" ? null : D.istasyon === "oto" ? PARCA.find(p => p.yer.includes(pist)) || PARCA[0] : PARCA.find(p => p.id === D.istasyon);
  const sec = (p, sessiz) => { if (p === pc) return; if (kanal && c) { const k = kanal; k.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => k.disconnect(), 1200); } pc = p; kanal = null; if (p && c) { kanal = c.createGain(); kanal.connect(muzikG); kanal.z = zincir(c, kanal); kanal.connect(olcum); n = 0; an = c.currentTime + .15; } if (!sessiz) degisti(p); };
  const ilerle = () => { bekci(); if (c.state !== "running" || !pc) return; if (!kanal) { const p = pc; pc = null; sec(p, true); } if (an < c.currentTime - .3 || an > c.currentTime + 6) an = c.currentTime + .1; while (an < c.currentTime + .45) an += olcu(c, kanal.z[0], kanal.z[1], pc, an, n++); };

  // ---- motor: her oyuncuya bir; vites atar, yan kayar
  const M = []; const motorKur = k => { const g = c.createGain(), l = suz(c, "lowpass", 700, 2, g), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); g.gain.value = 0; g.connect(p); p.connect(motorG); const a = c.createOscillator(), b = c.createOscillator(), e = c.createOscillator(), bg = c.createGain(), eg = c.createGain(); a.type = "sawtooth"; b.type = "square"; e.type = "triangle"; bg.gain.value = .5; eg.gain.value = .9; a.connect(l); b.connect(bg); bg.connect(l); e.connect(eg); eg.connect(l); const r = c.createBufferSource(), rg = c.createGain(), rl = suz(c, "bandpass", 900, .6, rg); r.buffer = beyaz(c); r.loop = true; r.connect(rl); rg.gain.value = 0; rg.connect(p); for (const x of [a, b, e, r]) x.start(); return M[k] = { g, l, p, a, b, e, rg, rl, vites: 0, dev: 0 }; };
  const VIT = [0, 15, 27, 39, 51, 70];
  const motor = (k, v, gaz, kayma, pan, acik) => { if (!c || c.state !== "running") return; const m = M[k] || motorKur(k), t = c.currentTime; if (!acik) { m.g.gain.setTargetAtTime(0, t, .06); m.rg.gain.setTargetAtTime(0, t, .06); return; } while (m.vites < 4 && v > VIT[m.vites + 1]) m.vites++; while (m.vites && v < VIT[m.vites] - 3) m.vites--; const x = clamp((v - VIT[m.vites]) / (VIT[m.vites + 1] - VIT[m.vites]), 0, 1), dev = m.vites ? .52 + x * .48 : .2 + x * .8, f = 42 + dev * 88; m.a.frequency.setTargetAtTime(f, t, .04); m.b.frequency.setTargetAtTime(f * .502, t, .04); m.e.frequency.setTargetAtTime(f * 1.5, t, .04); m.l.frequency.setTargetAtTime(380 + dev * 900 + gaz * 500, t, .05); m.g.gain.setTargetAtTime(.3 + gaz * .16, t, .08); m.rg.gain.setTargetAtTime(kayma ? .5 : v / 64 * .09, t, .05); m.rl.frequency.setTargetAtTime(kayma ? 520 : 1100, t, .05); if (m.p.pan) m.p.pan.value = pan; };
  const sus = () => { M.forEach((_, k) => motor(k, 0, 0, 0, 0, false)); };
  const efekt = (ad, g = 1) => { if (!c || c.state !== "running") return; const t = c.currentTime; if (ad === "carp") { ses1(c, efektG, t, "lowpass", 900, 1, .3 + g * .5, .22); in_(c, efektG, t, 120, 48, .3 + g * .4, .2); } else if (ad === "surt") { ses1(c, efektG, t, "bandpass", 2400, 3, .22 * g, .16); } else if (ad === "nitro") { const n = c.createBufferSource(); n.buffer = beyaz(c); const b = suz(c, "bandpass", 500, 1.1, zarf(c, efektG, t, .05, .5, 1.3, .35)); b.frequency.setValueAtTime(420, t); b.frequency.exponentialRampToValueAtTime(3200, t + .55); b.frequency.exponentialRampToValueAtTime(900, t + 1.7); n.loop = true; n.connect(b); n.start(t); n.stop(t + 1.8); in_(c, efektG, t, 70, 150, .3, .6); }
    else if (ad === "bos") ses1(c, efektG, t, "bandpass", 1500, 4, .16, .05); else if (ad === "kil") [0, 7].forEach((d, i) => osc(c, "square", 587 * 2 ** ((d + g * 2) / 12), vuruz(c, efektG, t + i * .06, .09, .13), t + i * .06, .15)); else if (ad === "gec") [0, 4, 7].forEach((d, i) => osc(c, "triangle", 659 * 2 ** (d / 12), vuruz(c, efektG, t + i * .05, .16, .16), t + i * .05, .18));
    else if (ad === "korna") [0, .17].forEach(d => [392, 494].forEach(f => osc(c, "square", f, zarf(c, efektG, t + d, .01, .07, .11, .02), t + d, .16))); else if (ad === "bip") [370, 466].forEach(f => osc(c, "square", f, zarf(c, efektG, t, .01, .035, .16, .03), t, .22)); else if (ad === "havali") [0, .34].forEach(d => [233, 294, 349].forEach(f => osc(c, "sawtooth", f, zarf(c, efektG, t + d, .03, .035, .26, .05), t + d, .36))); else if (ad === "mee") { const g = zarf(c, efektG, t, .05, .12, .6, .12), s = osc(c, "sawtooth", 330, suz(c, "bandpass", 1100, 1.4, g), t, .75), l = osc(c, "sine", 9, (() => { const k = c.createGain(); k.gain.value = 26; k.connect(s.frequency); return k; })(), t, .75); s.frequency.linearRampToValueAtTime(290, t + .7); } else if (ad === "tik") osc(c, "square", 1180, vuruz(c, efektG, t, .07, .05), t, .06); else if (ad === "az") [0, .22, .44].forEach(d => osc(c, "square", 740, vuruz(c, efektG, t + d, .1, .12), t + d, .14));
    else if (ad === "ye") { if (g === 0) [0, .13, .26, .39].forEach((d, i) => { osc(c, "sine", 2900 + (i & 1) * 420, vuruz(c, efektG, t + d, .13, .3), t + d, .32); osc(c, "sine", 6400, vuruz(c, efektG, t + d, .04, .1), t + d, .12); }); else [0, .19, .38].forEach(d => { ses1(c, efektG, t + d, "bandpass", 1500, 1.5, .3, .07); ses1(c, efektG, t + d + .05, "highpass", 3800, 1, .12, .05); }); } // kaşık şıngırtısı ya da çıtırtı
    else if (ad === "al") [0, 5, 9].forEach((d, i) => osc(c, "square", 784 * 2 ** (d / 12), vuruz(c, efektG, t + i * .055, .1, .12), t + i * .055, .14)); else if (ad === "at") { ses1(c, efektG, t, "bandpass", 900, 1.2, .35, .14); in_(c, efektG, t, 300, 140, .2, .14); }
    else if (ad === "sicrat") { ses1(c, efektG, t, "highpass", 1700, .8, .34, .3); ses1(c, efektG, t + .05, "bandpass", 700, 1.5, .3, .22); } else if (ad === "patla") { in_(c, efektG, t, 190, 60, .6, .18); ses1(c, efektG, t, "lowpass", 1500, 1, .55, .16); ses1(c, efektG, t + .07, "bandpass", 1100, 1.2, .3, .2); }
    else if (ad === "tane") for (let i = 0; i < 12; i++) osc(c, "sine", 2300 + (i * 577 % 1400), vuruz(c, efektG, t + i * .035 + (i * 7 % 5) * .006, .1, .05), t + i * .035, .1);
    else if (ad === "zurna" || ad === "irkil") { const N = ad === "irkil" ? [[587, 0, .3]] : [[587, 0, .16], [698, .15, .16], [784, .3, .5]]; for (const [f, d, s] of N) for (const [k, g2] of [[1, .13], [2.01, .07], [3, .05]]) osc(c, "sawtooth", f * k, zarf(c, efektG, t + d, .015, g2, s, .04), t + d, s + .06); }
    else if (ad === "nazar") [0, 7, 12, 19].forEach((d, i) => osc(c, "sine", 1046 * 2 ** (d / 12), vuruz(c, efektG, t + i * .07, .16, .5), t + i * .07, .55));
    else if (ad === "dugun") [[494, 0, .09], [494, .13, .09], [494, .26, .22], [494, .6, .09], [494, .73, .22]].forEach(([f, d, s]) => [f, f * 1.26].forEach(x => osc(c, "square", x, zarf(c, efektG, t + d, .01, .05, s, .02), t + d, s + .04)));
    else if (ad === "tupcu") [659, 784, 880, 784, 659, 587, 659].forEach((f, i) => osc(c, "triangle", f, vuruz(c, efektG, t + i * .15, .17, .2), t + i * .15, .24));
    else if (ad === "flas") { ses1(c, efektG, t, "highpass", 2600, 1, .5, .05); ses1(c, efektG, t + .08, "bandpass", 4200, 2, .34, .08); osc(c, "sine", 5200, vuruz(c, efektG, t + .1, .05, .5), t + .1, .52); }
    else if (ad === "say") osc(c, "square", 440, vuruz(c, efektG, t, .2, .22), t, .24); else if (ad === "basla") osc(c, "square", 880, vuruz(c, efektG, t, .24, .55), t, .6); else if (ad === "bitti") [0, 4, 7, 12].forEach((d, i) => osc(c, "square", 523 * 2 ** (d / 12), vuruz(c, efektG, t + i * .12, .18, .35), t + i * .12, .4)); };
  // oyun ekranından her karede çağrılır
  let sonSay = 9; const izle = (s, acik) => { if (!c) return; if (!acik || !s || s.mod !== "yaris") return sus(); const iki = s.P.length > 1; s.P.forEach((p, k) => motor(k, p.v, p.brake ? 0 : s.time < 3.6 ? .3 : 1, p.off || p.surt > .5, iki ? (k ? .5 : -.5) : 0, true)); if (!iki && M[1]) motor(1, 0, 0, 0, 0, false); const q = s.chill ? 0 : s.time < .6 ? 9 : s.time < 3.6 ? Math.ceil(3.6 - s.time) : 0; if (q !== sonSay) { if (q > 0 && q < 4) efekt("say"); if (!s.chill && !q && sonSay && sonSay < 9 && s.time < 4) efekt("basla"); sonSay = q; } };
  return {
    PARCA, D, ac, izle, sus, efekt, olcu, zincir, plan, _coz: coz, get simdi() { return uygun(); }, dinle(f) { degisti = f; },
    pist(p) { pist = p; if (c) sec(uygun()); else degisti(uygun()); }, istasyon(i) { D.istasyon = i; sakla(); ac(); sec(uygun()); degisti(uygun()); },
    ileri(d = 1) { const L = ["oto", ...PARCA.map(p => p.id), "kapali"]; const k = D.istasyon === "oto" && uygun() ? L.indexOf(uygun().id) : L.indexOf(D.istasyon); this.istasyon(PARCA[(k - 1 + d + PARCA.length * 2) % PARCA.length].id); },
    ses(tur, v) { D[tur] = v; sakla(); seviye(); }, baslat() { ac(); sec(uygun()); }, dur() { sus(); istek = false; c?.suspend().catch(() => {}); }, devam() { if (c) ac(); }
  };
})();
