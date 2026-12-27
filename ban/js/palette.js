/* Tìm và mở nhanh: web, ghi chú, việc, lệnh. Ctrl K hoặc phím / */
import { $, esc, V, norm, kol, A, toast, store } from './util.js';
import { g } from './icons.js';
import { links } from './store.js';
import { ico, moWeb } from './webs.js';
import { pages, mo, moi } from './notes.js';
import { tasks, add, sua, moTa } from './tasks.js';
import { doc } from './parse.js';
import { anim, SP } from './motion.js';
import { isOpen } from './ui.js';

const P = $('#pal'); let R = [], n = 0;
const o = (i, c) => `<span class="ic sm" style="--k:${c}">${g(i)}</span>`;
const LENH = () => [
  [V('Màn hình chờ', 'Standby screen'), 'screen', () => A.act.cho()], [V('Ghim cửa sổ nổi', 'Floating window'), 'pip', () => A.act.pip()], [V('Đổi sáng tối', 'Switch light and dark'), 'moon', () => A.act.sangtoi({}, $('[data-a=sangtoi]'))], [V('Đổi sang tiếng Anh', 'Đổi sang tiếng Việt'), 'globe', () => A.act.ngonngu()],
  [V('Bắt đầu tập trung', 'Start focus'), 'play', () => A.act.foc()], [V('Lấy số liệu mới', 'Refresh numbers'), 'redo', () => A.act.taiso({ moi: 1 })], [V('Thêm web mới', 'Add a web'), 'plus', () => A.act.link({})], [V('Trang ghi chú mới', 'New note'), 'note', () => moi('')], [V('Sắp xếp bàn', 'Arrange the desk'), 'move', () => A.act.sua()], [V('Cài app lên máy', 'Install the app'), 'install', () => A.act.cai()], [V('Cài đặt', 'Settings'), 'gear', () => A.act.caidat()],
  ...[['ban', V('Mở Bàn', 'Go to Desk'), 'home'], ['so-lieu', V('Mở Số liệu', 'Go to Dashboard'), 'chart'], ['viec', V('Mở Việc', 'Go to Tasks'), 'task'], ['ghi-chu', V('Mở Ghi chú', 'Go to Notes'), 'note'], ['web', V('Mở Web của tôi', 'Go to My webs'), 'web']].map(([v, t, i]) => [t, i, () => { A.go(v); A.draw(); }]),
];
export function openPal() {
  if (isOpen()) return; $('#pq').value = ''; $('#pq').placeholder = V('Tìm web, ghi chú, việc hoặc gõ lệnh', 'Find webs, notes, tasks or commands'); P.showModal(); lap(); $('#pq').focus();
  anim(P, [{ transform: 'translateY(-14px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { sp: SP.nhanh });
}
/** Điểm khớp: đầu tên hơn giữa tên, tên hơn mô tả. */
const diem = (q, ten, phu = '') => { if (!q) return 1; const t = norm(ten), i = t.indexOf(q); if (i === 0) return 100; if (i > 0) return t[i - 1] === ' ' ? 80 : 50; const w = q.split(' ').filter(Boolean); if (w.length > 1 && w.every(x => t.includes(x))) return 45; const cai = t.split(/[^a-z0-9]+/).map(x => x[0]).join(''); if (q.length > 1 && cai.includes(q)) return 40; return norm(phu).includes(q) ? 12 : 0; };
function lap() {
  const v = $('#pq').value.trim(), q = norm(v), loc = (L, f, d, m) => L.map(x => [d(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, m).map(([p, x]) => ({ p, ...f(x) }));
  const w = loc(links().sort((a, b) => (b.at || 0) - (a.at || 0) || (b.f || 0) - (a.f || 0)), l => ({ i: ico(l, 'sm'), t: l.t, s: V('Mở web', 'Open'), go: () => moWeb(l) }), l => Math.max(diem(q, l.t, l.n + ' ' + l.g), diem(q, l.s || '')), q ? 7 : 6);
  const L = [w]; if (q) L.push(loc(pages(), x => ({ i: o('note', kol(x.c)), t: x.t || V('Chưa đặt tên', 'Untitled'), s: V('Ghi chú', 'Note'), go: () => mo(x.id) }), x => diem(q, x.t, (x.b || []).map(b => b.x).join(' ')), 5), loc(tasks().filter(t => t.st !== 2), t => ({ i: o('task', '#8059f5'), t: t.t, s: V('Việc', 'Task'), go: () => sua(t.id) }), t => diem(q, t.t), 4));
  L.push(loc(LENH(), c => ({ i: o(c[1], '#4c5673'), t: c[0], s: V('Lệnh', 'Command'), go: c[2] }), c => diem(q, c[0]), q ? 5 : 4));
  R = q ? L.flat().sort((a, b) => b.p - a.p) : L.flat();
  if (q) { const d = doc(v), m = moTa(d); R.push({ i: o('plus', '#12a87e'), t: V('Thêm việc: ', 'Add task: ') + d.t, s: m || V('Tạo mới', 'Create'), go: () => { add(v); toast(V('Đã thêm việc', 'Task added') + (m ? ': ' + m : '')); } }, { i: o('note', '#df9500'), t: V('Trang mới: ', 'New page: ') + v, s: V('Tạo mới', 'Create'), go: () => moi(v) }); }
  n = 0; ve();
}
function ve() { $('ul', P).innerHTML = R.map((r, i) => `<li role="option" id="pr${i}" data-i="${i}" aria-selected="${i === n}">${r.i}<span>${esc(r.t)}</span><small>${esc(r.s)}</small></li>`).join(''); $('#pq').setAttribute('aria-activedescendant', 'pr' + n); }
function chon(i) { $(`#pr${n}`)?.setAttribute('aria-selected', 'false'); n = (i + R.length) % R.length; const e = $(`#pr${n}`); e?.setAttribute('aria-selected', 'true'); e?.scrollIntoView({ block: 'nearest' }); $('#pq').setAttribute('aria-activedescendant', 'pr' + n); }
P.addEventListener('input', lap);
P.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); chon(n + (e.key === 'ArrowDown' ? 1 : -1)); } else if (e.key === 'Enter') { e.preventDefault(); const r = R[n]; P.close(); r?.go(); } });
P.addEventListener('pointermove', e => { const l = e.target.closest('li'); if (l && +l.dataset.i !== n) { $(`#pr${n}`)?.setAttribute('aria-selected', 'false'); n = +l.dataset.i; l.setAttribute('aria-selected', 'true'); } });
P.addEventListener('click', e => { const l = e.target.closest('li'); if (l) { P.close(); R[+l.dataset.i].go(); } else if (e.target === P) P.close(); });
A.act.pal = openPal;
