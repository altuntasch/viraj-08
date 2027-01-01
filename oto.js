// Seçilebilir arabalar: ad, huy, gövde. Yeni arabaların resmi (oto/*.js) ancak seçilince yüklenir.
"use strict";
// huy: son sürat, hızlanma, savrulma · gov: yarı en, yarı boy, ağırlık · isik: stop lambası x, yükseklik
// oz: nit nitro dolumu, sure nitro süresi, yak yakıt, dis yol dışında yavaşlama, don direksiyon, carp çarpınca hız kaybı, korna öndekini kenara çeker
const OTO = {
  sahin: { ad: "Şahin", ne: "Nitrosu en çabuk dolan", renk: 0xe8e8e4, huy: [62, 16.5, 1], gov: [.88, 2.15, 1], isik: [.56, .77], oz: { nit: 1.3 } },
  toros: { ad: "Toros", ne: "Yoldan çıkınca az yavaşlar", renk: 0xd0b888, huy: [61, 16.5, .88], gov: [.88, 2.2, 1.1], isik: [.5, .67], oz: { dis: .3 } },
  anadol: { ad: "Anadolu", ne: "Çabuk kalkar, çarpınca savrulur", renk: 0xd84a30, huy: [61.5, 19, .88], gov: [.86, 2.1, .85], isik: [.7, .78], oz: { carp: 1.12 } },
  broadway: { ad: "Bulvar", ne: "Dengeli, hiçbir huyu uç değil", renk: 0x9a3050, huy: [62, 16.5, .88], gov: [.88, 2.1, 1.05], isik: [.55, .78], oz: { yak: .9, nit: 1.1 } },
  murat: { ad: "Hacı Murat", ne: "Az yakar, son sürati düşük", renk: 0xa8c47c, huy: [60, 16.5, .82], gov: [.86, 2.1, .95], isik: [.64, .7], oz: { yak: .6, nit: 1.15 } },
  dolmus2: { ad: "Dolmuş", ne: "Ağır, kornası trafiği açar", renk: 0x1fb0a8, huy: [59, 15, .95], gov: [.98, 2.4, 1.5], isik: [.76, .86], oz: { korna: 1 } },
  kamyon2: { ad: "Kamyon", ne: "En yavaşı, önüne geleni iter", renk: 0xd03020, huy: [56, 14.5, .95], gov: [.9, 2.5, 2.4], isik: [.64, .56], oz: { carp: .6, nit: 1.15 } },
  pasa: { ad: "Paşa", ne: "Ağır, kimse yoldan itemez", renk: 0x28a8b8, huy: [62.5, 14.5, 1], gov: [1, 2.5, 2], isik: [.84, .87], oz: { carp: .85 } },
  tosba: { ad: "Tosba", ne: "Dar aralıktan sızar, az yakar", renk: 0x80d0b8, huy: [60.5, 16.5, .8], gov: [.78, 2, .95], isik: [.7, .7], oz: { yak: .75, nit: 1.15 } },
  imbat: { ad: "İmbat", ne: "Direksiyonu en çevik", renk: 0x60b4e8, huy: [62, 17, .7], gov: [.85, 2, .9], isik: [.5, .66], oz: { don: 1.22 } },
  efe: { ad: "Efe", ne: "Yoldan çıkınca hiç yavaşlamaz", renk: 0x7c9048, huy: [60.5, 16.5, .88], gov: [.96, 2.1, 1.5], isik: [.71, .82], oz: { dis: 0 } },
  gocebe: { ad: "Göçebe", ne: "Deposu büyük, benzini geç biter", renk: 0xf07c38, huy: [60.5, 15.5, .92], gov: [.94, 2.3, 1.5], isik: [.74, .8], oz: { yak: .45 } },
  tulpar: { ad: "Tulpar", ne: "En hızlısı, çarpınca çok kaybeder", renk: 0xe0b04a, huy: [66, 18, .8], gov: [1, 2.15, .85], isik: [.03, .35], oz: { carp: 1.4, dis: 1.4, yak: 1.15 } },
  kulhan: { ad: "Külhan", ne: "Kalkışta uçar, virajda savrulur", renk: 0x8a48d0, huy: [63, 22, 1.18], gov: [1, 2, 1.1], isik: [.36, .96], oz: {} },
  simsek: { ad: "Şimşek", ne: "Nitrosu en uzun süren", renk: 0xb8c4d4, huy: [62, 18, .92], gov: [.97, 2.2, 1.1], isik: [.62, .8], oz: { sure: 1.35 } },
  kirmizi: { ad: "Atmaca", ne: "Düzlükte çok hızlı" }, turkuaz: { ad: "Atmaca", ne: "Düzlükte çok hızlı" }, sari: { ad: "Boğa", ne: "Kalkışta öne fırlar" }, lacivert: { ad: "Boğa", ne: "Kalkışta öne fırlar" },
  beyaz: { ad: "Horon", ne: "Virajda az savrulur" }, turuncu: { ad: "Horon", ne: "Virajda az savrulur" }, gumus: { ad: "Lodos", ne: "Her işi iyi yapar" }, yesil: { ad: "Lodos", ne: "Her işi iyi yapar" }
};
const V_OTO = {}, OTOLAR = Object.keys(OTO), OTO_GRUP = [["Eski dostlar", OTOLAR.slice(0, 7)], ["Yeni gelenler", OTOLAR.slice(7, 15)], ["Yarışçılar", OTOLAR.slice(15)]];
for (const k of OTOLAR) if (OTO[k].huy) { CARS[k] = k; CAR_LIGHT[k] = OTO[k].isik; }
