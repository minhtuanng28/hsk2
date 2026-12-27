/* Web của tôi: mọi đường dẫn đã tạo, xếp theo nhóm. */
import { $, esc, uid, V, norm, okUrl, kol, COL, morph, A, toast, sn } from './util.js';
import { g, P, CHON } from './icons.js';
import { get, put, del, links } from './store.js';
import { form, menu } from './ui.js';

const NH = { 'Học viện': 'Academy', 'Công việc': 'Work', 'Sáng tạo': 'Creative', 'Nguồn': 'Sources', 'Khác': 'Other' };
export const nhomT = n => V(n === 'Nguồn' ? 'Nguồn và dữ liệu' : n, NH[n] || n);
export const nhom = () => [...new Set(links().map(l => l.g || 'Khác'))];
export const ico = (l, c = '') => `<span class="ic ${c}" style="--k:${kol(l.c)}">${P[l.i] ? g(l.i) : esc((l.t || '?')[0].toUpperCase())}</span>`;
export const a = (l, c, i, x = '') => `<a class="${c}" href="${esc(okUrl(l.u) || '#')}" target="_blank" rel="noopener" data-ln="${esc(l.id)}" ${x}>${i}</a>`;
/** Nhớ web vừa mở để lần sau đưa lên trước. */
document.addEventListener('click', e => { const l = e.target.closest?.('[data-ln]'); if (!l) return; const id = l.dataset.ln, x = get(id); if (x) setTimeout(() => put(id, { at: Date.now(), x: (x.x || 0) + 1 }, true), 60); });
export const moWeb = l => { const e = document.createElement('a'); e.href = okUrl(l.u) || '#'; e.target = '_blank'; e.rel = 'noopener'; e.dataset.ln = l.id; document.body.append(e); e.click(); e.remove(); };

let q = '';
export function view(el) {
  const k = norm(q), L = links().filter(l => norm([l.t, l.s, l.n, l.g, nhomT(l.g)].join(' ')).includes(k)), S = [...new Set(L.map(l => l.g || 'Khác'))];
  morph(el, `<div class="hd"><div><h1>${V('Web của tôi', 'My webs')}</h1><p>${V(`${links().length} đường dẫn`, `${sn(links().length, 'link')}`)}</p></div><label class="sr">${g('search')}<input id="wq" placeholder="${V('Tìm trong web của tôi', 'Search my webs')}" aria-label="${V('Tìm web', 'Search')}" autocomplete="off"></label><button class="btn p" data-a="link">${g('plus')}${V('Thêm web', 'Add a web')}</button></div>
${S.map(s => `<section data-key="${esc(s)}"><h2 class="gt">${esc(nhomT(s))}</h2><div class="wl">${L.filter(l => (l.g || 'Khác') === s).map(l => `<div class="w" data-key="${esc(l.id)}">${ico(l)}${a(l, '', `<b>${esc(l.t)}</b><p>${esc(l.n)}</p>`)}<button class="ib sm x ${l.f ? 'on' : ''}" data-a="fav" data-id="${esc(l.id)}" aria-pressed="${!!l.f}" aria-label="${V('Ghim', 'Pin')} ${esc(l.t)}">${g('star')}</button><button class="ib sm x" data-a="wmenu" data-id="${esc(l.id)}" aria-label="${V('Lựa chọn cho', 'Options for')} ${esc(l.t)}">${g('dots')}</button></div>`).join('')}</div></section>`).join('') || `<p class="em to">${V('Không có web nào khớp.', 'Nothing matches.')}</p>`}`);
}
document.addEventListener('input', e => { if (e.target.id === 'wq') { q = e.target.value; view($('#v-web')); } });
Object.assign(A.act, {
  fav: d => put(d.id, { f: get(d.id).f ? 0 : 1 }),
  wmenu: (d, b) => { const l = get(d.id); if (!l) return; menu(b, [['ext', V('Mở', 'Open'), () => moWeb({ id: d.id, ...l })], ['copy', V('Chép đường dẫn', 'Copy link'), async () => { try { await navigator.clipboard.writeText(l.u); toast(V('Đã chép đường dẫn', 'Link copied')); } catch { toast(V('Trình duyệt không cho chép', 'Copy was blocked')); } }], ['gear', V('Sửa', 'Edit'), () => A.act.link(d)], ['go', V('Đưa lên đầu nhóm', 'Move to top'), () => put(d.id, { o: Math.min(...links().filter(x => x.g === l.g).map(x => x.o ?? 0)) - 1 })], null, ['trash', V('Xoá', 'Delete'), () => toast(V('Đã xoá web', 'Web deleted'), del(d.id)), 'd']]); },
  link: d => {
    const l = d?.id ? get(d.id) : { t: '', u: '', g: d?.g || 'Học viện', c: COL[links().length % 7], i: 'link', n: '', s: '' }, S = [...new Set(['Học viện', 'Công việc', 'Sáng tạo', 'Nguồn', ...nhom(), 'Khác'])];
    form(d?.id ? V('Sửa web', 'Edit web') : V('Thêm web', 'Add a web'), [['u', V('Đường dẫn', 'Address'), l.u, 'text', 'required inputmode="url" placeholder="https://"'], ['t', V('Tên', 'Name'), l.t, '', 'required maxlength="80"', 'nua'], ['s', V('Tên ngắn', 'Short name'), l.s || '', '', `maxlength="24" placeholder="${V('Hiện dưới biểu tượng', 'Shown under the icon')}"`, 'nua'], ['n', V('Mô tả', 'Description'), l.n || '', '', 'maxlength="160"'], ['g', V('Nhóm', 'Group'), l.g, '', 'list="nhomL" maxlength="30"'], ['i', V('Biểu tượng', 'Icon'), l.i, 'i', CHON], ['c', V('Màu', 'Colour'), l.c, 'c']], o => {
      const v = { ...o, u: sua(o.u), g: o.g.trim() || 'Khác' }; d?.id ? put(d.id, v) : (put(uid('ln'), { k: 'ln', o: Date.now(), ...v }), toast(V('Đã thêm web', 'Web added')));
    }, d?.id && (() => toast(V('Đã xoá web', 'Web deleted'), del(d.id))), { check(v, f) { const ok = okUrl(sua(v.u)), i = f.elements.u; i.setCustomValidity(ok ? '' : V('Đường dẫn chưa đúng, ví dụ https://trang.vn', 'Not a valid address, e.g. https://site.com')); if (!ok) i.reportValidity(); i.oninput = () => i.setCustomValidity(''); return ok; } });
    const dl = document.createElement('datalist'); dl.id = 'nhomL'; S.forEach(s => { const o = document.createElement('option'); o.value = s; dl.append(o); }); $('#dlg form').append(dl);
  },
});
const sua = u => { u = u.trim(); return u && !/^https?:\/\//i.test(u) && /^[\w-]+(\.[\w-]+)+/.test(u) ? 'https://' + u : u; };
