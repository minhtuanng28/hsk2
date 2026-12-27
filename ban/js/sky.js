/* Cảnh Sài Gòn bên sông: Landmark 81, Bitexco, thuyền. Dựng một lần, sau đó chỉ đổi màu và vị trí nên rất nhẹ. */
import { $, store, V, lang } from './util.js';

const MAU = [[0, '#0b1140', '#28389a'], [5, '#161f63', '#4f55bd'], [6.3, '#3a5bd6', '#ffb08a'], [8.5, '#2a72f5', '#9fd2ff'], [15, '#2a6ff2', '#a9d9ff'], [17.2, '#4146cf', '#ffa069'], [18.5, '#20257c', '#c065a4'], [20, '#0e154a', '#3040a2'], [24, '#0b1140', '#28389a']];
const hx = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const XA = [[0, 56, 74], [54, 40, 112], [92, 50, 64], [140, 34, 138], [172, 46, 86], [216, 40, 116], [254, 58, 70], [310, 36, 126], [344, 50, 88], [392, 70, 104]];
const GAN = [[-6, 48, 50], [40, 36, 86], [74, 54, 42], [126, 32, 72], [256, 42, 62], [296, 34, 48], [366, 40, 80], [404, 62, 54]];
const nha = (L, y, n = 5) => Array.from({ length: n }, (_, i) => i - (n >> 1)).map(k => L.map(([x, w, h]) => `M${x + k * 462} ${y - h}h${w}v${h}h-${w}z`).join('')).join('');
const den = (L, y, m, n = 5) => Array.from({ length: n }, (_, i) => i - (n >> 1)).map(k => L.map(([x, w, h], a) => { let s = ''; for (let r = 0; r < Math.floor(h / 14) - 1; r++) for (let c = 0; c < Math.floor(w / 11) - 1; c++) if ((a * 7 + r * 5 + c * 3 + m) % 5 < 2) s += `M${x + k * 462 + 8 + c * 11} ${y - h + 9 + r * 14}h4v6h-4z`; return s; }).join('')).join('');
/* Sao rải ngẫu nhiên nhưng cố định, thưa dần khi xuống thấp. */
const SAO = (() => { let s = 5, r = () => (s = (s * 16807) % 2147483647) / 2147483647, d = ''; for (let n = 0; n < 130; n++) { const x = (r() * 1400 - 470).toFixed(1), y = (r() ** 1.3 * 320 - 130).toFixed(1), k = r() < .16 ? 3 : .9 + r() * .9; d += k > 2.5 ? `M${x} ${y - k}l${k * .28} ${k * .72} ${k * .72} ${k * .28}-${(k * .72).toFixed(2)} ${(k * .28).toFixed(2)}-${(k * .28).toFixed(2)} ${(k * .72).toFixed(2)}-${(k * .28).toFixed(2)}-${(k * .72).toFixed(2)}-${(k * .72).toFixed(2)}-${(k * .28).toFixed(2)} ${(k * .72).toFixed(2)}-${(k * .28).toFixed(2)}z` : `M${x} ${y}m-${k.toFixed(2)} 0a${k.toFixed(2)} ${k.toFixed(2)} 0 1 0 ${(k * 2).toFixed(2)} 0a${k.toFixed(2)} ${k.toFixed(2)} 0 1 0-${(k * 2).toFixed(2)} 0`; } return d; })();
/* Phần chuyển động nằm ở lớp riêng, GPU chỉ việc dời lớp chứ không vẽ lại cảnh. */
const LOP = (c, h) => `<svg class="lop ${c}" viewBox="@VB" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${h}</svg>`;
const MUA = (() => { let s = 11, r = () => (s = (s * 16807) % 2147483647) / 2147483647, d = ''; for (let n = 0; n < 230; n++) d += `M${(r() * 1420 - 440).toFixed(0)} ${(r() * 860 - 430).toFixed(0)}l-5 17`; return d; })();
let dem = 0;
export class Sky {
  constructor(host, vb = '0 0 460 390') {
    const i = 'tr' + (++dem), Y = 306;
    host.innerHTML = (`<svg viewBox="@VB" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${i}" x2="0" y2="1"><stop data-r="a"/><stop offset=".78" data-r="b"/></linearGradient><linearGradient id="${i}s" x2="0" y2="1"><stop data-r="c"/><stop offset="1" data-r="d"/></linearGradient></defs>
<rect x="-1000" y="-1000" width="2460" height="1001" data-r="tren"/><rect x="-1000" width="2460" height="390" fill="url(#${i})"/>
<path data-r="sao" fill="#fff" d="${SAO}"/>
<g data-r="nt"><circle r="46" fill="#fff" opacity=".14"/><circle r="27" data-r="td"/><path data-r="khuyet" d="M9-25A27 27 0 1 0 25 9 22 22 0 0 1 9-25z" fill="#fff3cf"/></g>
<path data-r="xa" d="${nha(XA, Y - 10)}"/><path data-r="d1" fill="#ffe08a" d="${den(XA, Y - 10, 1)}"/>
<path data-r="gan" d="${nha(GAN, Y)}M192 ${Y}v-104h7v-26h7v-26h7v-30h4v-24h2v-22h2v22h2v24h4v30h7v26h7v26h7v104zM316 ${Y}c-5-62 0-104 16-134l6-6c10 30 14 86 11 140zM345 ${Y - 92}h17c0 5-4 8-9 8h-8z"/>
<path data-r="d2" fill="#ffd45e" d="${den(GAN, Y, 3)}M217 ${Y - 214}h6v204h-6zM204 ${Y - 140}h4v5h-4zM204 ${Y - 122}h4v5h-4zM204 ${Y - 86}h4v5h-4zM232 ${Y - 132}h4v5h-4zM232 ${Y - 104}h4v5h-4zM232 ${Y - 70}h4v5h-4zM326 ${Y - 110}h12v3h-12zM324 ${Y - 90}h16v3h-16zM323 ${Y - 60}h20v3h-20zM322 ${Y - 34}h22v3h-22z"/>
<rect x="-1000" y="${Y}" width="2460" height="90" fill="url(#${i}s)"/><g stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".34"><path d="${[-460, 0, 460].map(k => `M${k + 26} ${Y + 14}h50M${k + 112} ${Y + 34}h74M${k + 246} ${Y + 11}h38M${k + 322} ${Y + 42}h84M${k + 392} ${Y + 20}h30M${k + 58} ${Y + 58}h42M${k + 262} ${Y + 60}h54`).join('')}"/></g></svg>${LOP('may m1', `<g data-r="m1"><path d="M286 128a16 16 0 0 1 30-9 21 21 0 0 1 38 9 13 13 0 0 1-2 25h-63a13 13 0 0 1-3-25z"/><path d="M-120 96a13 13 0 0 1 24-7 17 17 0 0 1 31 7 10 10 0 0 1-2 20h-51a10 10 0 0 1-2-20z"/></g>`)}${LOP('may m2', `<g data-r="m2"><path d="M120 178a11 11 0 0 1 21-6 14 14 0 0 1 26 6 9 9 0 0 1-1 17h-44a9 9 0 0 1-2-17z"/><path d="M470 160a11 11 0 0 1 21-6 14 14 0 0 1 26 6 9 9 0 0 1-1 17h-44a9 9 0 0 1-2-17z"/></g>`)}${LOP('thuyen', `<path d="M0 ${Y + 26}h62l-11 16H12z" fill="#ff6247"/><path d="M16 ${Y + 26}v-13h27v13z" fill="#fff"/><path d="M22 ${Y + 17}h5v5h-5zM32 ${Y + 17}h5v5h-5z" fill="#2f5bff"/><path d="M33 ${Y + 13}v-17l17 13z" fill="#ffc93d"/>`)}${LOP('mua', `<path data-r="mua" stroke="#dff0ff" stroke-width="1.6" stroke-linecap="round" opacity=".65" d="${MUA}"/>`)}`).replaceAll('@VB', vb);
    this.r = {}; host.querySelectorAll('[data-r]').forEach(e => this.r[e.dataset.r] = e);
  }
  set(h, o = {}) {
    const k = h.toFixed(2) + (o.mua ? 'm' : '') + (o.may ? 'y' : ''); if (this.k === k) return; this.k = k;
    let i = 0; while (MAU[i + 1][0] < h) i++; const A = MAU[i], B = MAU[i + 1], t = (h - A[0]) / (B[0] - A[0]); let up = hx(A[1], B[1], t), lo = hx(A[2], B[2], t);
    if (o.mua) { up = hx(up, '#46527e', .5); lo = hx(lo, '#8792b8', .5); } else if (o.may) { up = hx(up, '#5870b4', .25); lo = hx(lo, '#b9c6e6', .3); }
    const dem = h < 6 || h > 18.1, toi = h < 5.4 || h > 18.7 ? 1 : h < 6.4 ? 6.4 - h : h > 17.7 ? h - 17.7 : 0, q = dem ? ((h + 6) % 24) / 12 : (h - 6) / 12, x = 250 + 170 * q, y = 208 - 146 * Math.sin(Math.PI * q), R = this.r, a = (n, k, v) => R[n].setAttribute(k, v);
    a('a', 'stop-color', up); a('b', 'stop-color', lo); a('tren', 'fill', up); a('c', 'stop-color', hx(up, '#0d1a63', .35)); a('d', 'stop-color', hx(up, '#0a1347', .62));
    a('xa', 'fill', hx(lo, '#2a3aa0', .46)); a('gan', 'fill', hx(lo, '#0d1757', .8)); a('sao', 'opacity', (o.mua || o.may ? .25 : .9) * toi); a('d1', 'opacity', .5 * toi); a('d2', 'opacity', toi);
    ['m1', 'm2'].forEach(m => { a(m, 'fill', hx('#ffffff', hx(up, '#8fa3ea', .55), toi)); R[m].style.opacity = toi > .5 ? .5 : m === 'm1' ? .92 : .7; }); a('nt', 'transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); a('td', 'fill', h > 16.6 ? '#ffc24a' : '#ffe066'); R.td.style.display = dem ? 'none' : ''; R.khuyet.style.display = dem ? '' : 'none'; a('nt', 'opacity', o.mua ? .25 : 1); R.mua.parentNode.style.display = o.mua ? '' : 'none';
  }
}

/* ---- thời tiết Sài Gòn từ Open-Meteo, nhớ 30 phút ---- */
export const TT = { d: store.get('ban-troi', null) }; let hoi = 0;
const loai = c => (c <= 0 ? 0 : c <= 2 ? 1 : c === 3 ? 2 : c < 50 ? 3 : c < 60 ? 4 : c < 70 || (c > 79 && c < 90) ? 5 : c >= 95 ? 6 : 5);
const CHU = [['Trời quang', 'Clear'], ['Ít mây', 'Partly cloudy'], ['Nhiều mây', 'Cloudy'], ['Sương mù', 'Foggy'], ['Mưa phùn', 'Drizzle'], ['Có mưa', 'Rain'], ['Có dông', 'Thunderstorm']];
export async function troi(ve) {
  if (Date.now() - hoi < 6e4 || (TT.d && Date.now() - TT.d.at < 30 * 6e4)) return; hoi = Date.now();
  try {
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=10.78&longitude=106.7&hourly=temperature_2m,precipitation_probability,weather_code&timezone=Asia%2FHo_Chi_Minh&forecast_days=3'), j = await r.json(), H = j.hourly;
    TT.d = { at: Date.now(), h: H.time.map((t, i) => [t.slice(0, 13), Math.round(H.temperature_2m[i]), H.precipitation_probability[i] || 0, H.weather_code[i]]) }; store.set('ban-troi', TT.d); ve?.();
  } catch { }
}
/** Dự báo cho thời điểm d: {t nhiệt độ, p % mưa, chu, mua, may}. */
export function luc(d) {
  const k = d.toLocaleDateString('sv-SE') + 'T' + String(d.getHours()).padStart(2, '0'), x = TT.d?.h.find(h => h[0] === k); if (!x || Date.now() - TT.d.at > 12 * 36e5) return null;
  const l = loai(x[3]); return { t: x[1], p: x[2], chu: CHU[l][lang === 'en' ? 1 : 0], mua: l >= 4 && x[2] >= 40, may: l === 2 || l === 3 };
}
