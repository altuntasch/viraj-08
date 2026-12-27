// Arabalar: blender/cars.py ile render alınmış 13 açılı sprite'lar
"use strict";
const CAR_LIGHT = { atmaca: [.62, .66], boga: [.62, .77], horon: [.65, .77], lodos: [.58, .78], taksi: [.7, .82], dolmus: [.88, 1.0], kamyon: [.94, .75] }; // stop lambası: x, yükseklik (m)
const CARS = { kirmizi: "atmaca", turkuaz: "atmaca", sari: "boga", lacivert: "boga", beyaz: "horon", turuncu: "horon", gumus: "lodos", yesil: "lodos", taksi: "taksi", dolmus: "dolmus", kamyon: "kamyon" };
const _cs = new Map();
function drawCar(V, id, yaw, X, Y, s, m, night, brake) {
  const C = CARSPR[id]; if (!C || X < -300 || X > V.w + 300) return; const i = clamp(Math.round(yaw / .1) + 6, 0, 12), S = C.f[i];
  // büyük çizimde ölçek tam oturtulur, küçükte yarı boy kopyalar kullanılır
  const w = S.w * s / C.ppm, h = S.h * s / C.ppm; let q = S;
  if (s > 24) { const k = Math.round(Math.log(s / 24) / .05), wq = Math.max(4, Math.round(S.w * 24 * Math.exp(k * .05) / C.ppm)), key = id + i + "|" + wq; q = _cs.get(key); if (!q) { q = wq < S.w ? S.scaled(wq, Math.max(4, Math.round(S.h * wq / S.w))) : S; if (_cs.size > 260) _cs.clear(); _cs.set(key, q); } } else while (q.w > w * 1.5 && q.w > 6) q = q.half();
  V.blit(q, X - w / 2, Y - h + C.base * s, w, h, m);
  if (night || brake) { const L = CAR_LIGHT[CARS[id]], big = id === "kamyon" || id === "dolmus", d = big ? 14 : 7.2, k = d / (d - (big ? 3 : 2.15)), y = yaw, r = Math.min((brake ? .62 : .42) * s, 46), hh = 2.3 - (2.3 - L[1]) * k; for (const e of [-1, 1]) { const x = X + (e * L[0] * k * Math.cos(y) - Math.sin(y) * 2.15) * s; V.glow(x, Y - hh * s, r, brake ? 170 : 105, 20, 14); if (s > 20) V.glow(x, Y + (2.3 * (k - 1) + .12) * s, r * .8, 50, 6, 6); } }
}
