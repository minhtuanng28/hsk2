/* Ghi chú dạng khối như Notion: mỗi dòng là một khối, gõ / để đổi kiểu, kéo tay cầm để đổi chỗ, Ctrl Z hoàn tác. */
import { $, $$, esc, uid, V, T, LC, ago, kol, COL, norm, morph, A, toast, okUrl, lang, clamp } from './util.js';
import { g } from './icons.js';
import { all, get, put, del } from './store.js';
import { form, menu, isOpen } from './ui.js';
import { anim, SP } from './motion.js';
import { add } from './tasks.js';

const KH = { p: ['Đoạn văn', 'Text', 'Aa'], h1: ['Tiêu đề lớn', 'Heading 1', 'H1'], h2: ['Tiêu đề nhỏ', 'Heading 2', 'H2'], todo: ['Việc cần tick', 'To-do', '☑'], ul: ['Danh sách chấm', 'Bulleted list', '•'], ol: ['Danh sách số', 'Numbered list', '1.'], q: ['Trích dẫn', 'Quote', '”'], co: ['Khung nổi bật', 'Callout', '!'], cd2: ['Đoạn mã', 'Code', '{ }'], hr: ['Đường kẻ', 'Divider', '—'] };
const MD = { '#': 'h1', '##': 'h2', '-': 'ul', '*': 'ul', '1.': 'ol', '[]': 'todo', '[ ]': 'todo', '>': 'q', '!': 'co', '```': 'cd2' };
const kn = k => V(KH[k][0], KH[k][1]), LST = /^(ul|ol|todo)$/;
export const pages = () => all('nt').sort((a, b) => (b.f || 0) - (a.f || 0) || (b.at || 0) - (a.at || 0));
export const tom = n => ((n.b || []).find(b => b.x && b.x.trim()) || {}).x || '';
export const pli = (n, on) => `<li data-key="${esc(n.id)}"><a href="#ghi-chu" data-a="open" data-id="${esc(n.id)}" ${on ? 'aria-current="true"' : ''}><i style="--k:${kol(n.c)}"></i><span><b>${esc(n.t || V('Chưa đặt tên', 'Untitled'))}</b><small>${n.f ? g('pin') : ''}${ago(n.at)}${tom(n) ? ' · ' + esc(tom(n).slice(0, 60)) : ''}</small></span></a></li>`;

let cur = null, B = [], shown = null, q = '', st = 0, soan = false, sig = '', H = [], hi = -1, chon = false;
export const curId = () => cur;

/* ---- mẫu trang ---- */
const ngayT = () => new Date().toLocaleDateString(LC(), { day: '2-digit', month: '2-digit', year: 'numeric' });
const MAU = () => [
  ['word', V('Trang trống', 'Blank page'), '', [{ t: 'p', x: '' }], 0],
  ['crm', V('Biên bản họp', 'Meeting notes'), V('Họp ', 'Meeting ') + ngayT(), [['h2', V('Người tham gia', 'People')], ['p', ''], ['h2', V('Nội dung', 'Discussion')], ['ul', ''], ['h2', V('Chốt lại', 'Decisions')], ['ul', ''], ['h2', V('Việc cần làm', 'Action items')], ['todo', '']], 4],
  ['film', V('Kịch bản video', 'Video script'), V('Video: ', 'Video: '), [['h2', V('3 giây đầu', 'Hook, first 3 seconds')], ['p', ''], ['h2', V('Nội dung chính', 'Main points')], ['ol', ''], ['ol', ''], ['ol', ''], ['h2', V('Kêu gọi', 'Call to action')], ['p', ''], ['h2', V('Cảnh cần quay', 'Shots')], ['todo', '']], 5],
  ['cal', V('Kế hoạch tuần', 'Weekly plan'), V('Tuần từ ', 'Week of ') + ngayT(), [['h2', V('Ba việc quan trọng nhất', 'Top three')], ['todo', ''], ['todo', ''], ['todo', ''], ['h2', V('Nội dung sẽ đăng', 'Content to post')], ['ul', ''], ['h2', V('Quảng cáo', 'Ads')], ['ul', ''], ['h2', V('Nhìn lại cuối tuần', 'Weekly review')], ['p', '']], 3],
  ['sun', V('Nhật ký', 'Journal'), ngayT(), [['h2', V('Hôm nay làm được gì', 'What went well')], ['ul', ''], ['h2', V('Điều muốn làm khác đi', 'What to change')], ['ul', ''], ['h2', V('Ngày mai', 'Tomorrow')], ['todo', '']], 6],
];
export function moi(t = '', m = MAU()[0]) { const id = uid('nt'); put(id, { k: 'nt', t: t || m[2], c: COL[t || !m[4] ? pages().length % 7 : m[4]], b: m[3].map(x => (Array.isArray(x) ? { t: x[0], x: x[1] } : x)), at: Date.now() }); mo(id); if (t || m[2]) foc(0); else $('#v-ghi-chu .ti')?.focus(); return id; }
export function mo(id) { luuNgay(); cur = id; shown = null; A.go('ghi-chu'); A.draw(); $('#v-ghi-chu .pp')?.scrollIntoView?.({ block: 'nearest' }); }

/* ---- khung trang ---- */
export function view(el) {
  if (!$('.nt', el)) { el.innerHTML = '<div class="nt"><aside class="nl"></aside><article class="pp"></article></div>'; shown = null; morph.forget($('.nl', el)); }
  if (cur && !get(cur)) cur = null; if (!cur && innerWidth > 820) cur = pages()[0]?.id || null; $('.nt', el).classList.toggle('op', !!cur);
  const k = norm(q), L = pages().filter(n => norm(n.t + ' ' + (n.b || []).map(b => b.x).join(' ')).includes(k));
  morph($('.nl', el), `<div class="nlh"><h1>${V('Ghi chú', 'Notes')}</h1><button class="btn p" data-a="npage">${g('plus')}${V('Trang mới', 'New page')}</button></div><label class="sr">${g('search')}<input id="nq" placeholder="${V('Tìm trong ghi chú', 'Search notes')}" aria-label="${V('Tìm trong ghi chú', 'Search notes')}" autocomplete="off"></label><ul class="pg">${L.map(n => pli(n, n.id === cur)).join('') || `<li class="em">${q ? V('Không tìm thấy trang nào.', 'Nothing found.') : V('Chưa có trang nào.', 'No pages yet.')}</li>`}</ul>`);
  const pp = $('.pp', el), n = cur && get(cur); if (!n) { if (shown !== 0) { shown = 0; pp.innerHTML = `<div class="tr0"><img src="img/ranh.webp" alt="" width="120" height="158"><p>${V('Chọn một trang bên cạnh, hoặc tạo trang mới.', 'Pick a page, or create a new one.')}</p></div>`; } return; }
  const s = cur + lang + JSON.stringify([n.t, n.c, n.b, n.f]); if (shown === cur && (s === sig || soan || (pp.contains(document.activeElement) && document.activeElement.isContentEditable))) return; const doiTrang = shown !== cur; sig = s; shown = cur; chon = false;
  B = (n.b?.length ? n.b : [{ t: 'p', x: '' }]).map(b => ({ ...b })); if (doiTrang) { H = []; hi = -1; }
  pp.innerHTML = `<div class="cv" style="--k:${kol(n.c)}"></div><div class="pt"><button class="ib sm bk" data-a="nback" aria-label="${V('Về danh sách', 'Back to list')}">${g('left')}</button><span class="ptt"></span><button class="ib sm" data-a="nundo" aria-label="${V('Hoàn tác', 'Undo')}">${g('redo', 'nguoc')}</button><button class="ib sm" data-a="nredo" aria-label="${V('Làm lại', 'Redo')}">${g('redo')}</button><button class="btn sm" data-a="nkieu">${V('Kiểu khối', 'Block type')}${g('down')}</button><button class="ib sm ${n.f ? 'on' : ''}" data-a="nfav" aria-pressed="${!!n.f}" aria-label="${V('Ghim trang', 'Pin page')}">${g('star')}</button><button class="ib sm" data-a="nmenu" aria-label="${V('Thêm lựa chọn', 'More')}">${g('dots')}</button></div><div class="pi"><div class="ti" contenteditable="plaintext-only" role="textbox" aria-label="${V('Tên trang', 'Page title')}" data-ph="${V('Tên trang', 'Untitled')}" enterkeyhint="next" spellcheck="false"></div><div id="bl"></div><button class="themd" data-a="ncuoi" aria-label="${V('Thêm dòng ở cuối', 'Add a line at the end')}"></button></div>`;
  $('.ti', pp).textContent = n.t || ''; ve(); dem(); chup(); if (doiTrang) anim($('.pi', pp), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }]);
}
const urlRe = /https?:\/\/[^\s<>"')\]]+/;
function ve(fi, at) {
  const w = $('#bl'); if (!w) return; const so = [0, 0, 0, 0, 0];
  w.replaceChildren(...B.map((b, i) => {
    const d = document.createElement('div'), l = clamp(+b.l || 0, 0, 4); d.className = `b ${b.t} ${b.d ? 'done' : ''}`; d.dataset.i = i; if (l) d.style.marginLeft = l * 26 + 'px';
    if (b.t === 'ol') { so[l]++; for (let k = l + 1; k < 5; k++) so[k] = 0; } else so.fill(0);
    const tay = `<button class="tay" data-a="nblock" tabindex="-1" aria-label="${V('Kéo để đổi chỗ, bấm để mở lựa chọn', 'Drag to move, click for options')}">${g('grip')}</button>`;
    d.innerHTML = b.t === 'hr' ? tay + '<hr>' : tay + (b.t === 'todo' ? `<button class="ck ${b.d ? 'on' : ''}" data-a="btk" aria-pressed="${!!b.d}" aria-label="${V('Đánh dấu xong', 'Mark done')}">${g('check')}</button>` : b.t === 'ul' ? `<span class="m">${['•', '◦', '▪', '•', '◦'][l]}</span>` : b.t === 'ol' ? `<span class="m">${so[l]}.</span>` : b.t === 'co' ? `<span class="m">${g('idea')}</span>` : '') + `<div class="tx" contenteditable="plaintext-only" role="textbox" aria-label="${kn(b.t)}" data-ph="${b.t === 'p' ? V('Viết gì đó, hoặc gõ / để chọn kiểu', 'Write, or type / for blocks') : kn(b.t)}" ${b.t === 'cd2' ? 'spellcheck="false"' : ''}></div>`;
    const t = $('.tx', d); if (t) t.textContent = b.x || ''; lien(d, b); return d;
  })); if (fi != null) foc(fi, at);
}
function lien(d, b) { const u = okUrl((b.x || '').match(urlRe)?.[0]?.replace(/[.,;]+$/, '')), c = $('.lk', d); if (!u) return c?.remove(); if (c) { if (c.href !== u) c.href = u; return; } const a = document.createElement('a'); a.className = 'lk'; a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.contentEditable = 'false'; a.title = V('Mở liên kết', 'Open link'); a.innerHTML = g('ext'); d.append(a); }
function foc(i, at) {
  const e = $(`#bl [data-i="${i}"] .tx`); if (!e) return; e.focus({ preventScroll: true }); const r = document.createRange(), t = e.firstChild; if (t) r.setStart(t, at === 'end' || at == null ? t.length : Math.min(at, t.length)); else r.setStart(e, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  const y = e.getBoundingClientRect(); if (y.bottom > innerHeight - 120 || y.top < 90) e.scrollIntoView({ block: 'center', behavior: 'smooth' });
}
const caret = e => { const s = getSelection(); if (!s.rangeCount || !e.contains(s.anchorNode)) return 0; const r = s.getRangeAt(0), c = r.cloneRange(); c.selectNodeContents(e); c.setEnd(r.startContainer, r.startOffset); return c.toString().length; };
const dang = () => { const d = document.activeElement?.closest?.('#bl .b'); return d ? +d.dataset.i : -1; };
let cuoi = -1;

/* ---- lưu và hoàn tác ---- */
function luuNgay() { clearTimeout(st); st = 0; const ti = $('#v-ghi-chu .ti'); if (!cur || !get(cur) || shown !== cur || !ti) return; const o = { t: ti.textContent.slice(0, 200), b: B.map(b => ({ t: b.t, x: b.x || '', ...(b.d ? { d: 1 } : {}), ...(b.l ? { l: b.l } : {}) })) }, n = get(cur); if (JSON.stringify([o.t, o.b]) === JSON.stringify([n.t || '', n.b])) return; o.at = Date.now(); sig = cur + lang + JSON.stringify([o.t, n.c, o.b, n.f]); A.giu = true; put(cur, o, true); A.giu = false; dem(); chup(); morph.forget($('#v-ghi-chu .nl')); view($('#v-ghi-chu')); }
const luu = () => { clearTimeout(st); st = setTimeout(luuNgay, 450); };
export const luuTrang = () => { if (st) luuNgay(); };
const anhB = () => JSON.stringify([$('#v-ghi-chu .ti')?.textContent || '', B]);
function chup() { const s = anhB(); if (H[hi] === s) return; H = H.slice(0, hi + 1); H.push(s); if (H.length > 120) H.shift(); hi = H.length - 1; }
function lui(n) { chup(); const k = hi + n; if (k < 0 || k >= H.length) return; hi = k; const [t, b] = JSON.parse(H[hi]), i = dang(); $('#v-ghi-chu .ti').textContent = t; B = b; ve(); if (i >= 0) foc(Math.min(i, B.length - 1)); luu(); }
function dem() { const e = $('#v-ghi-chu .ptt'), n = get(cur); if (!e || !n) return; const w = (B.map(b => b.x || '').join(' ').match(/\S+/g) || []).length, v = B.filter(b => b.t === 'todo'); e.textContent = [w + V(' từ', ' words'), v.length ? `${v.filter(b => b.d).length}/${v.length} ${V('việc', 'to-dos')}` : '', V('sửa ', 'edited ') + ago(n.at).toLowerCase()].filter(Boolean).join(' · '); }

/* ---- bảng chọn kiểu khối ---- */
let sl = null; const dongSl = () => { sl?.e.remove(); sl = null; };
function slash(i, s) {
  dongSl(); const L = Object.keys(KH).filter(k => norm(KH[k][0] + ' ' + KH[k][1]).includes(norm(s))); if (!L.length) return; const e = document.createElement('div'), r = $(`#bl [data-i="${i}"]`).getBoundingClientRect(), cao = Math.min(320, L.length * 42 + 12), len = r.bottom + cao > innerHeight - 10 && r.top > cao; e.className = 'mn sl'; e.setAttribute('role', 'listbox');
  e.innerHTML = L.map((k, j) => `<button role="option" class="${j ? '' : 'on'}" data-k="${k}"><kbd>${esc(KH[k][2])}</kbd><span>${kn(k)}</span></button>`).join(''); document.body.append(e); e.style.cssText = `left:${Math.min(r.left + 24, innerWidth - 250)}px;top:${len ? r.top - cao - 6 : r.bottom + 6}px;max-height:${cao}px`; sl = { e, i, n: 0 };
  e.onpointerdown = v => { const b = v.target.closest('button'); if (b) { v.preventDefault(); chonK(b.dataset.k); } };
}
function chonK(k) { const i = sl.i; dongSl(); doiK(i, k, ''); }
function doiK(i, k, x) { chup(); const b = B[i]; b.t = k; if (x != null) b.x = x; if (k === 'hr') { b.x = ''; if (!B[i + 1]) B.push({ t: 'p', x: '' }); ve(i + 1, 0); } else ve(i); luu(); }

/* ---- gõ ---- */
function nhan(t) {
  if (t.classList.contains('ti')) return luu(); const d = t.closest('#bl .b'); if (!d) return; const i = +d.dataset.i, x = t.textContent.replace(/\n$/, ''), b = B[i]; if (!b) return; b.x = x; cuoi = i;
  const m = b.t === 'p' && x.match(/^(\S{1,3}|\[ \])[ \u00a0]/); if (m && MD[m[1]]) { b.t = MD[m[1]]; b.x = x.slice(m[0].length); ve(i, 0); } else if (b.t === 'p' && x === '---') { Object.assign(b, { t: 'hr', x: '' }); B.splice(i + 1, 0, { t: 'p', x: '' }); ve(i + 1); } else if (x[0] === '/' && x.length < 18 && b.t !== 'cd2') slash(i, x.slice(1)); else dongSl();
  lien(d, b); luu();
}
document.addEventListener('compositionstart', e => { if (e.target.closest?.('.pp')) soan = true; });
document.addEventListener('compositionend', e => { if (e.target.closest?.('.pp')) { soan = false; nhan(e.target); } });
document.addEventListener('input', e => { const t = e.target; if (t.id === 'nq') { q = t.value; return view($('#v-ghi-chu')); } if (t.isContentEditable && t.closest('.pp') && !e.isComposing && !soan) nhan(t); });
function tach(t, i) { const b = B[i], x = t.textContent, c = caret(t); chup(); if (!x && /^(ul|ol|todo|q|co)$/.test(b.t)) { if (b.l) b.l--; else { b.t = 'p'; b.d = 0; } ve(i, 0); } else { b.x = x.slice(0, c); B.splice(i + 1, 0, { t: LST.test(b.t) ? b.t : 'p', x: x.slice(c), ...(b.l ? { l: b.l } : {}) }); ve(i + 1, 0); } luu(); }
document.addEventListener('beforeinput', e => {                          // bàn phím ảo của điện thoại không gửi phím Enter
  const t = e.target; if (!t.isContentEditable || !t.closest('.pp') || e.isComposing) return; if (/^history/.test(e.inputType)) { e.preventDefault(); return lui(e.inputType === 'historyUndo' ? -1 : 1); } if (!/^insert(Paragraph|LineBreak)$/.test(e.inputType)) return;
  if (t.classList.contains('ti')) { e.preventDefault(); return foc(0, 0); } const d = t.closest('#bl .b'); if (!d || B[+d.dataset.i].t === 'cd2' || giuShift) return; e.preventDefault(); if (sl) return chonK($('.on', sl.e).dataset.k); tach(t, +d.dataset.i);
});
let giuShift = false;
document.addEventListener('keydown', e => {
  giuShift = e.shiftKey; const t = e.target, z = e.ctrlKey || e.metaKey; if (!t.closest?.('.pp') || !t.isContentEditable || isOpen()) return; if (e.isComposing || soan) return;
  if (z && e.key.toLowerCase() === 'z') { e.preventDefault(); return lui(e.shiftKey ? 1 : -1); } if (z && e.key.toLowerCase() === 'y') { e.preventDefault(); return lui(1); }
  if (t.classList.contains('ti')) { if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); if (B[0]?.t === 'hr') B.unshift({ t: 'p', x: '' }), ve(); foc(0, 0); } return; }
  const d = t.closest('#bl .b'); if (!d) return; const i = +d.dataset.i, b = B[i], c = caret(t), dai = t.textContent.length, gon = getSelection().isCollapsed;
  if (chon && !/^(Control|Meta|Shift|Alt)$/.test(e.key)) { chon = false; $('#bl').classList.remove('het'); if (z && /^[cx]$/i.test(e.key)) { e.preventDefault(); navigator.clipboard?.writeText(md(get(cur), B)); if (/x/i.test(e.key)) { chup(); B = [{ t: 'p', x: '' }]; ve(0); luu(); } return toast(V('Đã chép cả trang', 'Page copied')); } if (/^(Backspace|Delete)$/.test(e.key)) { e.preventDefault(); chup(); B = [{ t: 'p', x: '' }]; ve(0); return luu(); } }
  if (z && e.key.toLowerCase() === 'a' && (!dai || getSelection().toString().length >= dai)) { e.preventDefault(); chon = true; $('#bl').classList.add('het'); return; }
  if (sl && /^(Arrow(Up|Down)|Enter|Tab|Escape)$/.test(e.key)) { e.preventDefault(); if (e.key === 'Escape') { e.stopPropagation(); return dongSl(); } const L = $$('button', sl.e); if (/Enter|Tab/.test(e.key)) return chonK(L[sl.n].dataset.k); L[sl.n].classList.remove('on'); sl.n = (sl.n + (e.key === 'ArrowDown' ? 1 : L.length - 1)) % L.length; L[sl.n].classList.add('on'); return L[sl.n].scrollIntoView({ block: 'nearest' }); }
  if (e.key === 'Tab') { e.preventDefault(); if (b.t === 'cd2') { document.execCommand('insertText', false, '  '); return; } chup(); b.l = clamp((+b.l || 0) + (e.shiftKey ? -1 : 1), 0, i ? Math.min(4, (+B[i - 1].l || 0) + 1) : 0); ve(i, c); return luu(); }
  if (e.key === 'Enter' && b.t === 'cd2' && z) { e.preventDefault(); chup(); B.splice(i + 1, 0, { t: 'p', x: '' }); ve(i + 1); return luu(); }
  if (e.key === 'Enter' && z && b.t === 'todo') { e.preventDefault(); b.d = b.d ? 0 : 1; ve(i, c); return luu(); }
  if (e.key === 'Backspace' && !c && gon) { e.preventDefault(); chup(); if (b.l) { b.l--; ve(i, 0); } else if (b.t !== 'p') { b.t = 'p'; b.d = 0; ve(i, 0); } else if (i) { const p = B[i - 1]; if (p.t === 'hr') { B.splice(i - 1, 1); ve(i - 1, 0); } else { const l = (p.x || '').length; p.x = (p.x || '') + t.textContent; B.splice(i, 1); ve(i - 1, l); } } return luu(); }
  if (e.key === 'Delete' && c === dai && gon && B[i + 1]) { e.preventDefault(); chup(); const n = B[i + 1]; if (n.t !== 'hr') b.x = t.textContent + (n.x || ''); B.splice(i + 1, 1); ve(i, c); return luu(); }
  if ((e.altKey || e.metaKey) && e.shiftKey && /^Arrow(Up|Down)$/.test(e.key)) { const j = i + (e.key === 'ArrowUp' ? -1 : 1); if (B[j]) { e.preventDefault(); chup(); [B[i], B[j]] = [B[j], B[i]]; ve(j, c); luu(); } return; }
  const cao = t.getBoundingClientRect().height, mot = cao < parseFloat(getComputedStyle(t).lineHeight || 24) * 1.6;
  if (e.key === 'ArrowUp' && !e.shiftKey && (!c || mot)) { let j = i - 1; while (B[j]?.t === 'hr') j--; if (j >= 0) { e.preventDefault(); foc(j, c); } else { e.preventDefault(); $('#v-ghi-chu .ti').focus(); } }
  else if (e.key === 'ArrowDown' && !e.shiftKey && (c === dai || mot)) { let j = i + 1; while (B[j]?.t === 'hr') j++; if (B[j]) { e.preventDefault(); foc(j, c); } }
  else if (e.key === 'ArrowLeft' && !c && gon && !e.shiftKey && i) { let j = i - 1; while (B[j]?.t === 'hr') j--; if (j >= 0) { e.preventDefault(); foc(j, 'end'); } }
  else if (e.key === 'ArrowRight' && c === dai && gon && !e.shiftKey) { let j = i + 1; while (B[j]?.t === 'hr') j++; if (B[j]) { e.preventDefault(); foc(j, 0); } }
});
document.addEventListener('focusout', e => { if (e.target.closest?.('#bl')) setTimeout(() => { if (!document.activeElement?.closest?.('#bl')) dongSl(); }, 150); });
document.addEventListener('focusin', e => { const d = e.target.closest?.('#bl .b'); if (d) cuoi = +d.dataset.i; });
document.addEventListener('pointerdown', e => { if (chon) { chon = false; $('#bl')?.classList.remove('het'); } if (sl && !sl.e.contains(e.target)) dongSl(); });

/* ---- dán nhiều dòng, xuất Markdown ---- */
export function tuMd(s) {
  const L = []; let ma = null;
  for (const l of s.replace(/\r/g, '').split('\n')) {
    if (/^\s*```/.test(l)) { if (ma) { L.push({ t: 'cd2', x: ma.join('\n') }); ma = null; } else ma = []; continue; } if (ma) { ma.push(l); continue; } if (!l.trim()) continue;
    if (/^\s*(---+|\*\*\*+)\s*$/.test(l)) { L.push({ t: 'hr', x: '' }); continue; }
    const m = l.match(/^(\s*)(#{1,6}|[-*•+]\s+\[[ xX]?\]|\[[ xX]?\]|[-*•+]|\d+[.)]|>)\s+(.*)$/), lv = m ? Math.min(4, Math.floor(m[1].replace(/\t/g, '  ').length / 2)) : 0; if (!m) { L.push({ t: 'p', x: l.trim() }); continue; }
    const k = m[2]; L.push({ t: k === '#' ? 'h1' : k[0] === '#' ? 'h2' : /\[/.test(k) ? 'todo' : /^\d/.test(k) ? 'ol' : k === '>' ? 'q' : 'ul', x: m[3], ...(/x/i.test(k) ? { d: 1 } : {}), ...(lv ? { l: lv } : {}) });
  }
  if (ma) L.push({ t: 'cd2', x: ma.join('\n') }); return L;
}
export function md(n, L = n.b || []) { let k = 0; return `# ${n.t || V('Chưa đặt tên', 'Untitled')}\n\n` + L.map(b => { k = b.t === 'ol' ? k + 1 : 0; const x = b.x || '', l = '  '.repeat(b.l || 0); return { p: l + x + '\n', h1: `\n# ${x}\n`, h2: `\n## ${x}\n`, todo: `${l}- [${b.d ? 'x' : ' '}] ${x}`, ul: `${l}- ${x}`, ol: `${l}${k}. ${x}`, q: `> ${x}\n`, co: `> **!** ${x}\n`, cd2: '```\n' + x + '\n```\n', hr: '\n---\n' }[b.t] ?? x; }).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n'; }
document.addEventListener('paste', e => {
  const t = e.target.closest?.('.pp [contenteditable]'); if (!t) return; const s = (e.clipboardData.getData('text/plain') || '').replace(/\r/g, ''); if (!s.includes('\n')) return; const d = t.closest('#bl .b');
  if (!d) { e.preventDefault(); document.execCommand('insertText', false, s.split('\n')[0]); const L = tuMd(s.split('\n').slice(1).join('\n')); if (L.length) { chup(); B.unshift(...L); ve(0); luu(); } return; }
  const i = +d.dataset.i; if (B[i].t === 'cd2') return; e.preventDefault(); chup(); getSelection().deleteFromDocument(); const c = caret(t), x = t.textContent, L = tuMd(s); if (!L.length) return; const dau = x.slice(0, c), sau = x.slice(c), n = L.length;
  if (dau || B[i].t !== 'p') { B[i].x = dau; if (L[0].t === 'p') B[i].x += L.shift().x; B.splice(i + 1, 0, ...L); } else B.splice(i, 1, ...L); const j = i + (dau || L.length < n ? L.length : L.length - 1), k = Math.max(0, Math.min(B.length - 1, j)), dc = (B[k].x || '').length; if (sau) B[k].x = (B[k].x || '') + sau; ve(k, dc); luu();
});

/* ---- nút bấm ---- */
Object.assign(A.act, {
  open: d => mo(d.id), nback: () => { luuTrang(); cur = null; shown = null; view($('#v-ghi-chu')); },
  npage: (d, b) => { const m = MAU(); menu(b, m.map(x => [x[0], x[1], () => moi('', x)])); }, nmoi: () => moi(''),
  nfav: () => { luuTrang(); sig = ''; put(cur, { f: get(cur).f ? 0 : 1 }); }, nundo: () => lui(-1), nredo: () => lui(1),
  ncuoi: () => { const l = B[B.length - 1]; if (!l || l.t !== 'p' || l.x) { chup(); B.push({ t: 'p', x: '' }); ve(); luu(); } foc(B.length - 1); },
  nkieu: (d, b) => { const i = clamp(cuoi, 0, B.length - 1); menu(b, Object.keys(KH).map(k => ['', kn(k), () => doiK(i, k, B[i].x), B[i].t === k ? 'on' : ''])); },
  btk: (d, b) => { const i = +b.closest('.b').dataset.i; chup(); B[i].d = B[i].d ? 0 : 1; b.closest('.b').classList.toggle('done', !!B[i].d); b.classList.toggle('on', !!B[i].d); if (B[i].d) b.classList.add('moi'); b.setAttribute('aria-pressed', !!B[i].d); luuNgay(); },
  nblock: (d, b) => { const i = +b.closest('.b').dataset.i, x = B[i]; menu(b, [...(x.x ? [['task', V('Đưa vào danh sách việc', 'Add to tasks'), () => { add(x.x); toast(V('Đã thêm vào Việc', 'Added to Tasks')); }]] : []), ['copy', V('Nhân đôi', 'Duplicate'), () => { chup(); B.splice(i + 1, 0, { ...x }); ve(i + 1); luu(); }], null, ...['p', 'h1', 'h2', 'todo', 'ul', 'co'].map(k => ['', kn(k), () => doiK(i, k, x.x), x.t === k ? 'on' : '']), null, ['trash', V('Xoá khối', 'Delete block'), () => { chup(); B.splice(i, 1); if (!B.length) B.push({ t: 'p', x: '' }); ve(Math.max(0, i - 1)); luu(); }, 'd']]); },
  nmenu: (d, b) => { luuTrang(); const n = get(cur), id = cur; menu(b, [
    ['copy', V('Chép dạng Markdown', 'Copy as Markdown'), async () => { try { await navigator.clipboard.writeText(md(n)); toast(V('Đã chép', 'Copied')); } catch { toast(V('Trình duyệt không cho chép', 'Copy was blocked')); } }], ['install', V('Tải tệp .md', 'Download .md'), () => A.tai(((n.t || 'ghi-chu').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'ghi-chu') + '.md', md(n), 'text/markdown')], ['sheet', V('In hoặc lưu PDF', 'Print or save PDF'), () => print()], ['idea', V('Đổi màu trang', 'Change colour'), () => form(V('Màu trang', 'Page colour'), [['c', V('Màu', 'Colour'), n.c, 'c']], o => { sig = ''; put(id, o); })], ['copy', V('Nhân đôi trang', 'Duplicate page'), () => { const k = uid('nt'); put(k, { ...n, t: (n.t || '') + V(' (bản sao)', ' (copy)'), f: 0, at: Date.now() }); mo(k); }], null, ['trash', V('Xoá trang', 'Delete page'), () => { cur = null; shown = null; toast(V('Đã xoá trang', 'Page deleted'), del(id)); }, 'd']]); },
});

/* ---- kéo tay cầm để đổi chỗ khối ---- */
document.addEventListener('pointerdown', e => {
  const h = e.target.closest?.('.tay'); if (!h || e.button) return; const d = h.closest('.b'), i = +d.dataset.i, y0 = e.clientY; let v = null, to = i, keo = false;
  const mv = m => {
    if (!keo) { if (Math.abs(m.clientY - y0) < 5) return; keo = true; v = document.createElement('div'); v.className = 'vach'; $('#bl').append(v); d.classList.add('nhac'); }
    m.preventDefault?.(); if (m.clientY < 90) scrollBy(0, -10); else if (m.clientY > innerHeight - 90) scrollBy(0, 10); const L = $$('#bl .b'), W = $('#bl').getBoundingClientRect(); to = L.length; for (let k = 0; k < L.length; k++) { const r = L[k].getBoundingClientRect(); if (m.clientY < r.top + r.height / 2) { to = k; break; } } const r = L[Math.min(to, L.length - 1)].getBoundingClientRect(); v.style.transform = `translateY(${(to < L.length ? r.top : r.bottom) - W.top - 1}px)`; d.style.transform = `translateY(${m.clientY - y0}px)`;
  };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!keo) return; v.remove(); const stop = c => { c.stopPropagation(); c.preventDefault(); }; addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => removeEventListener('click', stop, true), 60); if (to !== i && to !== i + 1) { chup(); const [x] = B.splice(i, 1); B.splice(to > i ? to - 1 : to, 0, x); luu(); } ve(); };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});
