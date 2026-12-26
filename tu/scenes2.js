// 20 cảnh cho Tủ nghìn ngăn, toạ độ 400 x 400. s(c,t,k,px,py): t giây, k số lần chạm, px py vị trí ngón tay.
(() => {
const T = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
const ci = (c, x, y, r, f, s, w) => { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, T); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const po = (c, p, f, s, w, o) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (!o) c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); } };
const re = (c, x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const rr = (c, x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = f; c.fill(); };
const el = (c, x, y, a, b, r, f, s, w, p = 0, q = T) => { c.beginPath(); c.ellipse(x, y, Math.max(a, 0), Math.max(b, 0), r, p, q); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.stroke(); } };
const at = (c, x, y, a, f, s = 1) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(); c.restore(); };
const tx = (c, s, x, y, z, f, w = 700) => { c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${w} ${z}px "Be Vietnam Pro","PingFang SC","Apple SD Gothic Neo","Noto Sans CJK SC","Noto Sans KR",sans-serif`; c.fillText(s, x, y); };
const R = i => { const v = sin(i * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };

Object.assign(window.SCENES, {
vhtrung(c, t, k) {
  ci(c, 200, 200, 170, '#ffcf56'); ci(c, 200, 200, 150, '#8e0d1f'); el(c, 200, 330, 120, 30, 0, '#c61f33');
  po(c, [[70, 300], [130, 262], [270, 262], [330, 300], [300, 296], [292, 350], [108, 350], [100, 296]], '#5c0713');
  [[118, 60, 1], [282, 60, 1], [200, 40, 1.5]].forEach(([x, l, s], i) => at(c, x, 0, sin(t * 1.3 + i + k) * .1, () => { re(c, -1.5, 0, 3, l + 30, '#ffcf56'); const y = l + 76; const g = '#ff4b3e'; el(c, 0, y, 46 * s, 38 * s, 0, g); [30, 14].forEach(a => el(c, 0, y, a * s, 38 * s, 0, 0, '#ffcf56', 3)); rr(c, -20 * s, y - 44 * s, 40 * s, 10, 3, '#ffcf56'); rr(c, -20 * s, y + 34 * s, 40 * s, 10, 3, '#ffcf56'); for (let j = -2; j < 3; j++) po(c, [[j * 6, y + 44 * s], [j * 6 + sin(t * 2 + j) * 4, y + 82 * s]], 0, '#ffcf56', 3, 1); }));
},
tiengtrung(c, t, k) {
  const W = ['永', '道', '和', '福', '学', '心', '龍', '夢'][k % 8]; rr(c, 58, 48, 290, 290, 10, '#1a2a33'); rr(c, 50, 40, 290, 290, 10, '#fff8ea');
  c.setLineDash([9, 9]); [[[50, 185], [340, 185]], [[195, 40], [195, 330]], [[50, 40], [340, 330]], [[340, 40], [50, 330]]].forEach(l => po(c, l, 0, '#f0a59b', 2, 1)); c.setLineDash([]);
  const u = Math.min(1, (t * .35) % 1.6), y = 40 + 290 * u; c.save(); c.beginPath(); c.rect(50, 40, 290, 290 * u); c.clip(); tx(c, W, 195, 190, 220, '#14181c'); c.restore();
  at(c, 200 + sin(t * 5) * 80 * (u < 1), Math.min(y, 300), .5, () => { po(c, [[0, 0], [-15, -44], [15, -44]], '#14181c'); rr(c, -13, -78, 26, 36, 5, '#d9a441'); rr(c, -9, -230, 18, 156, 7, '#c0392b'); });
},
vhhan(c, t, k) {
  ci(c, 292, 98, 54, '#fff6d6'); el(c, 60, 260, 170, 90, 0, '#7f9fe0'); el(c, 330, 270, 170, 80, 0, '#6a8bd3');
  re(c, 92, 232, 216, 90, '#fffaf0'); [92, 160, 228, 296].forEach(x => re(c, x, 232, 12, 90, '#7a2f24')); [[112, 40], [180, 40], [248, 40]].forEach(([x, w]) => { for (let i = 0; i < 3; i++) re(c, x + i * 16, 244, 3, 66, '#2f6f62'); for (let i = 0; i < 4; i++) re(c, x - 4, 250 + i * 18, 44, 3, '#2f6f62'); });
  c.beginPath(); c.moveTo(34, 214); c.quadraticCurveTo(110, 206, 128, 142); c.lineTo(272, 142); c.quadraticCurveTo(290, 206, 366, 214); c.quadraticCurveTo(200, 262, 34, 214); c.fillStyle = '#24344f'; c.fill(); for (let i = 0; i < 9; i++) po(c, [[136 + i * 16, 146], [92 + i * 27, 232 - abs(i - 4) * 2]], 0, '#4a628c', 4, 1); rr(c, 120, 132, 160, 14, 6, '#16233a'); re(c, 0, 322, 400, 78, '#3f5f4f'); re(c, 80, 322, 240, 12, '#cfd6df');
  for (let i = 0; i < 20; i++) { const y = ((R(i) * 430 + t * (22 + i % 5 * 5) + k * 40) % 430) - 15, x = R(i + 40) * 400 + sin(t + i) * 18; for (let j = 0; j < 5; j++) ci(c, x + cos(j * T / 5 + t) * 5, y + sin(j * T / 5 + t) * 5, 4, '#ff8fb0'); ci(c, x, y, 2.5, '#ffe08a'); }
},
tienghan(c, t, k) {
  const W = [['ㅎ', 'ㅏ', 'ㄴ', '한'], ['ㄱ', 'ㅡ', 'ㄹ', '글'], ['ㅂ', 'ㅏ', 'ㅂ', '밥'], ['ㅈ', 'ㅓ', 'ㅇ', '정'], ['ㅁ', 'ㅏ', 'ㅅ', '맛']][k % 5], u = (t * .4) % 2, e = u < 1 ? 1 - Math.pow(1 - Math.min(1, u * 1.6), 3) : 1, C = ['#ff5a5f', '#2d7ff9', '#ffb400'];
  if (u > .9 && u < 1.85) { rr(c, 92, 92, 230, 230, 28, '#5b1238'); rr(c, 84, 82, 230, 230, 28, '#fff'); tx(c, W[3], 199, 202, 170, '#5b1238'); return; }
  [[60, 60, 118, 118], [340, 90, 262, 118], [200, 350, 190, 262]].forEach((p, i) => { const x = p[0] + (p[2] - p[0]) * e, y = p[1] + (p[3] - p[1]) * e + 10; rr(c, x - 54, y - 48, 120, 120, 22, '#5b1238'); rr(c, x - 60, y - 56, 120, 120, 22, C[i]); tx(c, W[i], x, y + 6, 78, '#fff'); });
},
nhat(c, t, k) {
  ci(c, 200, 160, 112 + sin(t) * 3, '#e5383b'); const g = '#7a1020'; rr(c, 118, 128, 20, 214, 4, g); rr(c, 262, 128, 20, 214, 4, g); re(c, 104, 160, 192, 16, g); c.beginPath(); c.moveTo(70, 88); c.quadraticCurveTo(200, 122, 330, 88); c.lineTo(322, 124); c.quadraticCurveTo(200, 144, 78, 124); c.fillStyle = '#4e0913'; c.fill(); re(c, 190, 132, 20, 30, '#ffd166');
  for (let r = 0; r < 4; r++) for (let i = -1; i < 8; i++) { const x = i * 60 + (r % 2) * 30 + sin(t * .8 + r + k) * 10, y = 316 + r * 26; [30, 21, 12].forEach((q, j) => { c.beginPath(); c.arc(x, y + 14, q, Math.PI, T); c.fillStyle = ['#1d4e89', '#fff', '#1d4e89'][j]; c.fill(); }); re(c, x - 30, y + 14, 60, 40, '#1d4e89'); }
},
dna(c, t, k) {
  ci(c, 300, 110, 56, '#fff1c9'); const S = (x, b, s, f, g) => at(c, x, b, 0, () => { po(c, [[-86, 0], [-78, -26], [78, -26], [86, 0]], g); po(c, [[-66, -26], [-58, -50], [58, -50], [66, -26]], f); c.beginPath(); c.moveTo(-50, -50); c.bezierCurveTo(-50, -130, -14, -110, -8, -178); c.lineTo(0, -236); c.lineTo(8, -178); c.bezierCurveTo(14, -110, 50, -130, 50, -50); c.fillStyle = f; c.fill(); [-70, -96, -140].forEach((y, i) => re(c, -40 + i * 13, y, 80 - i * 26, 5, g)); ci(c, 0, -240, 5, '#fff'); }, s);
  S(70, 330, .7, '#ffd766', '#c26a00'); S(336, 330, .62, '#ffd766', '#c26a00'); S(200, 340, 1.12, '#fff0b8', '#d98200'); re(c, 0, 330, 400, 70, '#7a2e12');
  for (let i = 0; i < 3; i++) at(c, 80 + i * 110 + sin(t + i) * 18, 80 + i * 24 + cos(t * 1.3 + i * 2) * 14, sin(t + i) * .3 + k, () => { po(c, [[0, -26], [18, 0], [0, 30], [-18, 0]], ['#e63946', '#1d7874', '#5f0f40'][i]); po(c, [[0, 30], [8, 46], [-6, 58], [6, 74]], 0, '#fff', 2, 1); });
  for (let i = 0; i < 7; i++) { const x = 30 + i * 57; po(c, [[x - 20, 372], [x, 350 + sin(t * 2 + i) * 2], [x + 20, 372]], '#ff9fb2'); po(c, [[x - 9, 372], [x, 346 + sin(t * 2 + i) * 2], [x + 9, 372]], '#fff'); }
},
chauphi(c, t, k) {
  ci(c, 200, 230, 126 + sin(t * .9) * 4, '#ffd23f'); ci(c, 200, 230, 96, '#ffe98a'); re(c, 0, 316, 400, 84, '#3b1106');
  const b = '#3b1106'; po(c, [[164, 322], [176, 240], [170, 170], [232, 170], [226, 240], [240, 322]], b); [[176, 176, 96, 96], [186, 172, 150, 70], [200, 172, 206, 60], [214, 172, 262, 74], [226, 178, 306, 104]].forEach((p, i) => { po(c, [[p[0], p[1]], [(p[0] + p[2]) / 2, (p[1] + p[3]) / 2 - 8], [p[2], p[3]]], 0, b, 13, 1); el(c, p[2] + sin(t + i) * 3, p[3], 40, 17, 0, '#2d5a27'); el(c, p[2] + 14 + sin(t + i) * 3, p[3] - 8, 24, 13, 0, '#43803a'); });
  const x = ((t * 16 + k * 60) % 480) - 40; [0, 46].forEach((d, i) => at(c, x + d, 318, 0, () => { po(c, [[-14, 0], [-12, -26], [12, -26], [14, 0], [9, 0], [7, -16], [-7, -16], [-9, 0]], '#000'); po(c, [[8, -24], [18, -64], [25, -62], [15, -20]], '#000'); po(c, [[17, -68], [36, -62], [34, -56], [18, -58]], '#000'); }, i ? .7 : 1));
  for (let i = 0; i < 20; i++) po(c, [[i * 20, 400], [i * 20 + 10, 368], [i * 20 + 20, 400]], ['#ffd23f', '#1d7874', '#e63946'][i % 3]);
},
chauau(c, t, k) {
  el(c, 90, 360, 230, 90, 0, '#5aa469'); el(c, 340, 370, 220, 80, 0, '#3f8a58'); [[70, 70], [300, 50]].forEach(([x, y]) => { const X = (x + t * 6) % 460 - 30; el(c, X, y, 44, 14, 0, '#fff'); el(c, X + 14, y - 12, 22, 15, 0, '#fff'); });
  po(c, [[158, 330], [174, 168], [246, 168], [262, 330]], '#fff'); po(c, [[222, 168], [246, 168], [262, 330], [228, 330]], '#d5dbe6'); po(c, [[166, 170], [210, 120], [254, 170]], '#c8553d'); rr(c, 196, 278, 30, 52, 14, '#7a3b2e'); ci(c, 210, 218, 12, '#345995');
  at(c, 210, 160, t * (.5 + k % 5 * .4), () => { for (let i = 0; i < 4; i++) { c.rotate(T / 4); re(c, -3, -138, 6, 138, '#7a3b2e'); re(c, 3, -134, 30, 108, '#ffe8c2'); for (let j = 0; j < 5; j++) re(c, 3, -134 + j * 26, 30, 3, '#7a3b2e'); re(c, 30, -134, 3, 108, '#7a3b2e'); } ci(c, 0, 0, 12, '#345995'); });
  for (let i = 0; i < 26; i++) { const x = i * 16 + 4, y = 356 + R(i) * 34, f = ['#ff4d6d', '#ffd166', '#fff'][i % 3]; re(c, x - 1, y, 3, 20, '#1f5a37'); el(c, x, y + sin(t * 2 + i), 6, 9, 0, f); }
},
chaumy(c, t, k) {
  ci(c, 200, 190, 92, '#ffd23f'); for (let i = 0; i < 16; i++) at(c, 200, 190, i * T / 16 + t * .1, () => po(c, [[-9, -102], [0, -130 - (i % 2) * 14], [9, -102]], '#ffd23f'));
  po(c, [[0, 330], [70, 262], [140, 262], [170, 318], [250, 280], [330, 280], [400, 330], [400, 400], [0, 400]], '#b5442e'); re(c, 0, 330, 400, 70, '#e07a45'); const g = '#0f5c4d', X = sin(t * 1.4 + k) * .03;
  at(c, 200, 360, X, () => { rr(c, -28, -210, 56, 214, 28, g); rr(c, -92, -138, 34, 76, 17, g); rr(c, -92, -90, 80, 32, 16, g); rr(c, 58, -168, 34, 96, 17, g); rr(c, 12, -104, 80, 32, 16, g); for (let i = -1; i < 2; i++) for (let j = 0; j < 9; j++) po(c, [[i * 14, -188 + j * 21], [i * 14 + 5, -193 + j * 21]], 0, '#8fe0b0', 3, 1); for (let j = 0; j < 5; j++) ci(c, cos(j * T / 5) * 9, -212 + sin(j * T / 5) * 9, 8, '#ff5d8f'); ci(c, 0, -212, 6, '#ffd23f'); });
  for (let i = 0; i < 6; i++) { const x = i * 68 - 2, y = 22 + sin(i / 5 * Math.PI) * 14 + sin(t * 2 + i) * 3; rr(c, x, y, 60, 46, 3, ['#ff5d8f', '#ffd23f', '#7b2cbf', '#ff8c42', '#fff', '#e63946'][i]); [[15, 16], [45, 16], [30, 26]].forEach(p => ci(c, x + p[0], y + p[1], 6, '#007f7f')); for (let j = 0; j < 5; j++) ci(c, x + 6 + j * 12, y + 46, 5, '#007f7f'); } po(c, [[0, 22], [200, 34], [400, 22]], 0, '#fff', 3, 1);
},
amthuc(c, t, k) {
  el(c, 206, 352, 150, 22, 0, 'rgba(120,60,0,.25)'); for (let i = 0; i < 3; i++) { const p = []; for (let j = 0; j < 16; j++) p.push([140 + i * 60 + sin(j * .5 - t * 2 + i * 2) * 14, 150 - j * 8]); po(c, p, 0, 'rgba(255,255,255,.85)', 11, 1); }
  c.beginPath(); c.moveTo(50, 196); c.bezierCurveTo(60, 330, 140, 346, 200, 346); c.bezierCurveTo(260, 346, 340, 330, 350, 196); c.fillStyle = '#d62839'; c.fill(); c.save(); c.clip(); po(c, [[230, 190], [360, 190], [360, 360], [200, 360]], 'rgba(90,0,20,.3)'); for (let i = 0; i < 9; i++) ci(c, 60 + i * 36, 250 + sin(i / 8 * Math.PI) * 24, 9, 0, '#ffe066', 4); c.restore(); rr(c, 150, 340, 100, 14, 5, '#8d1226');
  el(c, 200, 196, 150, 42, 0, '#fff'); el(c, 200, 198, 136, 34, 0, '#b5651d'); for (let i = 0; i < 9; i++) el(c, 160 + i * 9, 200 + sin(i) * 5, 50, 14, sin(i) * .2, 0, '#ffe9b0', 5); el(c, 268, 190, 34, 18, -.1, '#fff'); ci(c, 268, 188, 11, '#ff9f1c'); el(c, 116, 192, 28, 12, .3, '#a4303f'); [[90, 208], [210, 176], [236, 214], [150, 176]].forEach(p => ci(c, p[0], p[1], 6, '#4caf50', '#fff', 2));
  const l = 26 + sin(t * 1.5 + k) * 16; at(c, 190, 180 - l, 0, () => { for (let i = 0; i < 5; i++) po(c, [[-14 + i * 7, 0], [-16 + i * 8 + sin(t * 3 + i) * 3, l + 16]], 0, '#ffe9b0', 5, 1); at(c, 0, 0, -.5, () => { rr(c, -16, -5, 230, 8, 4, '#5a2a0c'); rr(c, -16, 8, 230, 8, 4, '#7a3b14'); }); });
},
thanthoai(c, t, k, px, py) {
  for (let i = 0; i < 30; i++) ci(c, R(i) * 400, R(i + 60) * 400, 1.5, '#cdd8ff'); const P = u => [200 + cos(u * 1.1) * 130 + sin(u * 2.3) * 24, 200 + sin(u * 1.7) * 120], N = 42, h = t * .9 + k * .5;
  for (let i = N; i > 0; i--) { const [x, y] = P(h - i * .055), [X, Y] = P(h - i * .055 + .03), a = Math.atan2(Y - y, X - x), r = 24 * Math.pow(1 - i / N, .5) + 4; at(c, x, y, a, () => { po(c, [[-8, -r + 3], [-16, -r - 13], [7, -r + 2]], '#ffb703'); ci(c, 0, 0, r, i % 2 ? '#1fb592' : '#17977a'); el(c, 0, r * .55, r * .7, r * .35, 0, '#ffe8a3'); }); }
  const [x, y] = P(h), [X, Y] = P(h + .04), a = Math.atan2(Y - y, X - x), d = (px - 200) * .02, e = (py - 200) * .02; const [q, w] = P(h + .55); ci(c, q + d, w + e, 25, 'rgba(255,240,180,.35)'); ci(c, q + d, w + e, 16, '#fff3c4');
  at(c, x, y, a, () => { if (cos(a) < 0) c.scale(1, -1); po(c, [[-14, -20], [-44, -46], [-22, -14]], '#ffb703'); po(c, [[-2, -22], [-24, -58], [-4, -24]], '#ffb703'); el(c, 6, 0, 34, 25, 0, '#1fb592'); el(c, 36, 6, 24, 15, 0, '#26c9a2'); ci(c, 52, 1, 3.5, '#0a3b30'); ci(c, 12, -10, 10, '#fff'); ci(c, 15, -10, 5, '#111'); po(c, [[54, 8], [84, -4 + sin(t * 4) * 8], [100, 6]], 0, '#ffb703', 3.5, 1); po(c, [[50, 12], [78, 24 + sin(t * 4 + 1) * 8], [92, 20]], 0, '#ffb703', 3.5, 1); po(c, [[-20, 8], [-42, 20], [-18, 22]], '#ff5a5f'); });
},
taichinh(c, t, k) {
  for (let i = 0; i < 6; i++) re(c, 20, 60 + i * 56, 360, 2, 'rgba(255,255,255,.12)'); const f = i => 210 - i * 2.4 + sin(i * .7) * 40 + (R(i) - .5) * 60, o = Math.floor(t * 1.6) + k * 5, s = (t * 1.6) % 1, L = [];
  for (let i = 0; i < 14; i++) { const n = (i + o) % 60, a = f(n % 40), b = f((n + 1) % 40), x = 28 + (i - s) * 28, up = b < a; const y = Math.min(a, b) + 20; re(c, x + 8, y - 16, 3, abs(a - b) + 32, up ? '#4ade80' : '#ff6b6b'); rr(c, x, y, 19, Math.max(6, abs(a - b)), 3, up ? '#4ade80' : '#ff6b6b'); re(c, x, 380 - R(n) * 46, 19, R(n) * 46, 'rgba(255,255,255,.25)'); L.push([x + 9, (a + b) / 2 + 20 - 30]); } po(c, L, 0, '#ffd166', 5, 1); const e = L[13]; ci(c, e[0], e[1], 8 + sin(t * 5) * 2, '#ffd166');
},
kinhte(c, t, k) {
  const a = sin(t * .9 + k * 1.2) * .2; po(c, [[150, 360], [200, 150], [250, 360]], '#3c1a78'); rr(c, 120, 352, 160, 18, 8, '#26104f'); at(c, 200, 140, a, () => { rr(c, -150, -8, 300, 16, 8, '#26104f'); ci(c, 0, 0, 18, '#ffd23f'); });
  [-1, 1].forEach(s => { const x = 200 + cos(a) * 142 * s, y = 140 + sin(a) * 142 * s; po(c, [[x - 48, y + 100], [x, y], [x + 48, y + 100]], 0, '#26104f', 4, 1); if (s < 0) { for (let i = 0; i < 6; i++) { const X = x - 26 + (i % 3) * 26, Y = y + 84 - Math.floor(i / 3) * 22; ci(c, X, Y, 14, '#ff7043'); po(c, [[X, Y - 12], [X + 6, Y - 20]], 0, '#2e7d32', 4, 1); } } else for (let i = 0; i < 5; i++) { el(c, x, y + 92 - i * 11, 26, 9, 0, '#c98500'); el(c, x, y + 88 - i * 11, 26, 9, 0, '#ffd23f'); } c.beginPath(); c.arc(x, y + 98, 52, 0, Math.PI); c.fillStyle = '#fff'; c.fill(); });
},
ketoan(c, t, k) {
  rr(c, 40, 60, 332, 290, 16, '#4a2511'); rr(c, 32, 50, 332, 290, 16, '#8a4b22'); rr(c, 50, 68, 296, 254, 6, '#ffe9c9'); const v = String(Math.floor(t * 7 + k * 1111) + 20482).padStart(7, '0').slice(-7); for (let i = 0; i < 7; i++) { const x = 74 + i * 41, d = +v[i]; re(c, x - 2, 68, 4, 254, '#5b2c11'); const F = (y, f) => { el(c, x, y + 3, 18, 12, 0, 'rgba(60,20,0,.35)'); el(c, x, y, 18, 12, 0, f); el(c, x - 5, y - 4, 6, 3, 0, 'rgba(255,255,255,.55)'); }; F(d >= 5 ? 118 : 90, '#1b6ca8'); for (let j = 0; j < 4; j++) F((j < d % 5 ? 160 : 206) + j * 26 + 6, i % 3 == 0 ? '#e4572e' : '#d1432a'); } re(c, 50, 134, 296, 10, '#8a4b22');
  for (let i = 0; i < 7; i++) tx(c, v[i], 74 + i * 41, 370, 24, '#0b3a57');
},
mkt(c, t, k) {
  for (let i = 0; i < 26; i++) { const u = (t * .22 + i / 26) % 1, w = u < .55 ? 150 * (1 - u * 1.45) + 8 : 14, ok = i % 4 == (k % 4) || u < .3 + R(i) * .35; if (!ok) continue; ci(c, 200 + (R(i) - .5) * 2 * w + sin(t * 2 + i) * 3, 30 + u * 350, 9, ['#fff', '#ffd23f', '#3a0ca3', '#7df9d6'][i % 4]); }
  const f = (y, a, b, h, g) => { po(c, [[200 - a, y], [200 + a, y], [200 + b, y + h], [200 - b, y + h]], g); }; c.globalAlpha = .82; f(96, 168, 124, 62, '#6a0f49'); f(164, 120, 78, 58, '#8c1d63'); f(228, 74, 34, 54, '#b12a7c'); f(288, 30, 26, 40, '#d6409b'); c.globalAlpha = 1; el(c, 200, 96, 168, 26, 0, 0, '#fff', 6); const s = 1 + abs(sin(t * 3)) * .1; at(c, 200, 362, 0, () => { c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-44, -10, -22, -34, 0, -12); c.bezierCurveTo(22, -34, 44, -10, 0, 20); c.fillStyle = '#fff'; c.fill(); }, s);
},
thuonghieu(c, t, k) {
  at(c, 200, 258, sin(t * .8) * .07, () => { c.beginPath(); c.arc(0, 0, 104, 0, Math.PI); c.arc(0, 0, 50, Math.PI, 0, true); c.closePath(); c.fillStyle = '#ff4d5e'; c.fill(); [-104, 50].forEach(x => { re(c, x, -84, 54, 86, '#ff4d5e'); re(c, x, -118, 54, 40, '#fff'); }); c.beginPath(); c.arc(0, 0, 104, 0, 1); c.arc(0, 0, 78, 1, 0, true); c.fillStyle = 'rgba(80,0,40,.3)'; c.fill(); });
  for (let i = 0; i < 12; i++) { const u = (t * .3 + i / 12 + k * .1) % 1, e = u * u, x0 = R(i) * 400, y0 = R(i + 5) * 70, g = i % 2 ? 278 : 122, x = x0 + (g - x0) * e, y = y0 + (132 - y0) * e, r = 13 * (1 - e * .5); if (i % 3 == 0) { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * .4, x - r, y - r * 1.6, x, y - r * .5); c.bezierCurveTo(x + r, y - r * 1.6, x + r * 2, y - r * .4, x, y + r); c.fillStyle = '#ff8fb0'; c.fill(); } else if (i % 3 == 1) { const p = []; for (let j = 0; j < 10; j++) { const q = j % 2 ? r * .5 : r * 1.2; p.push([x + sin(j * T / 10 + t) * q, y - cos(j * T / 10 + t) * q]); } po(c, p, '#ffd23f'); } else ci(c, x, y, r * .8, '#7df9d6'); }
  [122, 278].forEach((x, i) => [0, 1].forEach(j => { c.beginPath(); c.arc(x, 128, 38 + j * 18 + (t * 14 % 18), -2.4, -.75); c.strokeStyle = `rgba(255,255,255,${.6 - j * .25})`; c.lineWidth = 5; c.stroke(); }));
},
ai(c, t, k, px, py) {
  const dx = (px - 200) / 200 * 12, dy = (py - 200) / 200 * 9, b = Math.pow(Math.max(0, sin(t * 1.1)), 50), y = sin(t * 1.6) * 6; at(c, 0, y, 0, () => { re(c, 196, 44, 8, 46, '#16324f'); ci(c, 200, 40, 14 + sin(t * 4) * 2, '#ff6b6b'); rr(c, 46, 170, 34, 76, 12, '#16324f'); rr(c, 320, 170, 34, 76, 12, '#16324f'); rr(c, 78, 92, 252, 230, 46, '#12283f'); rr(c, 72, 84, 252, 230, 46, '#fff'); rr(c, 96, 118, 204, 122, 34, '#16324f'); [150, 246].forEach(x => { el(c, x + dx, 178 + dy, 24, 26 * (1 - b) + 2, 0, '#5ff2d2'); if (b < .5) ci(c, x + dx + 8, 168 + dy, 7, '#fff'); });
    const m = k % 3; if (m == 0) { c.beginPath(); c.arc(198, 256, 28, .3, Math.PI - .3); c.strokeStyle = '#16324f'; c.lineWidth = 8; c.lineCap = 'round'; c.stroke(); } else if (m == 1) ci(c, 198, 274, 13, '#16324f'); else for (let i = 0; i < 7; i++) rr(c, 150 + i * 14, 274 - abs(sin(t * 7 + i)) * 14, 8, 6 + abs(sin(t * 7 + i)) * 28, 4, '#16324f'); ci(c, 104, 262, 12, '#ffb3c1'); ci(c, 292, 262, 12, '#ffb3c1'); rr(c, 150, 322, 96, 26, 8, '#16324f'); }); rr(c, 96, 358, 208, 60, 26, '#ff6b6b');
},
congnghe(c, t, k) {
  const L = []; for (let i = 0; i < 5; i++) { const o = 136 + i * 32; L.push([[o, 120], [o, 70 - i % 2 * 24], [o + (i - 2) * 26, 40 - i % 2 * 24], [o + (i - 2) * 26, -10]], [[o, 280], [o, 330 + i % 2 * 24], [o + (i - 2) * 26, 360 + i % 2 * 24], [o + (i - 2) * 26, 410]], [[120, o], [70 - i % 2 * 24, o], [40 - i % 2 * 24, o + (i - 2) * 26], [-10, o + (i - 2) * 26]], [[280, o], [330 + i % 2 * 24, o], [360 + i % 2 * 24, o + (i - 2) * 26], [410, o + (i - 2) * 26]]); }
  L.forEach((l, n) => { po(c, l, 0, '#1f6f8b', 6, 1); const u = ((t * .5 + R(n) + k * .2) % 1) * 3, s = Math.min(2, Math.floor(u)), f = u - s, a = l[s], b = l[s + 1]; ci(c, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 6, n % 3 ? '#5ff2d2' : '#ffd23f'); }); rr(c, 116, 116, 176, 176, 18, '#021520'); rr(c, 112, 110, 176, 176, 18, '#e8f1f2'); rr(c, 136, 134, 128, 128, 12, '#0f4c5c');
  for (let i = 0; i < 16; i++) { const on = R(i + Math.floor(t * 3) * 7) > .5; rr(c, 148 + i % 4 * 27, 146 + Math.floor(i / 4) * 27, 21, 21, 5, on ? '#5ff2d2' : '#1b6b7f'); } ci(c, 128, 126, 5, '#0f4c5c');
},
bds(c, t, k) {
  const X = (x, y, w, h, f, l, r) => { const a = w * .5; po(c, [[x, y - h], [x + w, y - h - a], [x, y - h - w], [x - w, y - h - a]], f); po(c, [[x - w, y - a], [x, y], [x, y - h], [x - w, y - a - h]], l); po(c, [[x + w, y - a], [x, y], [x, y - h], [x + w, y - a - h]], r); };
  X(200, 384, 180, 12, '#7cc47f', '#4c9156', '#3d7a48'); po(c, [[110, 327], [128, 318], [308, 318 + 10], [290, 337]], '#fff3'); const g = i => .72 + .28 * sin(t * .9 + i * 1.7 + k);
  [[200, 246, 34, 170, '#ffd9b8', '#ff8a5c', '#d9643a', 0], [122, 288, 32, 110, '#e6f0ff', '#5a8dee', '#3a67c4', 1], [280, 288, 32, 130, '#fff1c2', '#ffc145', '#d99a1c', 2], [200, 330, 34, 66, '#ffe3ec', '#ef5d8f', '#bf3a6a', 3]].forEach(([x, y, w, h, f, l, r, i]) => { h *= g(i); X(x, y, w, h, f, l, r); for (let q = 0; q < Math.floor((h - 12) / 20); q++) for (let z = 0; z < 2; z++) { const yy = y - h + 12 + q * 20, a = w * .5; po(c, [[x - w + 6 + z * 14, yy - a + 5 + z * 7], [x - w + 14 + z * 14, yy - a + 9 + z * 7], [x - w + 14 + z * 14, yy - a + 19 + z * 7], [x - w + 6 + z * 14, yy - a + 15 + z * 7]], '#ffffffd9'); } });
  [[70, 318], [330, 318], [244, 352], [156, 352]].forEach(([x, y], i) => { re(c, x - 2, y - 14, 4, 14, '#6b3d1e'); ci(c, x, y - 24, 15, '#2f8f5b'); ci(c, x - 4, y - 29, 7, '#5cc07f'); }); const y = 60 + sin(t * 2) * 6; at(c, 200, y - 14, 0, () => { c.beginPath(); c.arc(0, 0, 26, Math.PI * .85, Math.PI * .15); c.lineTo(0, 44); c.closePath(); c.fillStyle = '#e5383b'; c.fill(); ci(c, 0, 0, 10, '#fff'); });
},
quantri(c, t, k) {
  const G = (x, y, r, n, a, f, g) => at(c, x, y, a, () => { const p = []; for (let i = 0; i < n; i++) { const q = i * T / n, w = T / n; p.push([cos(q) * r, sin(q) * r], [cos(q + w * .12) * (r + 17), sin(q + w * .12) * (r + 17)], [cos(q + w * .42) * (r + 17), sin(q + w * .42) * (r + 17)], [cos(q + w * .54) * r, sin(q + w * .54) * r]); } po(c, p, f); ci(c, 0, 0, r * .72, g); for (let i = 0; i < 5; i++) { const q = i * T / 5; po(c, [[0, 0], [cos(q) * r * .74, sin(q) * r * .74]], 0, f, r * .16, 1); } ci(c, 0, 0, r * .28, f); ci(c, 0, 0, r * .12, g); });
  const s = t * (.35 + k % 4 * .25); G(146, 158, 86, 16, s, '#ffd166', '#2c3f5c'); G(282, 260, 58, 11, -s * 16 / 11 + .16, '#ef476f', '#2c3f5c'); G(150, 316, 42, 8, -s * 2 + .1, '#06d6a0', '#2c3f5c'); G(318, 112, 34, 7, s * 1.9, '#fff', '#2c3f5c');
}});
})();
