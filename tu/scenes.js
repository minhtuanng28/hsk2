// 15 cảnh vẽ bằng canvas, toạ độ 400 x 400. s(c,t,k,px,py): t giây, k số lần chạm, px py vị trí ngón tay.
(() => {
const T = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const ci = (c, x, y, r, f, s, w) => { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, T); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const po = (c, p, f, s, w, o) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (!o) c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); } };
const re = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
const el = (c, x, y, a, b, r, f, s, w, p = 0, q = T) => { c.beginPath(); c.ellipse(x, y, a, b, r, p, q); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const R = i => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

const S = {
vutru(c, t, k) {
  for (let i = 0; i < 46; i++) ci(c, R(i) * 400, R(i + 90) * 400, 1 + R(i + 7) * 2, `rgba(255,255,255,${.35 + .5 * Math.abs(sin(t + i))})`);
  const ring = (a, b) => { el(c, 200, 205, 172, 44, -.32, 0, '#ffb84d', 15, a, b); el(c, 200, 205, 142, 34, -.32, 0, '#ff7a59', 9, a, b); };
  ring(Math.PI, T); ci(c, 200, 205, 98, '#f2e3ff');
  c.save(); c.beginPath(); c.arc(200, 205, 98, 0, T); c.clip();
  [[-60, 20, '#c9a7f5'], [-18, 30, '#a67be8'], [36, 18, '#c9a7f5']].forEach(b => { c.save(); c.translate(200, 205); c.rotate(-.32); re(c, -120, b[0], 240, b[1], b[2]); c.restore(); });
  ci(c, 255, 240, 120, 'rgba(24,10,60,0)'); c.beginPath(); c.arc(200, 205, 100, 0, T); c.arc(165, 180, 110, 0, T, true); c.fillStyle = 'rgba(30,10,80,.42)'; c.fill(); c.restore();
  ring(0, Math.PI);
  for (let i = 0; i <= Math.min(k, 7); i++) { const a = t * (.5 + i * .09) + i * 1.7, d = 176 - i * 6; ci(c, 200 + cos(a) * d, 200 + sin(a) * d * .82, 9 + R(i) * 7, ['#ffe08a', '#6fe3d6', '#ff8fab', '#fff'][i % 4]); }
},
vatly(c, t, k) {
  re(c, 30, 52, 340, 12, '#22180a');
  for (let i = 0; i < 13; i++) { const L = 285 - i * 15, a = .5 * cos((t + k * 3) * (2.1 + i * .13)), x = 56 + i * 24, X = x + sin(a) * L * .45, Y = 64 + cos(a) * L; po(c, [[x, 64], [X, Y]], 0, '#22180a', 2, 1); ci(c, X, Y, 15, i % 3 ? (i % 3 > 1 ? '#fff' : '#2f3cc9') : '#e8384f'); ci(c, X - 4, Y - 5, 4, 'rgba(255,255,255,.6)'); }
},
cothe(c, t, k) {
  const sp = 1.1 + Math.min(k, 8) * .18, ph = (t * sp) % 1, b = 1 + .09 * Math.exp(-ph * 7) + .05 * Math.exp(-Math.pow((ph - .28) * 12, 2));
  c.save(); c.translate(200, 175); c.scale(b, b);
  const h = f => { c.beginPath(); c.moveTo(0, 118); c.bezierCurveTo(-160, 20, -128, -108, -52, -100); c.bezierCurveTo(-20, -98, -4, -76, 0, -58); c.bezierCurveTo(4, -76, 20, -98, 52, -100); c.bezierCurveTo(128, -108, 160, 20, 0, 118); c.fillStyle = f; c.fill(); };
  c.lineWidth = 26; c.lineCap = 'round'; c.strokeStyle = '#2b59c3'; c.beginPath(); c.moveTo(-34, -80); c.lineTo(-44, -140); c.stroke(); c.strokeStyle = '#8f1230'; c.beginPath(); c.moveTo(20, -84); c.bezierCurveTo(10, -150, 78, -160, 84, -108); c.stroke();
  h('#e0233f'); c.save(); c.clip(); el(c, 70, 40, 90, 120, .5, 'rgba(110,5,35,.4)'); el(c, -62, -56, 26, 14, -.7, 'rgba(255,255,255,.5)'); c.restore(); c.restore();
  const p = []; for (let x = 0; x <= 400; x += 3) { const u = ((x / 130 - t * sp) % 1 + 1) % 1; p.push([x, 345 - 58 * Math.exp(-Math.pow((u - .5) * 26, 2)) + 20 * Math.exp(-Math.pow((u - .58) * 26, 2)) - 10 * Math.exp(-Math.pow((u - .8) * 14, 2))]); } po(c, p, 0, '#5d0d22', 6, 1);
},
sinhvat(c, t, k) {
  for (let i = 0; i < 16; i++) ci(c, R(i) * 400, ((R(i + 5) * 460 - t * (12 + i)) % 460 + 460) % 460 - 30, 3 + R(i + 9) * 7, 0, 'rgba(255,255,255,.45)', 2);
  const J = (x, y, s, f, g, o) => { const q = sin(t * 2.2 + o + k); c.save(); c.translate(x, y - q * 12); c.scale(s, s); for (let i = 0; i < 7; i++) { const p = []; for (let j = 0; j < 15; j++) p.push([-54 + i * 18 + sin(t * 2 + j * .5 + i + o) * j * 1.3, j * 12]); po(c, p, 0, i % 2 ? f : g, 7 - i % 2 * 2, 1); } const w = 78 + q * 8; c.beginPath(); c.moveTo(-w, 8); c.bezierCurveTo(-w, -112, w, -112, w, 8); for (let i = 0; i < 6; i++) c.quadraticCurveTo(w - w / 6 - i * w / 3, 26, w - (i + 1) * w / 3, 8); c.fillStyle = f; c.fill(); el(c, -26, -44, 20, 11, -.6, 'rgba(255,255,255,.55)'); [-20, 8, 34].forEach(a => ci(c, a, -18, 6, g)); c.restore(); };
  J(322, 96, .42, '#ffd9c2', '#ff9d7a', 2); J(70, 250, .5, '#ffe08a', '#ffb03b', 4); J(196, 178, 1.2, '#ff7f9f', '#ffd0dc', 0);
},
suviet(c, t, k) {
  const g = '#e9b04a', d = '#5a2a0c', o = '#b8742a'; ci(c, 204, 210, 186, 'rgba(0,0,0,.28)'); ci(c, 200, 200, 186, o); ci(c, 200, 200, 178, g);
  c.save(); c.translate(200, 200);
  [170, 128, 92, 62].forEach(r => ci(c, 0, 0, r, 0, d, 3));
  const star = n => { const p = []; for (let i = 0; i < 28; i++) { const r = i % 2 ? 20 : 56, a = i * T / 28; p.push([sin(a) * r, -cos(a) * r]); } po(c, p, d); }; star(); ci(c, 0, 0, 13, g);
  c.rotate(t * .1); for (let i = 0; i < 40; i++) { const a = i * T / 40; ci(c, cos(a) * 77, sin(a) * 77, 5, 0, d, 2.5); ci(c, cos(a) * 77, sin(a) * 77, 1.5, d); }
  c.rotate(-t * .25); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * T / 12); c.translate(0, -110); po(c, [[-20, 2], [-6, -5], [18, -10], [30, -7], [18, -4], [4, 5], [-14, 9]], d); po(c, [[-4, -3], [-12, -15], [8, -5]], d); c.restore(); }
  c.rotate(t * .22); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * T / 60); po(c, [[-6, -136], [0, -162], [6, -136]], i % 2 ? d : o); c.restore(); }
  c.restore(); if (k) { const r = (t * 90) % 190; ci(c, 200, 200, r, 0, `rgba(255,255,255,${.7 * (1 - r / 190)})`, 7); }
},
suthegioi(c, t, k) {
  ci(c, 292, 112, 52, '#ffd35c'); [[70, 80], [200, 52]].forEach(([x, y], i) => { const X = (x + t * 7 + i * 60) % 480 - 40; el(c, X, y, 42, 13, 0, '#fff'); el(c, X + 16, y - 11, 22, 15, 0, '#fff'); });
  const wv = (y, a, f, o) => { const p = [[0, 400]]; for (let x = 0; x <= 400; x += 8) p.push([x, y + sin(x / 38 + t * 1.5 + o) * a]); p.push([400, 400]); po(c, p, f); };
  wv(270, 9, '#1c93a8', 0); c.save(); c.translate(195, 282 + sin(t * 1.5) * 6); c.rotate(sin(t * 1.2) * .06); const b = 26 + (k % 2) * 16 + sin(t * 2) * 5;
  [[-62, 120], [8, 176], [74, 108]].forEach(([x, h], i) => { re(c, x - 3, -h - 16, 6, h, '#4a2412'); const n = i == 1 ? 3 : 2; for (let j = 0; j < n; j++) { const y = -h + j * (h - 34) / n, H = (h - 34) / n - 5, w = 25 + j * 5; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.quadraticCurveTo(x + w + b, y + H / 2, x + w, y + H); c.lineTo(x - w, y + H); c.quadraticCurveTo(x - w + b, y + H / 2, x - w, y); c.fillStyle = j % 2 ? '#ffe3d3' : '#fff'; c.fill(); } po(c, [[x, -h - 18], [x + 28, -h - 11 + sin(t * 6) * 3], [x, -h - 3]], '#e23d3d'); });
  po(c, [[-118, -34], [-84, -22], [92, -22], [138, -40], [108, 30], [-92, 30]], '#7a3a1c'); po(c, [[-104, -10], [120, -10], [116, 2], [-101, 2]], '#ffd35c'); [-60, -20, 20, 60].forEach(x => ci(c, x, 14, 5, '#33160a')); c.restore();
  wv(306, 11, '#127489', 2); wv(346, 9, '#0c5468', 4);
},
ngonngu(c, t, k) {
  const L = ['ă', 'â', 'á', 'à', 'ả', 'ã', 'ạ'], L2 = ['ê', 'ế', 'ề', 'ể', 'ễ', 'ệ', 'é'], q = Math.floor(t / 1.6) + k, i = q % 7;
  const say = (x, y, w, h, f, d) => { rr(c, x, y, w, h, 34, f); po(c, d, f); };
  say(34, 40, 226, 214, '#fff', [[70, 240], [70, 300], [130, 246]]); say(214, 214, 152, 136, '#ff5a4f', [[320, 340], [348, 388], [270, 344]]);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#0f3d3e'; c.font = '700 200px "Paytone One","Be Vietnam Pro",sans-serif'; c.fillText(L[i], 147, 206 + sin(t * 4) * 3); c.fillStyle = '#fff'; c.font = '700 104px "Paytone One","Be Vietnam Pro",sans-serif'; c.fillText(L2[(q + 3) % 7], 290, 312);
  L.forEach((_, j) => ci(c, 292 + (j % 4) * 22, 70 + (j > 3 ? 22 : 0), j == i ? 8 : 4, '#0f3d3e'));
},
tamly(c, t, k, px, py) {
  const y = 200, bl = Math.pow(Math.max(0, sin(t * .9)), 60), o = 1 - bl; for (let i = 0; i < 6; i++) ci(c, 200, 200, 192 - i * 14 + sin(t + i) * 4, 0, `rgba(90,10,60,${.12 + i * .05})`, 5);
  const lid = () => { c.beginPath(); c.moveTo(24, y); c.quadraticCurveTo(200, y - 190 * o, 376, y); c.quadraticCurveTo(200, y + 190 * o, 24, y); }; lid(); c.fillStyle = '#fff'; c.fill(); c.save(); lid(); c.clip();
  const X = 200 + Math.max(-1, Math.min(1, (px - 200) / 200)) * 70, Y = y + Math.max(-1, Math.min(1, (py - 200) / 200)) * 24; ci(c, X, Y, 74, '#6a1b9a'); for (let i = 0; i < 26; i++) { const a = i * T / 26 + t * .15; po(c, [[X + cos(a) * 32, Y + sin(a) * 32], [X + cos(a) * 68, Y + sin(a) * 68]], 0, i % 2 ? '#ffb03b' : '#ff6fa3', 4, 1); } ci(c, X, Y, 30 + (k % 3) * 9 + sin(t) * 3, '#22062e'); ci(c, X - 20, Y - 24, 12, '#fff'); c.restore();
  lid(); c.strokeStyle = '#3d0a35'; c.lineWidth = 11; c.stroke(); for (let i = 0; i < 7; i++) { const u = (i + 1) / 8, x = 24 + 352 * u, yy = y - 380 * o * u * (1 - u); po(c, [[x, yy], [x + (u - .5) * 60, yy - 34]], 0, '#3d0a35', 9, 1); }
},
tien(c, t, k) {
  re(c, 0, 344, 400, 56, '#0b4f3a'); for (let i = 0; i < 6; i++) { const n = Math.round(1.55 ** i + (k % 6) * i * .5), x = 48 + i * 61; for (let j = 0; j < Math.min(n, 17); j++) { const y = 340 - j * 15 - (j == n - 1 ? Math.abs(sin(t * 2 + i)) * 7 : 0); el(c, x, y + 7, 28, 10, 0, '#b06a00'); re(c, x - 28, y, 56, 7, '#b06a00'); el(c, x, y, 28, 10, 0, '#ffc93c'); el(c, x, y, 17, 5, 0, 0, '#d98f00', 2.5); } }
  const y = 96 + sin(t * 1.6) * 8, w = cos(t * 1.4 + k); el(c, 112, y, 54 * Math.max(.12, Math.abs(w)), 54, 0, '#ffc93c', '#d98f00', 7); if (Math.abs(w) > .35) { c.save(); c.translate(112, y); c.scale(w, 1); re(c, -14, -14, 28, 28, '#127a59'); c.restore(); }
},
quangcao(c, t, k) {
  c.save(); c.translate(150, 210); for (let i = 0; i < 18; i++) { const a = i * T / 18 + t * .12; po(c, [[0, 0], [cos(a) * 480, sin(a) * 480], [cos(a + T / 36) * 480, sin(a + T / 36) * 480]], 'rgba(255,255,255,.17)'); } c.restore();
  c.save(); c.translate(150, 225); c.rotate(-.2 + sin(t * 9) * .02 * (1 + k % 3)); rr(c, -52, 34, 40, 94, 14, '#1b1b3a'); po(c, [[-70, -46], [70, -104], [70, 104], [-70, 46]], '#fff'); po(c, [[-70, 10], [70, 30], [70, 104], [-70, 46]], '#cfd6ff'); rr(c, -110, -48, 52, 96, 18, '#1b1b3a'); el(c, 70, 0, 26, 104, 0, '#1b1b3a'); el(c, 74, 0, 15, 82, 0, '#ffd23f'); c.restore();
  for (let i = 0; i < 4; i++) { const r = 70 + ((t * 60 + i * 42 + k * 20) % 168); c.beginPath(); c.arc(214, 208, r, -.75, .35); c.strokeStyle = `rgba(27,27,58,${1 - r / 240})`; c.lineWidth = 11; c.lineCap = 'round'; c.stroke(); }
},
kientruc(c, t, k) {
  const n = k % 2; ci(c, n ? 320 : 86, 84, 34, n ? '#fff3c4' : '#fff'); if (n) for (let i = 0; i < 24; i++) ci(c, R(i) * 400, R(i + 3) * 180, 1.6, '#fff');
  [[0, 210, 62], [58, 150, 54], [330, 180, 70], [282, 220, 50]].forEach(b => re(c, b[0], b[1], b[2], 250, n ? '#2b3f86' : '#8fc3ee'));
  const B = (x, y, w, f, g, s) => { re(c, x, y, w, 400 - y, f); re(c, x + w * .68, y, w * .32, 400 - y, g); for (let r = 0; r * 26 + y + 16 < 372; r++) for (let q = 0; q < Math.floor(w / 20); q++) { const on = R(r * 9 + q * 31 + s + Math.floor(t * .5 + r) * .01 + (Math.floor(t + r + q) % 5 ? 0 : 1)) > .45; re(c, x + 8 + q * 20, y + 14 + r * 26, 10, 15, n ? (on ? '#ffd76a' : '#1a2350') : '#ffffffcc'); } };
  B(26, 238, 74, '#ff8a5c', '#e06a3f', 1); B(292, 246, 88, '#ffc857', '#e0a437', 2);
  c.beginPath(); c.moveTo(150, 400); c.bezierCurveTo(150, 250, 176, 120, 206, 40); c.bezierCurveTo(236, 120, 256, 250, 256, 400); c.fillStyle = n ? '#4d6be0' : '#1f4fd1'; c.fill(); c.save(); c.clip(); re(c, 212, 0, 60, 400, 'rgba(0,0,30,.24)'); for (let y = 90; y < 400; y += 17) re(c, 140, y, 130, 4, n && (y / 17 + Math.floor(t * 2)) % 4 < 1 ? '#ffd76a' : 'rgba(255,255,255,.4)'); c.restore(); el(c, 246, 188, 34, 8, 0, '#ff5a4f'); re(c, 204, 14, 4, 34, '#1b2559');
  re(c, 0, 380, 400, 20, '#1b2559'); const X = (t * 60) % 480 - 60; rr(c, X, 362, 44, 18, 7, '#ff5a4f'); ci(c, X + 11, 381, 6, '#fff'); ci(c, X + 33, 381, 6, '#fff');
},
maytinh(c, t, k) {
  const L = [3, 5, 5, 2].map((n, i) => Array.from({ length: n }, (_, j) => [60 + i * 93, 200 + (j - (n - 1) / 2) * 68])), f = (t * 1.1 + k) % 4;
  L.slice(0, 3).forEach((A, i) => A.forEach((a, p) => L[i + 1].forEach((b, q) => { const on = R(p * 7 + q * 13 + i * 3 + k) > .55; po(c, [a, b], 0, on ? 'rgba(125,249,214,.75)' : 'rgba(255,255,255,.16)', on ? 3 : 2, 1); const u = f - i; if (on && u > 0 && u < 1) ci(c, a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 6, '#fff'); })));
  L.forEach((A, i) => A.forEach((a, j) => { const h = Math.max(0, 1 - Math.abs(f - i) * 2.2); ci(c, a[0], a[1], 24 + h * 7, ['#ff6b8b', '#7df9d6', '#ffd23f', '#9db4ff'][i]); ci(c, a[0], a[1], 12, '#10183f'); ci(c, a[0] - 8, a[1] - 10, 4, '#fff'); }));
},
toan(c, t, k) {
  const g = 2.39996 + (k % 5) * .004 + (k ? 0 : 0) + sin(t * .25) * .0009 * (k % 5 + 1); c.save(); c.translate(200, 200); c.rotate(t * .06); for (let i = 0; i < 420; i++) { const a = i * g, r = 8.9 * Math.sqrt(i); ci(c, cos(a) * r, sin(a) * r, 2.4 + r * .023 + sin(t * 2 - r * .05) * .9, ['#fff', '#ffd23f', '#14225e'][i % 3]); } c.restore();
},
nghethuat(c, t, k) {
  const fl = .8 + .1 * sin(t * 23); po(c, [[196, 176], [400, 40], [400, 330]], `rgba(255,232,150,${fl * .55})`);
  const reel = (x, y, r, s) => { ci(c, x, y, r, '#23121a'); ci(c, x, y, r - 7, '#f4efe9'); for (let i = 0; i < 5; i++) { const a = t * s * (1 + k % 4) + i * T / 5; ci(c, x + cos(a) * r * .52, y + sin(a) * r * .52, r * .21, '#23121a'); } ci(c, x, y, r * .13, '#e23d3d'); };
  po(c, [[60, 98], [200, 150]], 0, '#23121a', 7, 1); reel(78, 86, 58, 1.6); reel(188, 100, 42, 2.2); rr(c, 40, 140, 150, 98, 14, '#e23d3d'); rr(c, 40, 196, 150, 42, 14, '#a81f2c'); rr(c, 186, 158, 34, 46, 6, '#23121a'); ci(c, 88, 184, 17, '#ffd23f'); ci(c, 136, 184, 8, '#fff'); po(c, [[92, 238], [46, 376]], 0, '#23121a', 11, 1); po(c, [[116, 238], [116, 384]], 0, '#23121a', 11, 1); po(c, [[140, 238], [190, 376]], 0, '#23121a', 11, 1);
  const a = Math.floor(t * 8) % 4; c.save(); c.translate(336, 190); po(c, [[0, -34], [-34, 8 + a * 5], [0, -4], [34, 8 + a * 5]], '#23121a'); ci(c, 0, -40, 9, '#23121a'); po(c, [[7, -42], [20, -38], [7, -36]], '#e23d3d'); c.restore();
},
triethoc(c, t, k, px, py) {
  const x = Math.max(40, Math.min(360, px)), f = 1 + sin(t * 11) * .03 + sin(t * 7) * .03; const g = c.createRadialGradient(x, 300, 10, x, 250, 300 * f); g.addColorStop(0, '#ffc46b'); g.addColorStop(.55, '#d9743a'); g.addColorStop(1, '#7a2f2a'); po(c, [[0, 60], [60, 12], [190, 0], [330, 16], [400, 70], [400, 400], [0, 400]], g);
  const F = ['c', 'h', 't'][k % 3], fig = (X, Y, s, f) => { c.save(); c.translate(X, Y); c.scale(s, s); if (F == 'c') { ci(c, 0, -44, 15, f); po(c, [[-14, -34], [-22, 0], [22, 0], [14, -34]], f); po(c, [[10, -30], [32, -52]], 0, f, 7, 1); } if (F == 'h') { po(c, [[-24, 0], [-18, -30], [-26, -44], [-8, -64], [2, -74], [8, -60], [26, -42], [18, -32], [4, -36], [16, -14], [22, 0]], f); } if (F == 't') { re(c, -5, -34, 10, 34, f); ci(c, 0, -50, 23, f); ci(c, -16, -38, 13, f); ci(c, 16, -38, 13, f); } c.restore(); };
  fig(200 + (200 - x) * .55, 262, 3.1 * f, 'rgba(50,10,20,.62)'); re(c, 0, 318, 400, 82, '#3a1216'); fig(200, 332, 1, '#17060a');
  rr(c, x - 9, 330, 18, 48, 4, '#fff1d6'); c.beginPath(); c.moveTo(x, 286 - sin(t * 9) * 4); c.quadraticCurveTo(x + 17, 316, x, 328); c.quadraticCurveTo(x - 17, 316, x, 286 - sin(t * 9) * 4); c.fillStyle = '#ffd23f'; c.fill(); ci(c, x, 320, 5, '#fff');
}};
window.SCENES = S;
})();
