/* Màn hình chờ để mở cả ngày, và cửa sổ nổi luôn nằm trên các app khác. */
import { $, esc, V, T, hm, dlong, morph, A, toast, num, tien, p2 } from './util.js';
import { g } from './icons.js';
import { Sky, luc, troi } from './sky.js';
import { nay, row, oThem, han } from './tasks.js';
import { so } from './data.js';
import * as H from './han.js';
import * as F from './focus.js';
import { anim, SP } from './motion.js';

let e = $('#cho'), khoa = null, s = null, an = 0;
export const dangCho = () => !e.hidden;
export async function cho(v) {
  if (!v) { khoa?.release?.().catch?.(() => { }); khoa = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); if (!e.hidden) { const a = anim(e, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' }); const het = () => { e.hidden = true; A.doRong?.(); }; a ? (a.onfinish = het) : het(); } document.documentElement.classList.remove('dang-cho'); return; }
  e.hidden = false; document.documentElement.classList.add('dang-cho'); if (!s) { e.innerHTML = '<div class="cho-c"></div><div class="cho-n"></div>'; s = new Sky($('.cho-c', e), innerWidth > innerHeight ? '-330 -127 920 517' : '-10 -330 460 720'); } veCho(); anim(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 320 }); $('.cho-x', e)?.focus({ preventScroll: true });
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch { } try { khoa = await navigator.wakeLock?.request('screen'); } catch { }
}
document.addEventListener('visibilitychange', async () => { if (!document.hidden && dangCho() && !khoa?.released === false) try { khoa = await navigator.wakeLock?.request('screen'); } catch { } });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && dangCho()) cho(false); });
e.addEventListener('pointermove', () => { e.classList.remove('im'); clearTimeout(an); an = setTimeout(() => e.classList.add('im'), 3500); });
export function veCho() {
  if (!dangCho() || !s) return; const d = new Date(), w = luc(d); s.set(d.getHours() + d.getMinutes() / 60, w || {}); const L = nay().filter(t => t.st !== 2).slice(0, 4), S = so(), c = H.tu();
  morph($('.cho-n', e), `<div class="cho-d"><p>${dlong()}${w ? ` · ${w.t}° ${esc(w.chu)}` : ''}</p><b data-roll>${hm()}</b></div><div class="cho-b"><div class="cx"><h3>${L.length ? V('Việc tiếp theo', 'Up next') : V('Việc hôm nay', 'Today')}</h3>${L.length ? `<ul>${L.map(t => `<li>${t.h ? `<b>${t.h}</b> ` : ''}${esc(t.t)}</li>`).join('')}</ul>` : `<p>${V('Đã xong hết.', 'All done.')}</p>`}</div>${S?.P || S?.Q ? `<div class="cx so2">${S.P ? `<div><h3>${V('Bài đã đăng', 'Posts')}</h3><b data-roll>${S.P.xong}/${S.P.tong}</b></div>` : ''}${S.Q ? `<div><h3>${V('Chi quảng cáo', 'Ad spend')}</h3><b data-roll>${tien(S.Q.nay.chi)}</b></div><div><h3>${V('Lead', 'Leads')}</h3><b data-roll>${num(S.Q.nay.lead)}</b></div>` : ''}</div>` : ''}<div class="cx hz"><b lang="zh">${esc(c.h)}</b><div><p>${esc(c.p)}</p><p>${esc(V(c.v, c.e || c.v))}</p></div></div>${F.F.end ? `<div class="cx"><h3>${V('Tập trung', 'Focus')}</h3><b class="lon" data-tt>${F.ms(F.con())}</b></div>` : ''}</div><button class="cho-x" data-a="thoicho">${g('x')}${V('Thoát', 'Exit')}</button>`);
}

/* ---- cửa sổ nổi (Chrome, Edge trên máy tính) ---- */
let W = null;
export async function pip() {
  if (!('documentPictureInPicture' in window)) return toast(V('Cửa sổ nổi chỉ có trên Chrome và Edge máy tính', 'The floating window needs Chrome or Edge on a computer'));
  if (W && !W.closed) return W.focus(); try { W = await documentPictureInPicture.requestWindow({ width: 300, height: 380 }); } catch { return toast(V('Chưa mở được cửa sổ nổi', 'Could not open the floating window')); }
  const d = W.document; d.documentElement.lang = document.documentElement.lang; for (const a of ['data-t', 'data-dk', 'data-apple', 'data-nhe', 'data-yen']) if (document.documentElement.hasAttribute(a)) d.documentElement.setAttribute(a, document.documentElement.getAttribute(a)); const l = d.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('ban.css', location.href).href; d.head.append(l); const b = d.createElement('base'); b.href = location.href; d.head.prepend(b); d.title = 'Bàn Mintun'; d.body.className = 'noi'; d.body.innerHTML = '<div id="noi"></div>'; vePip();
  d.addEventListener('click', v => { const b = v.target.closest('[data-a]'); if (b && A.act[b.dataset.a]) { v.preventDefault(); A.act[b.dataset.a](b.dataset, b); } });
  d.addEventListener('submit', v => { v.preventDefault(); const i = v.target.querySelector('input'), t = i.value.trim(); if (t) { import('./tasks.js').then(m => { m.add(t); vePip(); }); i.value = ''; } });
  W.addEventListener('pagehide', () => { W = null; });
}
export const coPip = () => !!W && !W.closed;
export function vePip() {
  if (!W || W.closed) return; const e = W.document.getElementById('noi'), L = nay(), m = L.filter(t => t.st !== 2); if (!e) return; const t = m.slice(0, 7).map(x => row(x, true)).join('');
  morph(e, `<div class="noi-d"><b data-ng>${hm()}</b><button class="go ${F.F.end ? 'on' : ''}" data-a="foc" aria-label="${V('Tập trung', 'Focus')}">${g(F.F.end ? 'pause' : 'play')}</button><span data-tt2>${F.ms(F.con())}</span></div><ul class="tk">${t || `<li class="em">${V('Hôm nay không còn việc nào.', 'Nothing left today.')}</li>`}</ul>${oThem(V('Thêm việc', 'Add a task'), 'qn')}`);
}
export const nhipPip = () => { if (!W || W.closed) return; const q = W.document.querySelector('[data-tt2]'); if (q && F.F.end) q.textContent = F.ms(F.con()); };
Object.assign(A.act, { cho: () => cho(true), thoicho: () => cho(false), pip });
