/* Tiện ích dùng chung: ngôn ngữ, ngày giờ, số, và cách cập nhật giao diện mà không dựng lại thẻ. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const uid = k => k + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const okUrl = u => (/^https?:\/\/[^\s]+$/i.test(u || '') ? u : '');
export const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
export const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { } },
};

/* ---- máy và ngôn ngữ ---- */
const ua = navigator.userAgent, pf = navigator.userAgentData?.platform || navigator.platform || '';
const touchMac = /Mac/i.test(pf) && navigator.maxTouchPoints > 1;
export const MAY = {
  ios: /iPhone|iPod/.test(ua), ipad: /iPad/.test(ua) || touchMac, mac: /Mac/i.test(pf) && !touchMac, win: /Win/i.test(pf), android: /Android/i.test(ua),
  safari: /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(ua),
  get app() { return !!navigator.standalone || matchMedia('(display-mode: standalone),(display-mode: window-controls-overlay)').matches; },
};
MAY.apple = MAY.ios || MAY.ipad || MAY.mac;
export let lang = document.documentElement.lang === 'en' ? 'en' : 'vi';
export const setLang = l => { lang = l === 'en' ? 'en' : 'vi'; document.documentElement.lang = lang; };
export const V = (vi, en) => (lang === 'en' ? en : vi);
/** Số nhiều tiếng Anh: sn(2, 'post') → 2 posts. */
export const sn = (n, w) => `${typeof n === 'number' ? n.toLocaleString('en-GB') : n} ${w}${+n === 1 ? '' : 's'}`;
export const LC = () => (lang === 'en' ? 'en-GB' : 'vi-VN');

/* ---- ngày giờ ---- */
export const p2 = n => String(n).padStart(2, '0');
export const ds = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
export const T = () => ds(new Date());
export const day = (n = 0, from) => { const d = from ? new Date(from + 'T12:00:00') : new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
export const dplus = (s, n) => ds(day(n, s));
export const dday = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
export const hm = (d = new Date()) => p2(d.getHours()) + ':' + p2(d.getMinutes());
export const dow = d => (lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'])[d];
const DV = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
export const dlong = (d = new Date()) => (lang === 'en' ? d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : `${DV[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}`);
export const dshort = s => (s ? s.slice(8) + '/' + s.slice(5, 7) : '');
export const mname = (d) => (lang === 'en' ? d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`);
export function dnear(s, dot = '') {
  if (!s) return ''; const n = dday(T(), s);
  if (n === 0) return V('Hôm nay', 'Today'); if (n === 1) return V('Ngày mai', 'Tomorrow'); if (n === -1) return V('Hôm qua', 'Yesterday');
  if (n > 1 && n < 7) return lang === 'en' ? day(0, s).toLocaleDateString('en-GB', { weekday: 'long' }) : DV[day(0, s).getDay()];
  return dshort(s) + dot;
}
export function ago(t) {
  if (!t) return ''; const m = Math.round((Date.now() - t) / 6e4);
  if (m < 1) return V('Vừa xong', 'Just now'); if (m < 60) return m + V(' phút trước', ' min ago');
  if (m < 1440) return Math.floor(m / 60) + V(' giờ trước', ' h ago');
  if (m < 2880) return V('Hôm qua', 'Yesterday');
  const d = new Date(t); return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + (m > 4e5 ? '/' + d.getFullYear() : '');
}

/* ---- số ---- */
export const num = n => Math.round(n || 0).toLocaleString(LC());
const nf = (n, k) => n.toLocaleString(LC(), { maximumFractionDigits: k, minimumFractionDigits: 0 });
/** Tiền gọn: 5.892.945 → 5,9 tr. */
export function tien(n, k) {
  const a = Math.abs(n || 0);
  if (a >= 1e9) return nf(n / 1e9, k ?? 2) + V(' tỷ', 'B');
  if (a >= 1e6) return nf(n / 1e6, k ?? (a >= 1e8 ? 0 : 1)) + V(' tr', 'M');
  if (a >= 1e3) return nf(n / 1e3, 0) + V('k', 'K');
  return nf(n || 0, 0) + 'đ';
}
export const pct = (a, b) => (b ? (a - b) / b * 100 : a ? 100 : 0);
export const pctS = p => (p > 0 ? '+' : p < 0 ? '−' : '') + Math.abs(Math.round(p)) + '%';

/* ---- màu cho mục của người dùng ---- */
export const COL = ['#2f5bff', '#12a87e', '#ff6247', '#8059f5', '#1b98ee', '#e4467f', '#df9500', '#4c5673'];
const CU = { '#2447f0': 0, '#17a884': 1, '#ff6a4d': 2, '#8a5cf6': 3, '#1f9bf0': 4, '#e0457b': 5, '#e39a00': 6, '#4a5270': 7 };   // bảng màu bản đầu
export const kol = c => (COL.includes(c) ? c : COL[CU[c] ?? 0]);

/* ---- cập nhật giao diện: so khác biệt rồi chỉ sửa chỗ đổi, để chuyển động và con trỏ không bị ngắt ---- */
const key = n => (n.nodeType === 1 ? n.getAttribute('data-key') : null);
function sync(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) { if (a.parentNode?.hasAttribute?.('data-roll') && morph.roll) morph.roll(a.parentNode, b.nodeValue); else a.nodeValue = b.nodeValue; } return; }
  if (a.hasAttribute('data-keep') && b.hasAttribute('data-keep')) return;
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && name !== 'data-on' && !(name === 'style' && a.hasAttribute('data-st'))) a.removeAttribute(name);
  if (a.tagName === 'INPUT' && a !== document.activeElement && !/checkbox|radio|range/.test(a.type) && b.hasAttribute('value') && a.value !== b.getAttribute('value')) a.value = b.getAttribute('value');
  if (a.hasAttribute('data-roll')) { const t = b.textContent; if ((a.dataset.rv ?? a.textContent) !== t) morph.roll ? morph.roll(a, t) : (a.textContent = t); return; }
  kids(a, b);
}
function kids(a, b) {
  const K = new Map(); for (const n of a.childNodes) { const k = key(n); if (k) K.set(k, n); }
  let cur = a.firstChild;
  for (const nb of [...b.childNodes]) {
    const k = key(nb); let na = null;
    if (k) na = K.get(k) || null;
    else { let c = cur; while (c && key(c)) c = c.nextSibling; if (c && c.nodeType === nb.nodeType && c.nodeName === nb.nodeName) na = c; }
    if (!na) { a.insertBefore(nb, cur); continue; }
    if (na === cur) cur = cur.nextSibling; else a.insertBefore(na, cur);
    if (k) K.delete(k);
    if (na.nodeName !== nb.nodeName) { na.replaceWith(nb); continue; }
    sync(na, nb);
  }
  while (cur) { const n = cur.nextSibling; if (!(cur.nodeType === 1 && cur.hasAttribute('data-ext'))) cur.remove(); cur = n; }
}
const seen = new WeakMap();
export function morph(el, html) {
  if (seen.get(el) === html) return false; seen.set(el, html);
  const t = document.createElement('template'); t.innerHTML = html; kids(el, t.content); return true;
}
morph.forget = el => seen.delete(el);

/* ---- thẻ báo ngắn ---- */
let tt = 0;
export function toast(text, undo, label) {
  const e = $('#toast'); e.replaceChildren(); const s = document.createElement('span'); s.textContent = text; e.append(s);
  if (undo) { const b = document.createElement('button'); b.textContent = label || V('Hoàn tác', 'Undo'); b.onclick = () => { undo(); toast.hide(); }; e.append(b); }
  e.hidden = false; e.classList.remove('off'); e.getAnimations?.().forEach(a => a.cancel());
  clearTimeout(tt); tt = setTimeout(toast.hide, undo ? 8000 : 4200);
}
toast.hide = () => { const e = $('#toast'); clearTimeout(tt); e.classList.add('off'); setTimeout(() => { if (e.classList.contains('off')) e.hidden = true; }, 240); };

/** Nơi các phần của app gọi nhau: mỗi tệp gắn hàm của mình vào đây. */
export const A = { act: {}, draw() { }, view: 'ban' };
