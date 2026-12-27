/* Hộp thoại, biểu mẫu, bảng chọn. */
import { $, $$, esc, V, COL, kol, MAY } from './util.js';
import { g } from './icons.js';
import { anim, SP, calm } from './motion.js';

const D = $('#dlg'); let dong = null;
const phone = () => innerWidth < 700;
export const isOpen = () => !!document.querySelector('dialog[open]');
/** Mở hộp thoại. o: {t tiêu đề, html, cls, on(e,btn) xử lý nút, close()} */
export function sheet(o) {
  if (D.open) { D.close(); }
  D.className = 'dlg ' + (o.cls || ''); D.innerHTML = `<div class="dh"><h2>${esc(o.t || '')}</h2><button type="button" class="ib sm" data-x="dong" aria-label="${V('Đóng', 'Close')}">${g('x')}</button></div><div class="db">${o.html}</div>`; D.setAttribute('aria-label', o.t || '');
  dong = o.close || null;
  D.onclick = e => { if (e.target === D) return shut(); const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'dong') return shut(); o.on?.(b.dataset.x, b, e); };
  D.showModal(); anim(D, phone() ? [{ transform: 'translateY(60%)', opacity: .4 }, { transform: 'none', opacity: 1 }] : [{ transform: 'translateY(18px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { sp: SP.em });
  const f = $('[autofocus]', D); if (f && !(MAY.ios && !o.force)) f.focus(); return D;
}
export function shut() {
  if (!D.open || D.dataset.di) return; const xong = () => { delete D.dataset.di; D.close(); };
  if (calm() || !D.animate) return xong(); D.dataset.di = 1;
  const a = D.animate(phone() ? [{ transform: 'none', opacity: 1 }, { transform: 'translateY(50%)', opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(8px) scale(.98)', opacity: 0 }], { duration: 150, easing: 'ease-in', fill: 'forwards' });
  a.onfinish = () => { xong(); a.cancel(); }; setTimeout(() => { if (D.dataset.di) xong(); }, 400);
}
D.addEventListener('cancel', e => { e.preventDefault(); shut(); });
D.addEventListener('close', () => { const f = dong; dong = null; D.onclick = null; f?.(); });

/** Biểu mẫu. F: [[khoá, nhãn, giá trị, kiểu, thêm]] · kiểu: '' chữ, date, time, url, s chọn, c màu, ta nhiều dòng, seg nút chọn, i biểu tượng, o công tắc */
export function form(t, F, save, rm, x = {}) {
  const o = ([k, n, v, ty = '', op]) => {
    if (ty === 'c') return `<fieldset class="fl"><legend>${n}</legend><div class="ks">${COL.map((c, i) => `<input type="radio" name="${k}" value="${c}" style="--k:${c}" aria-label="${V('Màu', 'Colour')} ${i + 1}" ${c === kol(v) ? 'checked' : ''}>`).join('')}</div></fieldset>`;
    if (ty === 'i') return `<fieldset class="fl"><legend>${n}</legend><div class="is">${op.map(([i, a, b]) => `<label title="${V(a, b)}"><input type="radio" name="${k}" value="${i}" ${i === v ? 'checked' : ''} aria-label="${V(a, b)}">${g(i)}</label>`).join('')}</div></fieldset>`;
    if (ty === 'seg') return `<fieldset class="fl"><legend>${n}</legend><div class="seg">${op.map(([a, b]) => `<label><input type="radio" name="${k}" value="${esc(a)}" ${String(a) === String(v) ? 'checked' : ''}><span>${esc(b)}</span></label>`).join('')}</div></fieldset>`;
    if (ty === 's') return `<label class="fl">${n}<select name="${k}">${op.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(v) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;
    if (ty === 'ta') return `<label class="fl">${n}<textarea name="${k}" rows="3" ${op || ''}>${esc(v)}</textarea></label>`;
    return `<label class="fl">${n}<input name="${k}" type="${ty || 'text'}" value="${esc(v)}" ${op || ''} autocomplete="off"></label>`;
  };
  let h = '', i = 0; while (i < F.length) { const a = F[i], b = F[i + 1]; if (a[5] === 'nua' && b?.[5] === 'nua') { h += `<div class="f2">${o(a)}${o(b)}</div>`; i += 2; } else { h += o(a); i++; } }
  const d = sheet({ t, cls: x.cls, html: `<form>${h}<div class="fx">${rm ? `<button type="button" class="btn d" data-x="rm">${g('trash')}${V('Xoá', 'Delete')}</button>` : ''}<button type="button" class="btn" data-x="dong">${V('Huỷ', 'Cancel')}</button><button class="btn p">${x.ok || V('Lưu', 'Save')}</button></div></form>`, on(k) { if (k === 'rm') { shut(); rm(); } } });
  const f = $('form', d); f.onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(f)); if (x.check && !x.check(v, f)) return; shut(); save(v); };
  const q = $('input:not([type=radio]),textarea', f); if (q && !MAY.ios) { q.focus(); q.select?.(); } return f;
}

/** Trình đơn nhỏ cạnh một nút. L: [[icon, chữ, hàm, cờ]] */
let mn = null;
export function menu(btn, L) {
  dongMenu(); const m = document.createElement('div'), r = btn.getBoundingClientRect(); m.className = 'mn'; m.setAttribute('role', 'menu');
  m.innerHTML = L.map((x, i) => (x ? `<button role="menuitem" data-i="${i}" class="${x[3] === 'd' ? 'd' : ''}" ${x[3] === 'on' ? 'aria-current="true"' : ''}>${x[0] ? g(x[0]) : ''}<span>${esc(x[1])}</span>${x[3] === 'on' ? g('check', 'r') : ''}</button>` : '<hr>')).join('');
  (btn.closest('dialog') || document.body).append(m); const w = m.offsetWidth, h = m.offsetHeight, x = Math.max(10, Math.min(innerWidth - w - 10, r.right - w)), duoi = r.bottom + 6 + h < innerHeight - 10, y = duoi ? r.bottom + 6 : Math.max(10, r.top - h - 6);
  m.style.cssText = `left:${x}px;top:${y}px;transform-origin:${r.left + r.width / 2 - x}px ${duoi ? 0 : h}px`; anim(m, [{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], { sp: SP.nhanh });
  m.onclick = e => { const b = e.target.closest('button'); if (b) { dongMenu(); L[b.dataset.i][2]?.(); } }; mn = { m, btn, sy: scrollY }; $('button', m)?.focus({ preventScroll: true });
  m.onkeydown = e => { const B = $$('button', m), i = B.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); B[(i + (e.key === 'ArrowDown' ? 1 : B.length - 1)) % B.length].focus(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dongMenu(); btn.focus(); } };
}
export const dongMenu = () => { mn?.m.remove(); mn = null; };
addEventListener('pointerdown', e => { if (mn && !mn.m.contains(e.target)) { const b = mn.btn; dongMenu(); if (b.contains(e.target)) { const stop = v => { v.stopPropagation(); v.preventDefault(); removeEventListener('click', stop, true); }; addEventListener('click', stop, true); setTimeout(() => removeEventListener('click', stop, true), 400); } } }, true);
addEventListener('keydown', e => { if (e.key === 'Escape' && mn) { e.preventDefault(); e.stopPropagation(); const b = mn.btn; dongMenu(); b?.focus?.({ preventScroll: true }); } }, true);
addEventListener('scroll', () => { if (mn && Math.abs(scrollY - (mn.sy ??= scrollY)) > 24) dongMenu(); }, { passive: true }); addEventListener('resize', () => mn && dongMenu());

/** Khung nhỏ hiện chi tiết cạnh một phần tử. */
export function pop(btn, html) {
  dongMenu(); const m = document.createElement('div'), r = btn.getBoundingClientRect(); m.className = 'mn pop'; m.setAttribute('role', 'dialog'); m.innerHTML = html; document.body.append(m);
  const w = m.offsetWidth, h = m.offsetHeight, x = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)), tren = r.top - h - 8 > 10, y = tren ? r.top - h - 8 : Math.min(innerHeight - h - 10, r.bottom + 8); m.style.cssText = `left:${x}px;top:${y}px;transform-origin:${r.left + r.width / 2 - x}px ${tren ? h : 0}px`;
  anim(m, [{ transform: 'scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { sp: SP.nhanh }); mn = { m, btn, sy: scrollY }; m.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); dongMenu(); btn.focus(); } };
}
/** Dòng mách nước của biểu đồ, đi theo con trỏ. */
let tipE = null;
export function tip(x, y, html) { if (!tipE) { tipE = document.createElement('div'); tipE.className = 'tip'; document.body.append(tipE); } if (tipE.h !== html) { tipE.innerHTML = html; tipE.h = html; } tipE.hidden = false; const w = tipE.offsetWidth, h = tipE.offsetHeight, X = x + 16 + w > innerWidth - 8 ? x - w - 16 : x + 16; tipE.style.transform = `translate(${Math.max(8, X)}px,${Math.max(8, Math.min(innerHeight - h - 8, y - h / 2))}px)`; }
export const untip = () => { if (tipE) tipE.hidden = true; };
addEventListener('scroll', untip, { passive: true });
