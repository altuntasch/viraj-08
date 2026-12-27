// Arabalar: blender/cars.py ile render alınmış 13 açılı sprite'lar
"use strict";
const CAR_LIGHT = { atmaca: [.62, .66], boga: [.62, .77], horon: [.65, .77], lodos: [.58, .78], taksi: [.7, .82], dolmus: [.88, 1.0], kamyon: [.94, .75] }; // stop lambası: x, yükseklik (m)
const CARS = { kirmizi: "atmaca", turkuaz: "atmaca", sari: "boga", lacivert: "boga", beyaz: "horon", turuncu: "horon", gumus: "lodos", yesil: "lodos", taksi: "taksi", dolmus: "dolmus", kamyon: "kamyon" };
const _cs = new Map();
function drawCar(V, id, yaw, X, Y, s, m, night, brake, memo) {
  const C = CARSPR[id]; if (!C || X < -300 || X > V.w + 300) return;
  // açı karesi ancak belirgin dönünce değişir, sınırda gidip gelmez
  let i = clamp(Math.round(yaw / .1) + 6, 0, 12); if (memo) { const e = memo.fi; if (e != null && Math.abs(yaw / .1 + 6 - e) < .72) i = e; memo.fi = i; }
  const S = C.f[i], w = S.w * s / C.ppm, h = S.h * s / C.ppm, iw = Math.max(1, Math.round(w)), ih = Math.max(1, Math.round(h)); let q = S;
  if (s > 24) { // boy tam piksele oturur: aynı uzaklıkta araba kare kare aynı görünür
    const k = memo && memo.ben ? iw : Math.round(24 * Math.exp(Math.round(Math.log(s / 24) / .05) * .05) * S.w / C.ppm), key = id + i + "|" + k; q = _cs.get(key); if (!q) { q = k < S.w ? S.scaled(k, Math.max(4, Math.round(S.h * k / S.w))) : S; if (_cs.size > 260) _cs.clear(); _cs.set(key, q); }
  } else while (q.w > w * 1.5 && q.w > 6) q = q.half();
  V.blit(q, Math.round(X - iw / 2), Math.round(Y - h + C.base * s), iw, ih, m);
  if (night || brake) { const L = CAR_LIGHT[CARS[id]], big = id === "kamyon" || id === "dolmus", d = big ? 14 : 7.2, k = d / (d - (big ? 3 : 2.15)), y = yaw, r = Math.min((brake ? .62 : .42) * s, 46), hh = 2.3 - (2.3 - L[1]) * k; for (const e of [-1, 1]) { const x = X + (e * L[0] * k * Math.cos(y) - Math.sin(y) * 2.15) * s; V.glow(x, Y - hh * s, r, brake ? 170 : 105, 20, 14); if (s > 20) V.glow(x, Y + (2.3 * (k - 1) + .12) * s, r * .8, 50, 6, 6); } }
}
