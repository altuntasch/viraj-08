// Türkiye Turu: 12 yarışlık puan serisi. Araba ve rakipler tur boyunca değişmez, puan bu cihazda saklanır.
"use strict";
const SEZON = (() => {
  const PUAN = [10, 7, 5, 3, 2, 1], AN = "viraj-turne"; let D = null;
  try { D = JSON.parse(localStorage.getItem(AN) || "null"); if (D && (!OYUN.RENKH[D.ben] || !Array.isArray(D.rak) || D.rak.length !== 5 || !(D.i >= 0) || !D.p)) D = null; } catch { D = null; }
  const sakla = () => { try { localStorage.setItem(AN, JSON.stringify(D)); } catch {} };
  const ad = c => c === D.ben ? "Sen" : OYUN.ISIM[c][0] + OYUN.ISIM[c].slice(1).toLocaleLowerCase("tr");
  return {
    PUAN, get D() { return D; }, get bitti() { return !!D && D.i >= TUR.length; }, get pist() { return D && TUR[D.i]; },
    basla(car) { D = { i: 0, ben: car, rak: OYUN.RENK.filter(c => c !== car).slice(0, 5), p: {} }; for (const c of [car, ...D.rak]) D.p[c] = 0; sakla(); },
    // yarış sonucu: sıralı araba renkleri
    yaz(sira) { const e = {}; sira.forEach((c, i) => { e[c] = PUAN[i] || 0; D.p[c] = (D.p[c] || 0) + e[c]; }); D.i++; D.son = e; sakla(); return e; },
    durum() { return Object.keys(D.p).sort((a, b) => D.p[b] - D.p[a] || (a === D.ben ? -1 : b === D.ben ? 1 : 0)).map((c, i) => ({ yer: i + 1, ad: ad(c), renk: "#" + OYUN.RENKH[c].toString(16).padStart(6, "0"), ben: c === D.ben, puan: D.p[c], art: D.i && D.son ? D.son[c] || 0 : 0 })); },
    // puan tablosunu listeye yazar
    ciz(ol) { ol.replaceChildren(...this.durum().map(o => { const l = document.createElement("li"), [y, r, a, s] = ["span", "i", "span", "span"].map(n => l.appendChild(document.createElement(n))); l.className = o.ben ? "ben" : ""; y.textContent = o.yer; r.style.background = o.renk; a.textContent = o.ad; s.textContent = o.puan + " puan" + (o.art ? ` (+${o.art})` : ""); return l; })); },
    baslik(AD) { if (!D) return "12 yarış, tek puan tablosu"; if (this.bitti) { const b = this.durum()[0]; return b.ben ? "Türkiye şampiyonusun!" : `Tur bitti, şampiyon ${b.ad}`; } return `${D.i + 1}. yarış: ${AD[TUR[D.i]]}`; }
  };
})();
