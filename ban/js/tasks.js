/* Việc: danh sách hôm nay, bảng theo cột, danh sách theo ngày, nhắc giờ, lặp lại. */
import { $, $$, esc, uid, V, T, ds, day, dplus, dday, dnear, hm, A, morph, toast, store, clamp, MAY } from './util.js';
import { g } from './icons.js';
import { all, get, put, del } from './store.js';
import { form, menu, isOpen } from './ui.js';
import { doc, ke } from './parse.js';
import { flip, Spring, run, calm, anim, SP } from './motion.js';

export const COT = [['Cần làm', 'To do', '#8059f5'], ['Đang làm', 'Doing', '#1b98ee'], ['Xong', 'Done', '#12a87e']];
const LAP = [['', 'Không lặp', 'Never'], ['d', 'Hằng ngày', 'Every day'], ['wd', 'Ngày thường', 'Weekdays'], ['w', 'Hằng tuần', 'Every week'], ['m', 'Hằng tháng', 'Every month']];
export const lapT = r => { const x = LAP.find(l => l[0] === r); return x && r ? V(x[1], x[2]) : ''; };
const ss = (a, b) => (a.st === 2) - (b.st === 2) || (b.p || 0) - (a.p || 0) || (a.d || '9').localeCompare(b.d || '9') || (a.h || '99').localeCompare(b.h || '99') || (a.at || 0) - (b.at || 0);
export const tasks = () => all('tk').sort(ss);
/** Việc của hôm nay: đến hạn, quá hạn, đang làm, chưa có ngày; việc đã xong trong hôm nay vẫn hiện để thấy mình làm được gì. */
export const nay = () => { const t = T(); return tasks().filter(x => (x.st === 2 ? x.dn === t : (!x.d || x.d <= t || x.st === 1))); };

export function stat(id, s) {
  const t = get(id); if (!t || (t.st || 0) === s) return; const o = { st: s, dn: s === 2 ? T() : '' };
  if (s === 2 && t.r) { const d = ke(t.d, t.r); if (d) { const n = uid('tk'), { k, t: ten, p, h, r, x } = t; put(n, { k, t: ten, p: p || 0, h: h || '', r, x: x || '', st: 0, d, at: Date.now() }); o.nx = n; } }
  if (s !== 2 && t.nx) { const n = get(t.nx); if (n && !n.st) del(t.nx); o.nx = ''; }
  put(id, o);
}
export function add(s, x = {}) {
  const v = typeof s === 'string' ? doc(s) : s; if (!v.t) return null; const id = uid('tk');
  put(id, { k: 'tk', t: v.t.slice(0, 200), st: x.st || 0, p: v.p || 0, d: v.d || x.d || '', h: v.h || '', r: v.r || '', at: Date.now() }); if (v.h) hoiNhac(); return id;
}
export const moTa = v => [v.d ? dnear(v.d) : '', v.h || '', lapT(v.r), v.p ? V('Ưu tiên', 'Priority') : ''].filter(Boolean).join(' · ');

export const ck = t => `<button class="ck ${t.st === 2 ? 'on' : t.p ? 'hot' : ''}" data-a="tick" data-id="${esc(t.id)}" aria-pressed="${t.st === 2}" aria-label="${t.st === 2 ? V('Bỏ đánh dấu xong', 'Mark as not done') : V('Đánh dấu xong', 'Mark as done')}: ${esc(t.t)}">${g('check')}</button>`;
const tre = t => t.st !== 2 && t.d && (t.d < T() || (t.d === T() && t.h && t.h < hm()));
export const han = (t, homnay) => { const s = [t.d && !(homnay && t.d === T()) ? dnear(t.d) : '', t.h || ''].filter(Boolean).join(' '); return `${s ? `<span class="due ${tre(t) ? 'late' : ''}">${s}</span>` : ''}${t.r ? `<span class="due" title="${lapT(t.r)}">${g('repeat')}</span>` : ''}`; };
export const row = (t, homnay) => `<li class="tr ${t.st === 2 ? 'dn' : ''}" data-key="${esc(t.id)}">${ck(t)}<button class="n" data-a="task" data-id="${esc(t.id)}">${esc(t.t)}</button>${han(t, homnay)}</li>`;
export const oThem = (ph, id) => `<form class="add" data-f="task"><input id="${id}" name="t" aria-label="${V('Thêm việc', 'Add a task')}" placeholder="${ph}" maxlength="200" autocomplete="off" enterkeyhint="done"><button aria-label="${V('Thêm', 'Add')}">${g('plus')}</button><output class="hieu" data-ext="1"></output></form>`;

/* ---- gõ nhanh: hiện ngay cách app hiểu câu vừa gõ ---- */
document.addEventListener('input', e => { const f = e.target.closest?.('[data-f=task]'); if (!f) return; const o = $('.hieu', f), v = e.target.value.trim() ? doc(e.target.value) : {}, m = moTa(v); o.textContent = m; f.classList.toggle('co', !!m); });
document.addEventListener('submit', e => {
  const f = e.target.closest?.('[data-f=task]'); if (!f) return; e.preventDefault(); const i = $('input', f), v = i.value.trim(); if (!v) return;
  i.value = ''; $('.hieu', f).textContent = ''; f.classList.remove('co'); add(v, f.dataset.d ? { d: f.dataset.d } : {}); i.focus();
});

/* ---- trang Việc ---- */
let kieu = store.get('ban-viec', 'bang');
export function view(el) {
  const L = tasks(), mo = L.filter(t => t.st !== 2), nq = mo.filter(t => tre(t)).length;
  morph(el, `<div class="hd"><div><h1>${V('Việc', 'Tasks')}</h1><p>${mo.length ? V(`${mo.length} việc đang mở`, `${mo.length} open`) + (nq ? V(`, ${nq} quá hạn`, `, ${nq} overdue`) : '') : V('Không còn việc nào đang mở', 'Nothing open')}</p></div>
<div class="seg" role="group" aria-label="${V('Kiểu xem', 'View')}"><button data-a="vk" data-v="bang" aria-pressed="${kieu === 'bang'}">${g('kan')}${V('Bảng', 'Board')}</button><button data-a="vk" data-v="ngay" aria-pressed="${kieu === 'ngay'}">${g('list')}${V('Theo ngày', 'By day')}</button></div>
<div class="hd-add">${oThem(V('Thêm việc, ví dụ: họp team 9h mai', 'Add a task, e.g. team call 9am tomorrow'), 'qt2')}</div></div>${kieu === 'bang' ? bang(L) : ngay(L)}`);
}
const the = (t, s) => `<div class="kt ${s === 2 ? 'dn' : ''} ${t.p && s !== 2 ? 'pr' : ''}" data-key="${esc(t.id)}" data-id="${esc(t.id)}">${ck(t)}<button class="n" data-a="task" data-id="${esc(t.id)}"><span class="tn">${esc(t.t)}</span>${t.x ? `<small>${esc(t.x.split('\n')[0].slice(0, 90))}</small>` : ''}<span class="kd">${han(t)}</span></button><button class="mv" data-a="kmenu" data-id="${esc(t.id)}" aria-label="${V('Chuyển cột', 'Move')}: ${esc(t.t)}">${g('dots')}</button></div>`;
function bang(L) {
  return `<div class="kb">${COT.map(([a, b, c], s) => {
    let X = L.filter(t => (t.st || 0) === s); const n = X.length; X = s === 2 ? X.sort((a, b) => (b.dn || '').localeCompare(a.dn || '') || (b.at || 0) - (a.at || 0)).slice(0, 40) : X.sort((a, b) => (a.o ?? 1e9) - (b.o ?? 1e9) || ss(a, b));
    return `<section class="kc" style="--k:${c}" data-key="k${s}" data-s="${s}" aria-label="${V(a, b)}"><h2><i></i>${V(a, b)}<small>${n}</small></h2><div class="kl">${X.map(t => the(t, s)).join('')}${n ? '' : `<p class="em">${[V('Chưa có việc nào. Gõ ở ô phía trên để thêm.', 'No tasks yet. Type above to add one.'), V('Kéo việc vào đây khi bắt đầu làm.', 'Drag a task here when you start it.'), V('Việc xong sẽ nằm ở đây.', 'Finished tasks land here.')][s]}</p>`}</div></section>`;
  }).join('')}</div>`;
}
function ngay(L) {
  const t = T(), N = [['qh', V('Quá hạn', 'Overdue'), x => x.st !== 2 && x.d && x.d < t], ['hn', V('Hôm nay', 'Today'), x => x.st !== 2 && x.d === t], ['mai', V('Ngày mai', 'Tomorrow'), x => x.st !== 2 && x.d === dplus(t, 1)], ['tuan', V('7 ngày tới', 'Next 7 days'), x => x.st !== 2 && x.d > dplus(t, 1) && x.d <= dplus(t, 7)], ['sau', V('Sau đó', 'Later'), x => x.st !== 2 && x.d > dplus(t, 7)], ['kn', V('Chưa có ngày', 'No date'), x => x.st !== 2 && !x.d], ['x', V('Mới xong', 'Recently done'), x => x.st === 2 && dday(x.dn || t, t) < 7]];
  const h = N.map(([k, n, f]) => { const X = L.filter(f).sort((a, b) => (k === 'x' ? (b.dn || '').localeCompare(a.dn || '') : (a.d || '').localeCompare(b.d || '') || ss(a, b))); return X.length ? `<section class="nd" data-key="${k}"><h2>${n}<small>${X.length}</small></h2><ul class="tk">${X.map(x => row(x, k === 'hn')).join('')}</ul></section>` : ''; }).join('');
  return `<div class="nds">${h || `<p class="em to">${V('Chưa có việc nào.', 'No tasks yet.')}</p>`}</div>`;
}
const veLai = () => { const e = $('#v-viec'); flip(e, '.kt,.tr', () => view(e)); };

Object.assign(A.act, {
  vk: d => { kieu = d.v; store.set('ban-viec', kieu); view($('#v-viec')); $('#v-viec .kb,#v-viec .nds') && anim($('#v-viec .kb,#v-viec .nds'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }]); },
  tick: (d, b) => {
    const t = get(d.id); if (!t) return; const xong = t.st !== 2; if (xong && !calm()) { b.classList.add('on', 'moi'); navigator.vibrate?.(8); }
    const lam = () => { const R = b.closest('ul,.kb,.nds'); A.giu = true; stat(d.id, xong ? 2 : 0); A.giu = false; R && document.contains(R) ? flip(R, '.tr,.kt', () => A.draw()) : A.draw(); if (xong) toast(t.r ? V('Xong. Lần tới: ', 'Done. Next: ') + dnear(ke(t.d, t.r)) : V('Xong: ', 'Done: ') + t.t.slice(0, 40), () => stat(d.id, 0)); }; xong && !calm() ? setTimeout(lam, 280) : lam();
  },
  kmenu: (d, b) => { const t = get(d.id); if (!t) return; menu(b, [...COT.map((c, i) => [['list', 'play', 'check'][i], V(c[0], c[1]), () => stat(d.id, i), (t.st || 0) === i ? 'on' : '']), null, ['cal', V('Dời sang ngày mai', 'Move to tomorrow'), () => put(d.id, { d: ds(day(1)) })], ['flag', t.p ? V('Bỏ ưu tiên', 'Remove priority') : V('Đánh dấu ưu tiên', 'Mark as priority'), () => put(d.id, { p: t.p ? 0 : 1 })], null, ['trash', V('Xoá', 'Delete'), () => toast(V('Đã xoá việc', 'Task deleted'), del(d.id)), 'd']]); },
  task: d => sua(d.id, d),
});
export function sua(id, x = {}) {
  const t = id ? get(id) : { t: x.t || '', d: x.d || T(), h: '', st: 0 }; if (!t) return;
  form(id ? V('Sửa việc', 'Edit task') : V('Thêm việc', 'New task'), [['t', V('Việc', 'Task'), t.t, '', 'required maxlength="200"'], ['d', V('Ngày', 'Date'), t.d, 'date', '', 'nua'], ['h', V('Giờ nhắc', 'Reminder time'), t.h || '', 'time', '', 'nua'], ['r', V('Lặp lại', 'Repeat'), t.r || '', 's', LAP.map(l => [l[0], V(l[1], l[2])]), 'nua'], ['p', V('Mức độ', 'Priority'), t.p || 0, 's', [[0, V('Bình thường', 'Normal')], [1, V('Ưu tiên', 'High')]], 'nua'], ['st', V('Trạng thái', 'Status'), t.st || 0, 'seg', COT.map((c, i) => [i, V(c[0], c[1])])], ['x', V('Ghi chú', 'Notes'), t.x || '', 'ta', 'maxlength="2000"']], o => {
    const v = { t: o.t.trim(), d: o.d || (o.h || o.r ? T() : ''), h: o.h || '', r: o.r || '', p: +o.p, x: (o.x || '').trim() }; if (!v.t) return; if (v.h) hoiNhac();
    if (id) { put(id, v); if (+o.st !== (t.st || 0)) stat(id, +o.st); } else { const n = uid('tk'); put(n, { k: 'tk', at: Date.now(), st: 0, ...v }); if (+o.st) stat(n, +o.st); }
  }, id && (() => toast(V('Đã xoá việc', 'Task deleted'), del(id))));
}

/* ---- kéo thẻ việc: chuột kéo ngay, tay giữ một chút rồi kéo ---- */
let K = null;
document.addEventListener('pointerdown', e => {
  const c = e.target.closest?.('.kb .kt'); if (!c || e.button || e.target.closest('.ck,.mv') || isOpen()) return; const x = e.clientX, y = e.clientY, cam = e.pointerType !== 'mouse'; let ho = 0;
  const bo = () => { clearTimeout(ho); removeEventListener('pointermove', cho); removeEventListener('pointerup', bo); removeEventListener('pointercancel', bo); };
  const cho = m => { const d = Math.hypot(m.clientX - x, m.clientY - y); if (cam) { if (d > 9) bo(); } else if (d > 5) { bo(); nhac(c, e, m.clientX, m.clientY); } };
  if (cam) ho = setTimeout(() => { bo(); navigator.vibrate?.(10); nhac(c, e, x, y); }, 240);
  addEventListener('pointermove', cho); addEventListener('pointerup', bo); addEventListener('pointercancel', bo);
});
addEventListener('touchmove', e => { if (K) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', e => { if (K || (e.target.closest?.('.kb .kt') && matchMedia('(pointer:coarse)').matches)) e.preventDefault(); });
function nhac(c, e0, x, y) {
  const r = c.getBoundingClientRect(), g0 = c.cloneNode(true); g0.className += ' bay'; g0.style.cssText = `left:0;top:0;width:${r.width}px;height:${r.height}px`; document.body.append(g0); c.classList.add('cho'); getSelection()?.removeAllRanges();
  K = { c, ghost: g0, ox: e0.clientX - r.left, oy: e0.clientY - r.top, x, y, sx: new Spring(r.left, 900, 52), sy: new Spring(r.top, 900, 52), rot: new Spring(0, 220, 18), id: c.dataset.id };
  document.documentElement.classList.add('dang-keo');
  K.step = dt => {
    if (!K) return false; const k = K; if (k.y < 90) scrollBy(0, -9); else if (k.y > innerHeight - 90) scrollBy(0, 9);
    k.sx.to = k.x - k.ox; k.sy.to = k.y - k.oy; k.rot.to = clamp(k.sx.v * .006, -7, 7); k.sx.step(dt); k.sy.step(dt); k.rot.step(dt); g0.style.transform = `translate(${k.sx.x}px,${k.sy.x}px) rotate(${k.rot.x}deg) scale(1.03)`; return true;
  }; run(K);
  const mv = e => { K.x = e.clientX; K.y = e.clientY; cho(); }, cho = () => {
    const C = $$('.kc').find(q => { const b = q.getBoundingClientRect(); return innerWidth > 820 ? K.x >= b.left - 8 && K.x <= b.right + 8 : K.y >= b.top && K.y <= b.bottom; }); if (!C) return; $$('.kc').forEach(q => q.classList.toggle('ov', q === C));
    const l = $('.kl', C), S = $$('.kt', l).filter(t => t !== c), t = S.find(t => { const b = t.getBoundingClientRect(); return K.y - K.oy + r.height / 2 < b.top + b.height / 2; }) || null; if ((t ? t.previousElementSibling !== c : l.lastElementChild !== c) || c.parentNode !== l) flip($('.kb'), '.kt:not(.cho)', () => l.insertBefore(c, t));
  };
  const up = () => {
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', esc_, true); const k = K; K = null; document.documentElement.classList.remove('dang-keo'); $$('.kc').forEach(q => q.classList.remove('ov'));
    const s = +c.closest('.kc').dataset.s, ids = $$('.kt', c.closest('.kl')).map(t => t.dataset.id), b = c.getBoundingClientRect(), stop = v => { v.stopPropagation(); v.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60);
    const het = () => { g0.remove(); c.classList.remove('cho'); }; const a = anim(g0, [{ transform: g0.style.transform }, { transform: `translate(${b.left}px,${b.top}px)` }], { sp: SP.nhanh, fill: 'forwards' }); a ? (a.onfinish = het) : het();
    morph.forget($('#v-viec')); A.giu = true; if (!k.huy) { if (s !== 2) ids.forEach((id, i) => { if (get(id) && get(id).o !== i) put(id, { o: i }); }); stat(k.id, s); } A.giu = false; A.draw();
  };
  const esc_ = v => { if (v.key === 'Escape') { v.stopPropagation(); K.huy = 1; up(); } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('keydown', esc_, true);
}

/* ---- nhắc giờ khi app đang mở ---- */
export async function bao(t, b, tag) {
  try { if (Notification?.permission !== 'granted') return false; const r = await navigator.serviceWorker?.getRegistration(); const o = { body: b, icon: 'img/icon-192.png', badge: 'img/icon-192.png', tag }; r ? await r.showNotification(t, o) : new Notification(t, o); return true; } catch { return false; }
}
export const quyenBao = () => ('Notification' in window ? Notification.permission : 'khong');
export async function xinBao() { try { const p = await Notification.requestPermission(); toast(p === 'granted' ? V('Đã bật thông báo', 'Notifications are on') : V('Trình duyệt chưa cho phép thông báo', 'Notifications are blocked by the browser')); return p; } catch { return 'khong'; } }
let daHoi = false;
function hoiNhac() { if (daHoi || quyenBao() !== 'default') return; daHoi = true; setTimeout(() => toast(V('Bật thông báo để được nhắc đúng giờ?', 'Turn on notifications to be reminded?'), xinBao, V('Bật', 'Turn on')), 500); }
export function nhacGio() {
  const n = hm(), t = T(), S = store.get('ban-nhac', {}), M = {}; let moi = false;
  for (const x of all('tk')) { if (x.st === 2 || x.d !== t || !x.h || x.h > n) continue; const k = x.id + x.d + x.h; M[k] = 1; if (S[k]) continue; moi = true; const [h, m] = x.h.split(':').map(Number), qua = new Date().getHours() * 60 + new Date().getMinutes() - h * 60 - m; if (qua <= 20) { bao(x.t, V('Đến giờ rồi: ', 'It is time: ') + x.h, k); toast(x.h + ' · ' + x.t, () => stat(x.id, 2), V('Xong', 'Done')); } }
  if (moi || Object.keys(S).length !== Object.keys(M).length) store.set('ban-nhac', M);
  try { const c = nay().filter(x => x.st !== 2 && x.d && x.d <= t).length; if (MAY.app && navigator.setAppBadge) c ? navigator.setAppBadge(c) : navigator.clearAppBadge(); } catch { }
}
