/* Bàn: xếp thẻ, kéo đổi chỗ, kéo góc đổi cỡ, ẩn hiện. Thẻ nằm tuyệt đối, vị trí do lò xo điều khiển nên đổi hướng giữa chừng vẫn mượt. */
import { $, $$, esc, V, A, morph, toast, clamp, store } from './util.js';
import { g } from './icons.js';
import { cfg, setCfg, sync } from './store.js';
import { pack, best, tidy } from './layout.js';
import { boThe } from './widgets.js';
import { Spring, run, halt, calm, still, anim, SP, intro } from './motion.js';
import { sheet, shut } from './ui.js';

const G = $('#ban'), E = {};                                             // E[k] = {el, x, y, w, h, sx, sy…}
let bo = {}, cot = 12, u = 90, uh = 90, gap = 14, daVao = false, sua = false, keo = null, vao = [], o = null;
const phone = () => cot <= 4;

/* ---- cỡ thẻ theo bề ngang màn hình ---- */
function khung() { const w = G.clientWidth; cot = w >= 1560 ? 16 : w >= 1080 ? 12 : w >= 680 ? 8 : 4; gap = w < 680 ? 11 : 14; u = (w - gap * (cot - 1)) / cot; uh = clamp(u * .9, 82, 92); }
const rong = n => n * u + (n - 1) * gap, cao = n => n * uh + (n - 1) * gap;
function mucCo(k) {
  const t = bo[k], z = cfg().sz?.[k]; let w = z?.[0] || (phone() && t.pw) || t.w, h = z?.[1] || (phone() && t.ph) || t.h; w = clamp(w, 2, cot);
  if (t.apps != null && !z) { const moi = Math.max(1, Math.floor((rong(w) - 16) / 70)), d = Math.max(1, Math.ceil(t.apps / moi)); h = Math.max(2, Math.ceil((d * (phone() ? 93 : 95) + (d - 1) * 8 + 71 + gap) / (uh + gap))); }
  else if (t.cao && !z) h = Math.max(2, Math.ceil((t.cao() + gap) / (uh + gap)));
  return { k, w, h, mw: t.mw, mh: undefined };
}
const thuTu = () => { const K = Object.keys(bo), L = (cfg().or || []).filter(k => bo[k]); return [...L, ...K.filter(k => !L.includes(k))]; };
const hien = () => { const a = cfg().hd || []; return thuTu().filter(k => !a.includes(k)); };
let nho = { s: '', r: null };
function xep() {
  const it = hien().map(mucCo), tuXep = !(cfg().or || []).length, s = cot + JSON.stringify(it) + tuXep; if (nho.s === s) return nho.r;
  if (!tuXep) return (nho = { s, r: pack(it, cot) }).r;
  const luu = store.get('ban-xep', {}), cu = luu[s]; if (cu) return (nho = { s, r: cu }).r;       // cách xếp đã tính lần trước, mở app khỏi tính lại
  const r = tidy(it, cot).o, K = Object.keys(luu); if (K.length > 7) K.slice(0, 4).forEach(k => delete luu[k]); luu[s] = r; store.set('ban-xep', luu); nho = { s, r }; return r;
}

/* ---- vị trí ---- */
const dat = c => { c.el.style.transform = c.dang ? `translate(${c.sx.x}px,${c.sy.x}px) rotate(${c.rz.x}deg) scale(${c.sc.x})` : `translate(${Math.round(c.x)}px,${Math.round(c.y)}px)`; };
function toi(c, x, y, w, h, ngay) {
  const doiCo = c.w !== w || c.h !== h; c.x = x; c.y = y; if (doiCo) { c.w = w; c.h = h; c.el.style.width = w + 'px'; c.el.style.height = h + 'px'; }
  if (keo?.c === c && !keo.co) return; if (ngay || calm() || document.hidden) { c.sx.jump(x); c.sy.jump(y); c.dang = false; halt(c); return dat(c); }
  c.sx.to = x; c.sy.to = y; if (Math.abs(c.sx.x - x) + Math.abs(c.sy.x - y) < .5 && !c.dang) return dat(c); c.dang = true; c.el.classList.add('di'); run(c);
}
function the(k) {
  const el = document.createElement('article'); el.className = 'c'; el.dataset.c = k; el.innerHTML = '<div class="ci"></div>';
  const c = { k, el, x: 0, y: 0, w: 0, h: 0, sx: new Spring(0, 260, 27), sy: new Spring(0, 260, 27), rz: new Spring(0, 200, 16), sc: new Spring(1, 320, 24), dang: false,
    step(dt) { const a = c.sx.step(dt), b = c.sy.step(dt), d = c.rz.step(dt), e = c.sc.step(dt); if (a || b || d || e) { dat(c); return true; } c.dang = false; c.el.classList.remove('di'); dat(c); return false; } };
  return E[k] = c;
}
function sapXep(ngay) {
  o = xep(); G.style.height = cao(o.rows) + 'px';
  for (const k in E) if (!o.P[k]) { const c = E[k]; delete E[k]; halt(c); const a = anim(c.el, [{ transform: `translate(${c.x}px,${c.y}px)`, opacity: 1 }, { transform: `translate(${c.x}px,${c.y}px) scale(.86)`, opacity: 0 }], { duration: 180, easing: 'ease-in', fill: 'forwards' }); a ? (a.onfinish = () => c.el.remove()) : c.el.remove(); }
  let truoc = null; for (const k of hien()) {
    const p = o.P[k]; let c = E[k], moi = false; if (!c) { c = the(k); moi = true; } if (truoc ? truoc.nextSibling !== c.el : G.firstChild !== c.el) G.insertBefore(c.el, truoc ? truoc.nextSibling : G.firstChild); truoc = c.el;
    toi(c, p.x * (u + gap), p.y * (uh + gap), Math.round(rong(p.w)), Math.round(cao(p.h)), ngay || moi); if (moi && daVao && !ngay) anim(c.el, [{ transform: `translate(${c.x}px,${c.y}px) scale(.86)`, opacity: 0 }, { transform: `translate(${c.x}px,${c.y}px)`, opacity: 1 }], { sp: SP.nay });
    c.el.dataset.w = p.w; c.el.dataset.h = p.h;
  }
}

/* ---- nội dung ---- */
function noiDung(k) {
  const c = E[k], t = bo[k]; if (!c) return; c.el.className = `c ${t.cls || ''} ${c.dang ? 'di' : ''} ${keo?.c === c ? 'keo' : ''}`; const ten = t.tieu ? t.tieu() : V(t.n[0], t.n[1]), sub = t.sub?.() || '';
  const dau = t.cls && t.cls !== 'memo' ? '' : `<header class="chd"><div><h2>${esc(ten)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${t.side?.() || ''}</header>`;
  morph(c.el.firstChild, dau + `<div class="cb">${t.body(c)}</div>`); t.gan?.(c.el); if (t.cls) c.el.setAttribute('aria-label', V(t.n[0], t.n[1]));
}
export function ve() {
  bo = boThe(); khung(); sapXep(!daVao); for (const k in E) noiDung(k); G.classList.toggle('sua', sua); if (sua) $$('.c', G).forEach(nutSua);
}
export const veThe = k => E[k] && noiDung(k);
let cw = 0; A.doRong = () => { if (G.clientWidth && Math.abs(G.clientWidth - cw) > .5 && A.view === 'ban' && daVao) { const doi = cw && Math.abs(G.clientWidth - cw) < 400; cw = G.clientWidth; khung(); nho.s = ''; sapXep(!doi); for (const k in E) noiDung(k); } else cw = G.clientWidth; };
// màn hình chờ đang che thì khoan xếp lại; đóng màn hình chờ mới đo
new ResizeObserver(() => { if ($('#cho').hidden) A.doRong(); }).observe(G);

/* ---- lần đầu mở ---- */
export function vaoMan(dai) {
  if (daVao) return; daVao = true; const r = G.getBoundingClientRect(), L = hien().map(k => E[k]).filter(Boolean); vao = intro(L.map(c => ({ el: c.el, x: c.x, y: c.y, w: c.w, h: c.h })), { left: r.left, top: r.top }, dai);
  G.classList.add('vao'); const xong = () => { G.classList.remove('vao'); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => removeEventListener(e, bo_, true)); vao = []; }, bo_ = () => { vao.forEach(a => { try { a.finish(); } catch { } }); xong(); };
  if (vao.length) { Promise.allSettled(vao.map(a => a.finished)).then(xong); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(e => addEventListener(e, bo_, { capture: true, passive: true })); } else xong();
}
export const dangVao = () => vao.length > 0;
/** Diễn lại màn mở đầu, dùng khi vừa bật chuyển động. */
export const dienLai = () => { if (vao.length || !daVao) return; scrollTo(0, 0); daVao = false; vaoMan(true); };

/* ---- chế độ sắp xếp ---- */
function nutSua(el) { if ($('.ce', el)) return; const d = document.createElement('div'); d.className = 'ce'; d.innerHTML = `<button class="ce-x" data-a="anthe" aria-label="${V('Ẩn thẻ', 'Hide card')}">${g('minus')}</button><span class="ce-g" aria-hidden="true">${g('grip')}</span><button class="ce-s" aria-label="${V('Kéo để đổi cỡ, hoặc dùng phím mũi tên', 'Drag to resize, or use the arrow keys')}"></button>`; el.append(d); }
export function suaBan(v) { sua = v; document.documentElement.classList.toggle('sua-ban', v); $('#thanhsua').hidden = !v; if (!v) $$('.ce', G).forEach(e => e.remove()); A.draw(); A.thanh?.(); if (v) anim($('#thanhsua'), [{ transform: 'translate(-50%,30px)', opacity: 0 }, { transform: 'translate(-50%,0)', opacity: 1 }]); }
export const dangSua = () => sua;
const luuCo = (k, w, h) => setCfg({ sz: { ...cfg().sz, [k]: [w, h] } });
const luuThu = L => { const K = L.filter(k => bo[k]); setCfg({ or: [...K, ...thuTu().filter(k => !K.includes(k))] }); };

G.addEventListener('pointerdown', e => {
  if (!sua || e.button || keo) return; const el = e.target.closest('.c'); if (!el || e.target.closest('.ce-x')) return; const co = e.target.closest('.ce-s'); if (e.pointerType !== 'mouse' && !co && !e.target.closest('.ce-g')) return; e.preventDefault();
  const c = E[el.dataset.c], r = G.getBoundingClientRect(); getSelection()?.removeAllRanges(); if (co) return keoCo(c, e);
  keo = { c, ox: e.clientX - r.left - c.sx.x, oy: e.clientY - r.top - c.sy.x, x: e.clientX, y: e.clientY, L: hien(), lx: 0, ly: 0, d: 1e9 }; el.classList.add('keo'); document.documentElement.classList.add('dang-keo-the'); c.dang = true; c.sc.to = 1.045; c.sx.k = c.sy.k = 1100; c.sx.c = c.sy.c = 58; const it = hien().map(mucCo);
  const K = { step() {
    if (!keo) return false; const q = G.getBoundingClientRect(); let cuon = 0; if (keo.y < 110) cuon = -(110 - keo.y) / 7; else if (keo.y > innerHeight - 90) cuon = (keo.y - innerHeight + 90) / 7; if (cuon) scrollBy(0, cuon);
    c.sx.to = keo.x - q.left - keo.ox; c.sy.to = keo.y - q.top - keo.oy; c.rz.to = clamp(c.sx.v * .0042, -5, 5); return true;
  } }; run(K); run(c);
  const tinh = () => {                                                  // tìm chỗ thả gần tay nhất, có độ trễ để thẻ khác không nhảy qua lại
    const tx = (c.sx.to + c.w / 2) / (u + gap), ty = (c.sy.to + c.h / 2) / (uh + gap); if (Math.hypot(tx - keo.lx, ty - keo.ly) < .22) return; keo.lx = tx; keo.ly = ty;
    const L = keo.L.map(k => it.find(i => i.k === k)), b = best(L, cot, c.k, tx, ty), nay_ = pack(L, cot).P[c.k], dn = Math.hypot(nay_.x + nay_.w / 2 - tx, (nay_.y + nay_.h / 2 - ty) * .9); if (b.d > dn - .35 && keo.da) return; const T_ = b.L.map(i => i.k); if (T_.join() === keo.L.join()) { keo.da = 1; return; }
    keo.L = T_; keo.da = 1; G.style.height = cao(b.o.rows) + 'px'; for (const k in b.o.P) { const p = b.o.P[k], q = E[k]; if (q && q !== c) toi(q, p.x * (u + gap), p.y * (uh + gap), Math.round(rong(p.w)), Math.round(cao(p.h))); else if (q) { q.x = p.x * (u + gap); q.y = p.y * (uh + gap); } }
  };
  const mv = m => { keo.x = m.clientX; keo.y = m.clientY; tinh(); }, tha = m => {
    removeEventListener('pointermove', mv); removeEventListener('pointerup', tha); removeEventListener('pointercancel', tha); const L = keo.L, da = keo.da && L.join() !== hien().join(); keo = null; el.classList.remove('keo'); document.documentElement.classList.remove('dang-keo-the'); c.sc.to = 1; c.rz.to = 0; c.sx.k = c.sy.k = 260; c.sx.c = c.sy.c = 24; c.sx.to = c.x; c.sy.to = c.y; run(c); setTimeout(() => { c.sx.c = c.sy.c = 27; }, 600); if (da) luuThu(L);
  };
  addEventListener('pointermove', mv); addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
});
function keoCo(c, e) {
  const [w0, h0] = [Math.round((c.w + gap) / (u + gap)), Math.round((c.h + gap) / (uh + gap))], x0 = e.clientX, y0 = e.clientY; let w = w0, h = h0; keo = { c, co: 1 }; c.el.classList.add('doico');
  const mv = m => { const t = bo[c.k], W_ = clamp(Math.round(w0 + (m.clientX - x0) / (u + gap)), 2, Math.min(cot, 8)), H_ = clamp(Math.round(h0 + (m.clientY - y0) / (uh + gap)), 2, 8); if (W_ === w && H_ === h) return; w = W_; h = H_; navigator.vibrate?.(5); const it = hien().map(mucCo).map(i => (i.k === c.k ? { ...i, w, h } : i)), r = pack(it, cot); G.style.height = cao(r.rows) + 'px'; for (const k in r.P) { const p = r.P[k]; toi(E[k], p.x * (u + gap), p.y * (uh + gap), Math.round(rong(p.w)), Math.round(cao(p.h))); } noiDung(c.k); };
  const tha = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', tha); removeEventListener('pointercancel', tha); keo = null; c.el.classList.remove('doico'); if (w !== w0 || h !== h0) { A.giu = true; if (!(cfg().or || []).length) luuThu(Object.entries(o.P).sort((a, b) => a[1].y - b[1].y || a[1].x - b[1].x).map(x => x[0])); luuCo(c.k, w, h); A.giu = false; } nho.s = ''; A.draw(); };
  addEventListener('pointermove', mv); addEventListener('pointerup', tha); addEventListener('pointercancel', tha);
}
G.addEventListener('click', e => { if (sua && !e.target.closest('.ce')) { e.preventDefault(); e.stopPropagation(); } }, true);
G.addEventListener('keydown', e => {                                      // sắp xếp bằng bàn phím
  if (!sua) return; const el = e.target.closest('.c'); if (!el || !/^Arrow/.test(e.key)) return; const k = el.dataset.c, c = E[k]; e.preventDefault();
  if (e.target.closest('.ce-s')) { const p = o.P[k], w = clamp(p.w + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0), 2, Math.min(cot, 8)), h = clamp(p.h + (e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0), 2, 8); luuCo(k, w, h); $('.ce-s', c.el)?.focus(); }
  else if (e.target.closest('.ce-x')) { const L = hien(), i = L.indexOf(k), j = i + (/Left|Up/.test(e.key) ? -1 : 1); if (j >= 0 && j < L.length) { [L[i], L[j]] = [L[j], L[i]]; luuThu(L); $('.ce-x', c.el)?.focus(); } }
});
Object.assign(A.act, {
  sua: () => { if (A.view !== 'ban') A.go('ban'); suaBan(!sua); }, suaxong: () => suaBan(false),
  anthe: (d, b) => { const k = b.closest('.c').dataset.c, cu = cfg().hd || []; setCfg({ hd: [...cu, k] }); toast(V('Đã ẩn thẻ ', 'Hidden: ') + V(bo[k].n[0], bo[k].n[1]), () => setCfg({ hd: cu })); },
  macdinh: () => { const c = { or: cfg().or || [], sz: cfg().sz || {}, hd: cfg().hd || [] }; setCfg({ or: [], sz: {}, hd: [] }); toast(V('Đã xếp lại theo mặc định', 'Back to the default layout'), () => setCfg(c)); },
  gon: () => { const it = hien().map(mucCo), r = tidy(it, cot, 1500), cu = cfg().or || []; luuThu(r.L.map(i => i.k)); toast(r.o.ho ? V('Đã xếp gọn hơn', 'Tidied up') : V('Đã xếp kín, không còn khoảng trống', 'Tidied, no gaps left'), () => setCfg({ or: cu })); },
  themthe: () => { const an = cfg().hd || [], ve_ = () => (cfg().hd || []).filter(k => bo[k]).map(k => `<button class="tha" data-x="hien" data-k="${esc(k)}">${g('plus')}${esc(V(bo[k].n[0], bo[k].n[1]))}</button>`).join('') || `<p class="em">${V('Mọi thẻ đều đang hiện.', 'Every card is showing.')}</p>`; const s = sheet({ t: V('Thẻ đang ẩn', 'Hidden cards'), html: `<div class="thas">${ve_()}</div>`, on(x, b) { if (x === 'hien') { setCfg({ hd: (cfg().hd || []).filter(k => k !== b.dataset.k) }); $('.thas', s).innerHTML = ve_(); } } }); },
});
