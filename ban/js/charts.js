/* Biểu đồ SVG tự vẽ: nét mảnh, trục mờ, rê chuột hoặc chạm để đọc số, phím mũi tên cũng dùng được. */
import { esc, V, num, tien, dshort, dow, day, clamp } from './util.js';
import { tip, untip } from './ui.js';
import { calm } from './motion.js';

/** Vạch chia tròn số: 0, a, 2a… */
export function vach(max, n = 2) { if (!max) return [0, 1]; const t = max / n, p = 10 ** Math.floor(Math.log10(t)), b = [1, 2, 2.5, 5, 10].find(x => x * p >= t) * p, L = []; for (let i = 0; i <= Math.ceil(max / b - 1e-9); i++) L.push(i * b); return L; }
const line = P => P.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
/** Đường cong êm đi đúng qua từng điểm, không vượt quá đỉnh. */
function cong(P) { if (P.length < 3) return line(P); const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]); let s = `M${P[0][0].toFixed(1)} ${P[0][1].toFixed(1)}`; for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; s += `C${(P[i][0] + h).toFixed(1)} ${(P[i][1] + m[i] * h).toFixed(1)} ${(P[i + 1][0] - h).toFixed(1)} ${(P[i + 1][1] - m[i + 1] * h).toFixed(1)} ${P[i + 1][0].toFixed(1)} ${P[i + 1][1].toFixed(1)}`; } return s; }
const cot = (x, y, w, h) => { const r = Math.min(4, w / 2, h); return h <= 0 ? '' : `M${x} ${y + h}V${y + r}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + h}z`; };

/** Nét xu hướng nhỏ trong thẻ. v: dãy số, điểm cuối là hôm nay. */
export function spark(v, w = 300, h = 70, tb) {
  const M = Math.max(...v, tb || 0) || 1, X = i => i * (w - 7) / (v.length - 1), Y = n => h - 5 - n / M * (h - 14), P = v.map((n, i) => [X(i), Y(n)]), e = P[P.length - 1];
  return `<svg class="sp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="${cong(P)}L${e[0]} ${h}L${P[0][0]} ${h}z"/>${tb ? `<path class="tb" d="M0 ${Y(tb)}H${w}"/>` : ''}<path class="ln" d="${cong(P)}"/></svg><i class="sp-d" style="left:${e[0] / w * 100}%;top:${e[1] / h * 100}%"></i>`;
}

/**
 * Nhiều khung chồng nhau, chung trục ngày và chung vạch dò.
 * L: [{d,…}] · F: [{k,ten,kieu:'vung'|'cot'|'duong',f:hàm lấy số,fmt,cao,tb,mau}]
 */
export function khung(el, L, F, o = {}) {
  const W = Math.max(280, el.clientWidth), tr = o.trai ?? 46, ph = 10, dau = !el.dataset.on; let y = 0, s = '', n = L.length; const bw = (W - tr - ph) / n, X = i => tr + bw * (i + .5), K = [];
  for (const f of F) {
    const v = L.map(f.f), max = Math.max(...v.filter(x => x != null), f.tb || 0, 1), T = vach(max, 2), top = T[T.length - 1], y0 = y + 26, h = f.cao, Y = x => y0 + h - x / top * h; K.push({ f, v, Y });
    s += `<text class="tt" x="0" y="${y + 12}">${esc(f.ten)}</text>`; T.forEach(t => s += `<path class="${t ? 'gr' : 'nen'}" d="M${tr} ${Y(t)}H${W - ph}"/><text class="tk" x="${tr - 8}" y="${Y(t) + 4}" text-anchor="end">${esc(f.truc ? f.truc(t) : f.fmt(t))}</text>`);
    if (f.kieu === 'cot') { const w = Math.min(24, Math.max(2, bw - 2)); s += `<g class="cots s${f.mau || 1}">${v.map((x, i) => `<path d="${cot(X(i) - w / 2, Y(x || 0), w, y0 + h - Y(x || 0))}" ${i === n - 1 ? 'class="nay"' : ''}/>`).join('')}</g>`; }
    else { const doan = []; let c = []; v.forEach((x, i) => { if (x == null) { c.length && doan.push(c); c = []; } else c.push([X(i), Y(x)]); }); c.length && doan.push(c); for (const P of doan) { const dd = cong(P); if (f.kieu === 'vung') s += `<path class="ar s${f.mau || 1}" d="${dd}L${P[P.length - 1][0]} ${y0 + h}L${P[0][0]} ${y0 + h}z"/>`; s += P.length > 1 ? `<path class="ln s${f.mau || 1}" d="${dd}"/>` : `<circle class="dt s${f.mau || 1}" cx="${P[0][0]}" cy="${P[0][1]}" r="3"/>`; } const e = v[n - 1]; if (e != null) s += `<circle class="dt s${f.mau || 1}" cx="${X(n - 1)}" cy="${Y(e)}" r="4.5"/>`; }
    if (f.tb) s += `<path class="moc" d="M${tr} ${Y(f.tb)}H${W - ph}"/><path class="moc" d="M${W - ph - 24} ${y0 - 18}h24"/><text class="mc" x="${W - ph - 31}" y="${y0 - 14}" text-anchor="end">${esc(f.tbT)}</text>`;
    y = y0 + h + 14;
  }
  const buoc = Math.ceil(n / Math.max(3, Math.floor((W - tr) / 64))); for (let i = n - 1; i >= 0; i -= buoc) s += `<text class="tk" x="${X(i)}" y="${y + 6}" text-anchor="middle">${i === n - 1 ? V('Nay', 'Now') : dshort(L[i].d)}</text>`; y += 12;
  el.innerHTML = `<svg class="bdo" width="${W}" height="${y}" viewBox="0 0 ${W} ${y}" tabindex="0" role="img" aria-label="${esc(o.nhan || '')}">${s}<g class="do" hidden><path/>${K.map((k, i) => (k.f.kieu === 'cot' ? '' : `<circle class="dt s${k.f.mau || 1}" r="4.5"/>`)).join('')}</g></svg>`;
  const v = el.firstChild, G = v.querySelector('.do'), duong = G.querySelector('path'), C = G.querySelectorAll('circle'), H = K.filter(k => k.f.kieu !== 'cot'); let ci = -1;
  const xem = (i, cx, cy) => {
    i = clamp(i, 0, n - 1); ci = i; G.removeAttribute('hidden'); duong.setAttribute('d', `M${X(i)} 18V${y - 24}`); H.forEach((k, j) => { const x = k.v[i]; C[j].style.display = x == null ? 'none' : ''; if (x != null) { C[j].setAttribute('cx', X(i)); C[j].setAttribute('cy', k.Y(x)); } }); v.querySelectorAll('.cots').forEach(q => [...q.children].forEach((p, j) => p.classList.toggle('mo', j !== i)));
    const d = L[i].d, r = v.getBoundingClientRect(); tip(cx ?? r.left + X(i), cy ?? r.top + r.height * .4, `<p>${dow(day(0, d).getDay())}, ${dshort(d)}</p>${K.map(k => `<div><i class="s${k.f.mau || 1}"></i><b>${k.v[i] == null ? V('chưa có', 'none') : esc(k.f.fmt(k.v[i]))}</b><span>${esc(k.f.ten)}</span></div>`).join('')}`);
  };
  const an = () => { G.setAttribute('hidden', ''); ci = -1; untip(); v.querySelectorAll('.mo').forEach(p => p.classList.remove('mo')); };
  const theo = e => { const r = v.getBoundingClientRect(); xem(Math.floor((e.clientX - r.left - tr) / bw), e.clientX, e.clientY); };
  v.addEventListener('pointermove', theo); v.addEventListener('pointerdown', theo); v.addEventListener('pointerleave', an); v.addEventListener('blur', an); v.addEventListener('focus', () => { if (v.matches(':focus-visible')) xem(n - 1); });
  v.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); xem((ci < 0 ? n - 1 : ci) + (e.key === 'ArrowLeft' ? -1 : 1)); } else if (e.key === 'Escape') an(); });
  if (dau && !calm()) { v.classList.add('moi'); } el.dataset.on = 1;
}
/** Bảng số cho người muốn đọc thay vì nhìn hình. */
export const bang = (dau, dong, cls = '') => `<div class="bg ${cls}"><table><thead><tr>${dau.map(h => `<th${h[1] ? ' class="r"' : ''}>${esc(h[0])}</th>`).join('')}</tr></thead><tbody>${dong.map(r => `<tr>${r.map((c, i) => (i ? `<td${dau[i][1] ? ' class="r"' : ''}>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
