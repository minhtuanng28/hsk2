/* Chuyển động. Hai cách:
   - Vào màn, đổi trang: chạy bằng Web Animations trên GPU, máy đang bận vẫn mượt.
   - Kéo thả, xếp lại: lò xo tính theo từng khung hình, ngắt giữa chừng và đổi hướng được. */
import { $, morph, clamp, store } from './util.js';

const RM = matchMedia('(prefers-reduced-motion:reduce)');
export const motion = { mode: store.get('ban-cd', '') };              // '' theo máy · 'day' đầy đủ · 'nhe' nhẹ
export const mayTat = () => RM.matches;                               // Windows, macOS hay iOS đang tắt hiệu ứng
export const still = () => RM.matches && !motion.mode;                // máy tắt mà người dùng chưa chọn riêng cho app
export const calm = () => still() || motion.mode === 'nhe';
const dat = () => { const r = document.documentElement; r.toggleAttribute('data-nhe', calm()); r.toggleAttribute('data-yen', still()); };
export const setMotion = m => { motion.mode = m; store.set('ban-cd', m); dat(); };
RM.addEventListener?.('change', dat); dat();

/* ---- đường cong lò xo cho CSS và Web Animations ---- */
const hasLinear = (() => { try { return CSS.supports('transition-timing-function', 'linear(0,1)'); } catch { return false; } })();
function curve(k, c) {                                                 // khối lượng 1, độ cứng k, cản c
  const w = Math.sqrt(k), z = c / (2 * w), P = [], N = 44; let ms = 0;
  const f = t => { if (z < 1) { const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); } return 1 - Math.exp(-w * t) * (1 + w * t); };
  for (let t = .1; t < 3; t += .01) if (Math.abs(1 - f(t)) > .004) ms = t;
  for (let i = 0; i <= N; i++) P.push(i === N ? 1 : +f(ms * i / N).toFixed(4));
  return { ease: hasLinear ? `linear(${P.join(',')})` : z < .8 ? 'cubic-bezier(.3,1.35,.5,1)' : 'cubic-bezier(.22,.9,.3,1)', ms: ms * 1000 };
}
export const SP = { nhanh: curve(420, 36), em: curve(210, 25), nay: curve(230, 19) };   // nhanh · êm · nảy nhẹ
document.documentElement.style.setProperty('--sp', SP.em.ease);
document.documentElement.style.setProperty('--sp-nay', SP.nay.ease);

export function anim(el, frames, o = {}) {
  if (!el?.animate) return null;
  if (still()) { frames = Array.isArray(frames) ? [{ opacity: 0 }, { opacity: 1 }] : frames; o = { ...o, duration: 1, delay: 0 }; }
  const s = o.sp || SP.em; const { sp, ...r } = o;
  try { return el.animate(frames, { duration: s.ms, easing: s.ease, fill: 'backwards', ...r }); } catch { return el.animate(frames, { duration: 300, fill: 'backwards', ...r, easing: 'ease-out' }); }
}

/* ---- lò xo theo khung hình ---- */
const live = new Set(); let raf = 0, last = 0;
export class Spring {
  constructor(v = 0, k = 300, c = 30) { this.x = v; this.v = 0; this.to = v; this.k = k; this.c = c; }
  step(dt) {
    let n = Math.max(1, Math.ceil(dt / .004)); const h = dt / n;
    while (n--) { this.v += (-this.k * (this.x - this.to) - this.c * this.v) * h; this.x += this.v * h; }
    if (Math.abs(this.v) < .6 && Math.abs(this.x - this.to) < .06) { this.x = this.to; this.v = 0; return false; }
    return true;
  }
  jump(v) { this.x = this.to = v; this.v = 0; }
}
/** o.step(dt) trả về true khi còn chuyển động. */
export function run(o) { live.add(o); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
export const halt = o => live.delete(o);
function tick(now) {
  const dt = Math.min(.034, Math.max(.001, (now - last) / 1000)); last = now;
  for (const o of live) if (!o.step(dt)) live.delete(o);
  raf = live.size ? requestAnimationFrame(tick) : 0;
}

/* ---- số lăn: chỉ những chữ số đổi mới lăn ---- */
export function roll(el, txt) {
  const old = el.dataset.rv ?? el.textContent; el.dataset.rv = txt;
  if (old === txt) return;
  if (calm() || document.hidden || !el.animate || txt.length > 24 || !el.offsetParent) { el.textContent = txt; return; }
  const a = [...old], b = [...txt], pad = b.length - a.length, L = [];
  el.replaceChildren(...b.map((ch, i) => {
    const o = a[i - pad]; if (o === ch || !/\d/.test(ch)) { const t = document.createElement('span'); t.textContent = ch; return t; }
    const w = document.createElement('span'), n = document.createElement('span'); w.className = 'rl'; n.textContent = ch; w.append(n);
    if (o !== undefined) { const p = document.createElement('i'); p.textContent = o; p.setAttribute('aria-hidden', 'true'); w.append(p); L.push([p, -1, i]); } L.push([n, 1, i]); return w;
  }));
  const up = parseFloat(txt.replace(/\D/g, '')) >= parseFloat(old.replace(/\D/g, '') || 0) ? 1 : -1; let end = null;
  for (const [e, d, i] of L) { const from = d > 0 ? `translateY(${up * 90}%)` : 'none', to = d > 0 ? 'none' : `translateY(${-up * 90}%)`; end = e.animate([{ transform: from, opacity: d > 0 ? 0 : 1 }, { transform: to, opacity: d > 0 ? 1 : 0 }], { duration: SP.em.ms, easing: SP.em.ease, delay: i * 22, fill: 'both' }); }
  const done = () => { if (el.dataset.rv === txt) el.textContent = txt; }; if (end) end.onfinish = end.oncancel = done; else done();
}
morph.roll = roll;

/* ---- đổi sáng tối: vòng tròn loang ra từ nút bấm ---- */
export async function reveal(btn, change) {
  if (!document.startViewTransition || calm() || document.hidden) return change();
  const r = btn?.getBoundingClientRect?.(), x = r ? r.left + r.width / 2 : innerWidth - 40, y = r ? r.top + r.height / 2 : 40;
  const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement; root.classList.add('vt');
  const t = document.startViewTransition(change);
  try {
    await t.ready;
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 620, easing: 'cubic-bezier(.4,0,.15,1)', pseudoElement: '::view-transition-new(root)' });
    await t.finished;
  } catch { } finally { root.classList.remove('vt'); }
}

/* ---- viên chọn trượt: lớp chữ sáng nằm trên, cắt theo viên thuốc đang trượt ---- */
export function slide(nav, i, now) {
  const on = $('.pill-on', nav), a = nav.querySelectorAll(':scope > .pill-items > *')[i]; if (!on || !a) return;
  const N = nav.getBoundingClientRect(), r = a.getBoundingClientRect(); if (!N.width) return;
  const v = `inset(${r.top - N.top}px ${N.right - r.right}px ${N.bottom - r.bottom}px ${r.left - N.left}px round ${getComputedStyle(a).borderRadius || '999px'})`;
  const from = getComputedStyle(on).clipPath; on.getAnimations?.().forEach(x => x.cancel()); on.style.clipPath = v;
  if (!now && from && from !== 'none' && !still()) on.animate([{ clipPath: from }, { clipPath: v }], { duration: SP.em.ms * .8, easing: SP.em.ease });
}

/* ---- vào màn: thẻ gom thành vòng tròn, xoay lên rồi lần lượt bay về chỗ ---- */
/** L: [{el,x,y,w,h}] theo toạ độ của khung bàn; O: toạ độ khung bàn trên màn hình. */
export function intro(L, O, long) {
  const VW = innerWidth, VH = innerHeight, A = [];
  const tren = L.filter(c => c.y + O.top < VH + 40), back = c => `translate(${c.x}px,${c.y}px)`;
  if (!long || still() || L.length < 6) {
    tren.forEach(c => { const d = (c.x + c.y * 1.3) / (VW + VH) * 260; const a = anim(c.el, [{ opacity: 0, transform: back(c) + ' translateY(26px) scale(.97)' }, { opacity: 1, transform: back(c) }], { delay: d, sp: SP.em }); a && A.push(a); });
    return A;
  }
  // thẻ nào cũng thu về cùng một cỡ nhỏ (theo diện tích) để vòng tròn đều và thoáng
  const vis = [...L].sort((a, b) => Math.round(a.y / 90) - Math.round(b.y / 90) || a.x - b.x).slice(0, 26), hid = L.filter(c => !vis.includes(c)), n = vis.length, R = Math.min(VW * (VW < 700 ? .39 : .34), VH * .36, 400), cx = VW / 2 - O.left, cy = VH / 2 - O.top + 14, co = clamp(R * 2 * Math.PI / n * 1.06, 62, 132);
  const ring = 940, gap = Math.min(46, 820 / n), fly = SP.nay.ms + 120, spin = 2.5;
  const at = (i, t) => {                                               // vị trí trên vòng lúc t (ms)
    const g = 1 - Math.pow(1 - clamp(t / ring, 0, 1), 3), a = i / n * Math.PI * 2 - Math.PI * .75 - (1 - g) * spin + Math.max(0, t - ring) * .0005, r = R * (.34 + .66 * g);
    return [cx + (1 - g) * VW * .12 + Math.cos(a) * r * 1.06, cy + (1 - g) * VH * .16 + Math.sin(a) * r, .56 + .44 * g, Math.cos(a) * 13 + Math.sin(a) * 3, g];
  };
  vis.forEach((c, i) => {
    const go = ring + i * gap, end = go + fly, K = [], N = 10 + Math.round(i * gap / 80), s1 = co / Math.sqrt(c.w * c.h);
    for (let j = 0; j <= N; j++) { const t = go * j / N, [x, y, s, r, g] = at(i, t); K.push({ offset: t / end, transform: `translate(${(x - c.w / 2).toFixed(1)}px,${(y - c.h / 2).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(s * s1).toFixed(4)})`, opacity: clamp(g * 3.4, .01, 1), easing: j === N ? SP.nay.ease : 'linear' }); }
    K.push({ offset: 1, transform: `${back(c)} rotate(0deg) scale(1)`, opacity: 1 });
    c.el.style.zIndex = 60 - i; let a;
    try { a = c.el.animate(K, { duration: end, fill: 'backwards' }); } catch { K.forEach(k => k.easing = 'ease-out'); a = c.el.animate(K, { duration: end, fill: 'backwards' }); }
    a.onfinish = a.oncancel = () => { c.el.style.zIndex = ''; }; A.push(a);
  });
  hid.forEach(c => { const a = c.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: ring + n * gap + 200, fill: 'backwards' }); A.push(a); });
  // đứng yên vài khung hình cho GPU chuẩn bị xong hình của từng thẻ rồi mới chạy
  A.forEach(a => a.pause()); let k = 4; const cho = () => (--k ? requestAnimationFrame(cho) : A.forEach(a => a.play())); requestAnimationFrame(cho);
  return A;
}

/* ---- danh sách đổi thứ tự: mỗi dòng trượt từ chỗ cũ về chỗ mới ---- */
export function flip(root, sel, change) {
  if (!root || calm() || document.hidden) return change();
  const B = new Map(); root.querySelectorAll(sel).forEach(e => { const r = e.getBoundingClientRect(); B.set(e, [r.left, r.top]); }); change(); let n = 0;
  root.querySelectorAll(sel).forEach(e => {
    const o = B.get(e), r = e.getBoundingClientRect(); if (!r.width || n > 60) return;
    if (!o) { n++; anim(e, [{ opacity: 0, transform: 'translateY(-6px) scale(.98)' }, { opacity: 1, transform: 'none' }], { sp: SP.nhanh }); return; }
    const x = o[0] - r.left, y = o[1] - r.top; if (Math.abs(x) + Math.abs(y) < 1) return; n++; anim(e, [{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { sp: SP.em });
  });
}
