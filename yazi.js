// Piksel yazı tipi ve logo
"use strict";
// 5x7 piksel yazı tipi (satır satır, 5 bit)
const FONT = {}; ("A0E11111F111111 B1E11111E11111E C0E11101010110E D1E11111111111E E1F10101E10101F F1F10101E101010 G0E11101713110F H1111111F111111 I0E04040404040E J0702020202120C K11121418141211 L1010101010101F M111B1515111111 N11191513111111 O0E11111111110E P1E11111E101010 R1E11111E141211 S0F10100E01011E T1F040404040404 U1111111111110E V111111110A0A04 Y11110A04040404 Z1F01020408101F X11110A040A1111 W1111111515150A Q0E11111115120D 00E11131519110E 1040C040404040E 20E11010608101F 31F02040201110E 402060A121F0202 51F101E0101110E 60608101E11110E 71F010204080808 80E11110E11110E 90E11110F01020C .00000000000404 :00040400040400 /01010204081010 -0000001F000000 '04040800000000 !04040404040004 +0004041F040400").split(" ").forEach(g => { FONT[g[0]] = g.slice(1).match(/../g).map(h => parseInt(h, 16)); });
const MARK = { "İ": ["I", 1], "Ü": ["U", 2], "Ö": ["O", 2], "Ğ": ["G", 3], "Ş": ["S", 4], "Ç": ["C", 4] };
function text(V, str, x, y, c, k = 1, sh = H(0x0b0a10)) {
  const put = (X, Y, C) => V.rect(X, Y, k, k, C); let w = 0;
  for (const pass of sh ? [1, 0] : [0]) {
    let px = x + pass * k; const py = y + pass * k, C = pass ? sh : c;
    for (const ch of str) {
      if (ch === " ") { px += 4 * k; continue; } const mk = MARK[ch], g = FONT[mk ? mk[0] : ch]; if (!g) { px += 6 * k; continue; }
      for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (g[j] >> 4 - i & 1) put(px + i * k, py + j * k, C);
      if (mk) { const d = mk[1] === 1 ? [[2, -2]] : mk[1] === 2 ? [[1, -2], [3, -2]] : mk[1] === 3 ? [[1, -3], [2, -2], [3, -3]] : [[2, 7], [1, 8]]; for (const q of d) put(px + q[0] * k, py + q[1] * k, C); }
      px += 6 * k;
    } w = px - x;
  } return w;
}
const tw = (s, k = 1) => [...s].reduce((a, c) => a + (c === " " ? 4 : 6) * k, 0) - k;

// ---- logo: eğik, krom bloklar
function logo(q = 1) {
  const G = { // 12x14 ızgara
    V: [[[0, 0], [4, 0], [6, 9], [8, 0], [12, 0], [8, 14], [4, 14]]], I: [[[0, 3.6], [4, 3.6], [4, 14], [0, 14]], [[.2, 0], [3.8, 0], [3.8, 2.4], [.2, 2.4]]],
    R: [[[0, 0], [9.5, 0], [12, 2.5], [12, 6.2], [10, 8.4], [12.4, 14], [8, 14], [6, 9], [4, 9], [4, 14], [0, 14]], [[4, 3.2], [4, 6], [8, 6], [8, 3.2]]],
    A: [[[4, 0], [8, 0], [12.4, 14], [8.4, 14], [7.6, 11], [4.8, 11], [4, 14], [0, 14]], [[6.2, 4.6], [5.4, 8.2], [7, 8.2]]],
    J: [[[6, 0], [10, 0], [10, 11], [7.4, 14], [2.4, 14], [0, 11.4], [0, 8.6], [4, 8.6], [4, 10.8], [6, 10.8]]],
    0: [[[2.4, 0], [9.6, 0], [12, 2.4], [12, 11.6], [9.6, 14], [2.4, 14], [0, 11.6], [0, 2.4]], [[4, 3.2], [4, 10.8], [8, 10.8], [8, 3.2]]],
    8: [[[2.2, 0], [9.8, 0], [12, 2.2], [12, 5.4], [10.6, 7], [12, 8.6], [12, 11.8], [9.8, 14], [2.2, 14], [0, 11.8], [0, 8.6], [1.4, 7], [0, 5.4], [0, 2.2]], [[4, 3], [4, 5.6], [8, 5.6], [8, 3]], [[4, 8.4], [4, 11], [8, 11], [8, 8.4]]]
  };
  const k = 2.6 * q, S = new Spr(238 * q | 0, 60 * q | 0), adv = { V: 12.6, I: 5.2, R: 13, A: 13, J: 11.4, " ": 4, 0: 13, 8: 13 };
  const lay = (ox, oy, fn) => { let x = 5; for (const ch of "VIRAJ 08") { if (G[ch]) { const T = new Spr(S.w, S.h); G[ch].forEach((p, i) => { T.poly(p.map(q => [ox + (x + q[0]) * k + (14 - q[1]) * k * .2, oy + q[1] * k]), i && ch !== "I" ? 0 : 1); }); for (let i = 0; i < T.d.length; i++) if (T.d[i]) S.d[i] = fn(ch, i % S.w, i / S.w | 0); } x += adv[ch]; } };
  const top = 7 * q; for (let d = Math.round(5 * q); d > 0; d--) lay(d * .8, top + d, () => H(d > 4 * q ? 0x0b0a10 : 0x7a1026));
  const num = [0xfff6c8, 0xffd23c, 0xffa01e, 0xff6a14, 0xd8202c], chr = [0xffffff, 0xd4ecf8, 0x86bcdc, 0x3a6e9c, 0xffffff, 0xd9c9b0, 0x9a7a62];
  lay(0, top, (ch, x, y) => { const t = clamp((y - top) / (14 * k), 0, .999); return ch === "0" || ch === "8" ? H(num[t * 5 | 0]) : H(chr[t < .5 ? t * 8 | 0 : 4 + (t - .5) * 6 | 0]); });
  // yol çizgisi: virajlı alt şerit
  for (let x = 6 * q | 0; x < 222 * q; x++) { const y = 52 * q + Math.sin(x / q * .045) * 2.4 * q, n = Math.round(4 * q); for (let j = 0; j < n; j++) S.set(x, y + j, H(j < q || j >= n - q ? 0x0b0a10 : (x / q / 8 | 0) & 1 ? 0xffd23c : 0x2a2832)); }
  return S;
}

