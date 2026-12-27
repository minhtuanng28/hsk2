/* Khởi động, thanh trên cùng, chuyển trang, phím tắt, cài đặt. */
import { $, $$, esc, V, A, morph, setLang, lang, store, hm, T, toast, MAY, ago } from './util.js';
import { g } from './icons.js';
import { motion, setMotion, calm, still, mayTat, anim, SP, slide, reveal } from './motion.js';
import * as S from './store.js';
import * as DL from './data.js';
import * as TK from './tasks.js';
import * as NT from './notes.js';
import * as WB from './webs.js';
import * as ST from './stats.js';
import * as BN from './board.js';
import { veTroi, troi } from './widgets.js';
import * as F from './focus.js';
import * as H from './han.js';
import { openPal } from './palette.js';
import { cho, veCho, dangCho, vePip, nhipPip, coPip } from './standby.js';
import { cai, coNut } from './install.js';
import { sheet, shut, isOpen, menu, dongMenu, form } from './ui.js';

const R = document.documentElement, TR = { ban: ['Bàn', 'Desk', 'home'], 'so-lieu': ['Số liệu', 'Dashboard', 'chart'], viec: ['Việc', 'Tasks', 'task'], 'ghi-chu': ['Ghi chú', 'Notes', 'note'], web: ['Web', 'Webs', 'web'] }, KEY = Object.keys(TR);
const VE = { ban: () => BN.ve(), 'so-lieu': () => ST.view($('#v-so-lieu')), viec: () => TK.view($('#v-viec')), 'ghi-chu': () => NT.view($('#v-ghi-chu')), web: () => WB.view($('#v-web')) };

/* ---- thanh trên cùng ---- */
const toi = () => R.hasAttribute('data-dk'), tinhToi = () => R.toggleAttribute('data-dk', R.dataset.t === 'dark' || (!R.dataset.t && matchMedia('(prefers-color-scheme:dark)').matches));
A.thanh = () => {
  const muc = c => KEY.map(k => `<a href="#${k}" ${k === A.view ? 'aria-current="page"' : ''} ${c ? 'tabindex="-1"' : ''}>${g(TR[k][2])}<span>${V(TR[k][0], TR[k][1])}</span></a>`).join('');
  morph($('.pill-items'), muc()); morph($('.pill-on'), muc(1)); $('.nav').setAttribute('aria-label', V('Các trang', 'Pages'));
  const ib = (a, i, t, x = '') => `<button class="ib" data-a="${a}" aria-label="${t}" title="${t}" ${x}>${g(i)}</button>`;
  morph($('.tools'), `${A.banMoi ? `<button class="btn p caibt" data-a="capnhat" data-key="cn" title="${V('Cập nhật bản mới', 'Update the app')}">${g('redo')}<span>${V('Cập nhật', 'Update')}</span></button>` : coNut() ? `<button class="btn p caibt" data-a="cai" data-key="cai">${g('install')}<span>${V('Cài app', 'Install')}</span></button>` : ''}${ib('pal', 'search', V('Tìm và mở nhanh', 'Search') + (MAY.mac ? ' (⌘K)' : ' (Ctrl K)'), 'data-key="pal"')}<button class="ib nn" data-a="ngonngu" data-key="nn" aria-label="${V('Đổi sang tiếng Anh', 'Đổi sang tiếng Việt')}" title="${V('Đổi sang tiếng Anh', 'Đổi sang tiếng Việt')}"><b>${lang === 'en' ? 'EN' : 'VI'}</b></button>${ib('sangtoi', toi() ? 'moon' : 'sun', V('Đổi sáng tối', 'Light or dark'), 'data-key="st"')}${ib('them', 'dots', V('Thêm', 'More'), 'data-key="them"')}`);
  requestAnimationFrame(() => slide($('.nav'), KEY.indexOf(A.view), !A.xong));
};
A.syncUI = () => { const e = $('#luu'), t = S.syncText(), x = S.sync.st; $$('.logo i').forEach(i => i.className = 'tt0 ' + x); if (e && e.textContent !== t) e.textContent = t; $$('[data-sync]').forEach(i => i.textContent = t); };

/* ---- chuyển trang ---- */
A.go = v => { if (!TR[v]) v = 'ban'; if (location.hash.slice(1) !== v) history.pushState(null, '', '#' + v); doi(v); };
function doi(v) {
  if (!TR[v]) v = 'ban'; if (v === A.view && A.xong) return; NT.luuTrang(); dongMenu(); const cu = KEY.indexOf(A.view), moi = KEY.indexOf(v); A.view = v; KEY.forEach(k => { $('#v-' + k).hidden = k !== v; }); if (BN.dangSua() && v !== 'ban') BN.suaBan(false);
  document.title = (v === 'ban' ? '' : V(TR[v][0], TR[v][1]) + ' · ') + 'Bàn Mintun'; scrollTo(0, 0); $$('.nav a').forEach(a => { a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); slide($('.nav'), moi, !A.xong);
  if (A.xong) { A.draw(); if (!calm()) anim($('#v-' + v), [{ opacity: 0, transform: `translateX(${moi > cu ? 22 : -22}px)` }, { opacity: 1, transform: 'none' }], { sp: SP.em, fill: 'none' }); }
}
addEventListener('popstate', () => doi(location.hash.slice(1) || 'ban')); addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TR[h]) doi(h); });
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || a.dataset.a) return; const h = a.getAttribute('href').slice(1); if (TR[h]) { e.preventDefault(); A.go(h); } });

/* ---- vẽ lại: gom nhiều thay đổi trong một khung hình ---- */
let hen = 0; const veNgay = () => { hen = 0; if (A.giu) return; try { VE[A.view](); } catch (e) { console.error(e); } if (dangCho()) veCho(); vePip(); };
A.draw = () => { if (!A.xong || A.giu) return; if (BN.dangVao()) { clearTimeout(A.doi); A.doi = setTimeout(A.draw, 120); return; } veNgay(); };
A.ready = () => { const d = DL.D, n = Date.now(); if (DL.tramUrl() && n - d.at > 4 * 6e4 && n - (d.thu || 0) > 6e4) DL.tai(); };

/* ---- bấm nút ---- */
document.addEventListener('click', e => { const b = e.target.closest?.('[data-a]'); if (!b || !A.act[b.dataset.a]) return; if (b.tagName === 'A') e.preventDefault(); A.act[b.dataset.a](b.dataset, b, e); });
document.addEventListener('keydown', e => {
  if (!A.xong) return;
  const go = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable, z = e.ctrlKey || e.metaKey;
  if (z && e.key.toLowerCase() === 'k' && !e.shiftKey && !e.altKey) { e.preventDefault(); return openPal(); } if (e.key === 'Escape') { if (dangCho()) return cho(false); if (BN.dangSua() && !isOpen()) return BN.suaBan(false); } if (go || z || e.altKey || isOpen() || dangCho()) return;
  if (e.key === '/') { e.preventDefault(); openPal(); } else if (/^[1-5]$/.test(e.key)) A.go(KEY[+e.key - 1]); else if (e.key === 'n') { e.preventDefault(); TK.sua(null, {}); } else if (e.key === 'g') { e.preventDefault(); NT.moi(''); } else if (e.key === 'd') A.act.sangtoi({}, $('[data-a=sangtoi]')); else if (e.key === 'f') A.act.cho(); else if (e.key === '?') A.act.phim();
});
export function mauNen() { const c = toi() ? '#0b0e18' : '#e9edf6'; let m = $('meta[name=theme-color]'); m.content = c; }
A.tai = (ten, noi, kieu = 'application/json') => { const u = URL.createObjectURL(new Blob([noi], { type: kieu })), a = document.createElement('a'); a.href = u; a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
const nen = t => { t ? R.dataset.t = t : delete R.dataset.t; store.set('ban-nen', t || ''); tinhToi(); mauNen(); A.thanh(); };
Object.assign(A.act, {
  sangtoi: (d, b) => reveal(b, () => nen(toi() ? 'light' : 'dark')),
  ngonngu: () => { const l = lang === 'en' ? 'vi' : 'en'; setLang(l); store.set('ban-tieng', l); A.thanh(); A.syncUI(); DL.quenSo(); $('#thanhsua').innerHTML = thanhSua(); A.draw(); toast(l === 'en' ? 'Now in English' : 'Đã chuyển sang tiếng Việt'); },
  them: (d, b) => menu(b, [['move', V('Sắp xếp bàn', 'Arrange the desk'), () => A.act.sua()], ['screen', V('Màn hình chờ', 'Standby screen'), () => cho(true)], ['pip', V('Ghim cửa sổ nổi', 'Floating window'), () => A.act.pip()], null, ['install', V('Cài app lên máy', 'Install the app'), cai], ['task', V('Phím tắt', 'Keyboard shortcuts'), () => A.act.phim()], ['gear', V('Cài đặt', 'Settings'), () => A.act.caidat()]]),
  phim: () => sheet({ t: V('Phím tắt', 'Keyboard shortcuts'), html: `<dl class="ph0">${[[MAY.mac ? '⌘ K' : 'Ctrl K', V('Tìm và mở nhanh', 'Search and open')], ['1 – 5', V('Chuyển trang', 'Switch pages')], ['N', V('Thêm việc', 'New task')], ['G', V('Trang ghi chú mới', 'New note')], ['D', V('Đổi sáng tối', 'Light or dark')], ['F', V('Màn hình chờ', 'Standby screen')], ['Esc', V('Thoát', 'Close')]].map(([k, t]) => `<div><dt><kbd>${k}</kbd></dt><dd>${t}</dd></div>`).join('')}</dl>` }),
  dangnhap: () => dangNhap(), tram: () => noiTram(), caidat: () => caiDat(),
  capnhat: () => { if (!A.banMoi) return; S.flushNow(); A.banMoi.postMessage('moi'); setTimeout(() => location.reload(), 350); },
});

/* ---- cài đặt ---- */
const seg = (n, v, L) => `<div class="seg">${L.map(([a, t]) => `<button type="button" data-x="${n}" data-v="${a}" aria-pressed="${v === a}">${t}</button>`).join('')}</div>`;
function caiDat() {
  const ve = () => { const u = S.sync.user, t = DL.D.st, noi = DL.tramUrl(); return `<h3>${V('Giao diện', 'Appearance')}</h3>${seg('nen', R.dataset.t || '', [['', V('Theo máy', 'Auto')], ['light', V('Sáng', 'Light')], ['dark', V('Tối', 'Dark')]])}<h3>${V('Ngôn ngữ', 'Language')}</h3>${seg('tieng', lang, [['vi', 'Tiếng Việt'], ['en', 'English']])}<h3>${V('Chuyển động', 'Motion')}</h3>${seg('cd', motion.mode, [['', V('Theo máy', 'Auto')], ['day', V('Đầy đủ', 'Full')], ['nhe', V('Nhẹ', 'Gentle')]])}${mayTat() ? `<p class="gc">${still() ? V('Máy này đang tắt hiệu ứng nên app chạy bản tĩnh. Chọn Đầy đủ để bật riêng cho app.', 'This device turns animation off, so the app stays still. Choose Full to turn it on for this app.') : V('Máy này đang tắt hiệu ứng, app chạy theo lựa chọn của bạn.', 'This device turns animation off. The app follows your choice here.')}</p>` : ''}
<h3>${V('Tài khoản', 'Account')}</h3><div class="ro"><div><b>${u ? esc(u.name || u.email) : S.demo ? V('Bản chạy thử', 'Demo') : V('Chưa đăng nhập', 'Signed out')}</b><p data-sync>${esc(S.syncText())}</p></div>${S.demo ? '' : `<button type="button" class="btn sm" data-x="${u ? 'ra' : 'vao'}">${u ? V('Đăng xuất', 'Sign out') : V('Đăng nhập', 'Sign in')}</button>`}</div>
<div class="ro"><div><b>${V('Trạm số liệu', 'Data station')}</b><p>${noi ? (t === 'ok' || t === 'cu' ? V('Đã nối, số mới nhất ', 'Connected, last numbers ') + ago(DL.D.k?.luc).toLowerCase() : t === 'dang' ? V('Đang lấy số', 'Loading') : t === 'loi' ? DL.loiText() : V('Đã nối', 'Connected')) : S.demo ? V('Số liệu mẫu', 'Sample numbers') : V('Chưa nối', 'Not connected')}</p></div>${S.demo ? '' : `<button type="button" class="btn sm" data-x="tram">${noi ? V('Đổi', 'Change') : V('Nối', 'Connect')}</button>`}</div>
<div class="ro"><div><b>${V('Thông báo nhắc việc', 'Task reminders')}</b><p>${TK.quyenBao() === 'granted' ? V('Đang bật. App nhắc khi đang mở.', 'On. Reminds you while the app is open.') : TK.quyenBao() === 'denied' ? V('Trình duyệt đang chặn, hãy mở lại trong cài đặt trang.', 'Blocked by the browser.') : TK.quyenBao() === 'khong' ? V('Máy này cần cài app ra màn hình chính trước.', 'Install the app to the Home Screen first.') : V('Chưa bật', 'Off')}</p></div>${TK.quyenBao() === 'default' ? `<button type="button" class="btn sm" data-x="bao">${V('Bật', 'Turn on')}</button>` : ''}</div>
<h3>${V('Sao lưu', 'Backup')}</h3><div class="hang"><button type="button" class="btn" data-x="xuat">${g('install')}${V('Tải bản sao lưu', 'Download backup')}</button><button type="button" class="btn" data-x="nhap">${g('redo')}${V('Khôi phục từ tệp', 'Restore from file')}</button></div><p class="gc">${V('Bản ', 'Version ')}${window.BAN_V || '1'}</p>`; };
  const s = sheet({ t: V('Cài đặt', 'Settings'), html: ve(), on(x, b) {
    const v = b.dataset.v, lai = () => { $('.db', s).innerHTML = ve(); $('.dh h2', s).textContent = V('Cài đặt', 'Settings'); };
    if (x === 'nen') { reveal(b, () => { nen(v); lai(); }); } else if (x === 'tieng') { if (v !== lang) A.act.ngonngu(); lai(); } else if (x === 'cd') { setMotion(v); lai(); } else if (x === 'vao') { dangNhap(); } else if (x === 'tram') noiTram(); else if (x === 'bao') TK.xinBao().then(lai);
    else if (x === 'ra') { if (S.dirty()) S.flushNow(); shut(); S.signOut(); }
    else if (x === 'xuat') { A.tai('ban-mintun-' + T() + '.json', JSON.stringify(S.dump(), null, 1)); toast(V('Đã tải bản sao lưu', 'Backup downloaded')); } else if (x === 'nhap') $('#tep').click();
  } });
}
$('#tep').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const cu = S.dump(), n = S.restore(JSON.parse(await f.text())); if (!n) throw 0; shut(); toast(V(`Đã khôi phục ${n} mục`, `${n} items restored`), () => S.restore(cu)); } catch { toast(V('Tệp này không phải bản sao lưu của Bàn Mintun', 'This is not a Bàn Mintun backup')); } };
/* ---- cửa vào: chưa đăng nhập đúng tài khoản thì không vẽ gì phía sau ---- */
const LOI = { 'auth/too-many-requests': ['Thử quá nhiều lần, đợi vài phút', 'Too many attempts, wait a few minutes'], 'auth/network-request-failed': ['Mất mạng, thử lại sau', 'No connection, try again later'], offline: ['Mất mạng, thử lại sau', 'No connection, try again later'] };
const loiVao = e => (LOI[e.code] ? V(...LOI[e.code]) : V('Chưa đăng nhập được: ', 'Could not sign in: ') + (e.code || e.message || ''));
const vaoGoogle = async () => (await import('./cloud.js')).google();
function dangNhap() { vaoGoogle().catch(e => toast(loiVao(e))); }
function cua() {
  const e = $('#cua'); let loi = '';
  const ve = () => { const { st, msg } = S.sync, la = st === 'la', kt = st === 'wait' || st === 'local' || st === 'ok', off = st === 'off' || st === 'cam';
    morph(e, `<div class="cua-t"><img src="img/${la ? 'bat-ngo' : off ? 'nghi' : 'cuoi'}.webp" alt="" width="130" height="171"><h1>Bàn Mintun</h1><p>${la ? V(`Tài khoản <b>${esc(msg)}</b> không vào được bàn này.`, `<b>${esc(msg)}</b> cannot open this desk.`) : off ? V('Chưa nối được tài khoản. Kiểm tra mạng rồi thử lại.', 'Could not reach your account. Check your connection and try again.') : kt ? V('Đang kiểm tra đăng nhập…', 'Checking your sign-in…') : V('Bàn làm việc riêng. Đăng nhập đúng Gmail của chủ để vào.', 'A private desk. Sign in with the owner’s Gmail.')}</p>${kt ? '' : off ? `<button class="btn p" data-cv="lai">${V('Thử lại', 'Try again')}</button>` : `<button class="btn p" data-cv="gg">${la ? V('Đổi tài khoản Google', 'Switch Google account') : V('Đăng nhập bằng Google', 'Sign in with Google')}</button>`}<p class="ld" role="alert">${esc(loi)}</p></div>`); };
  e.onclick = v => { const b = v.target.closest('[data-cv]'); if (!b) return; if (b.dataset.cv === 'lai') return location.reload(); loi = ''; ve(); vaoGoogle().catch(x => { loi = loiVao(x); ve(); }); };
  return new Promise(xong => { const ui = A.syncUI; A.syncUI = ve; A.moCua = () => { A.moCua = null; A.syncUI = ui; delete R.dataset.cua; e.replaceChildren(); xong(); }; ve(); S.connect(); });
}
function noiTram() { form(V('Nối Trạm số liệu', 'Connect the data station'), [['u', V('Địa chỉ Trạm (Apps Script)', 'Station address (Apps Script)'), S.cfg().tram || '', '', 'inputmode="url" placeholder="https://script.google.com/macros/s/…/exec"']], o => { S.setCfg({ tram: o.u.trim() }); toast(o.u.trim() ? V('Đã nối, đang lấy số', 'Connected, loading') : V('Đã ngắt Trạm số liệu', 'Station disconnected')); S.flushNow(); DL.tai(true); }, null, { check(v, f) { const u = v.u.trim(), ok = !u || /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u), i = f.elements.u; i.setCustomValidity(ok ? '' : V('Địa chỉ phải có dạng https://script.google.com/macros/s/…/exec', 'It must look like https://script.google.com/macros/s/…/exec')); if (!ok) i.reportValidity(); i.oninput = () => i.setCustomValidity(''); return ok; } }); }
const thanhSua = () => `<p>${matchMedia('(pointer:coarse)').matches ? V('Kéo ô sáu chấm để đổi chỗ, kéo góc dưới để đổi cỡ.', 'Drag the six dots to move, the corner to resize.') : V('Kéo thẻ để đổi chỗ, kéo góc dưới để đổi cỡ.', 'Drag a card to move it, drag its corner to resize.')}</p><div><button class="btn" data-a="themthe">${g('plus')}${V('Thẻ ẩn', 'Hidden')}</button><button class="btn" data-a="gon">${V('Xếp gọn', 'Tidy')}</button><button class="btn" data-a="macdinh">${V('Mặc định', 'Default')}</button><button class="btn p" data-a="suaxong">${V('Xong', 'Done')}</button></div>`;

/* ---- nhịp mỗi giây, mỗi phút ---- */
let phut = '', ngayNay = T();
function nhip() {
  const chay = F.nhip(); if (chay) document.title = F.ms(F.con()) + ' · Bàn Mintun'; else if (nhip.cu) doiTen(); nhip.cu = chay; nhipPip(); const m = hm(); if (m === phut) return; phut = m;
  TK.nhacGio(); veTroi(); if (T() !== ngayNay) { ngayNay = T(); DL.quenSo(); A.draw(); DL.tai(); } else if (!document.hidden) A.draw(); troi(() => { veTroi(); veCho(); });
}
const doiTen = () => { document.title = (A.view === 'ban' ? '' : V(TR[A.view][0], TR[A.view][1]) + ' · ') + 'Bàn Mintun'; };
document.addEventListener('visibilitychange', () => { R.classList.toggle('khuat', document.hidden); if (!document.hidden) { phut = ''; nhip(); } });

let ngh = 0; const thuc = () => { if (R.classList.contains('nghi')) R.classList.remove('nghi'); clearTimeout(ngh); ngh = setTimeout(() => R.classList.add('nghi'), 60e3); };
['pointermove', 'pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, thuc, { passive: true, capture: true }));

/* ---- có bản mới mà app đang ở nền: tự cập nhật nếu không dở việc gì ---- */
const tuCapNhat = () => { if (A.banMoi && document.hidden && !isOpen() && !dangCho() && !coPip() && !F.F.end && A.view !== 'ghi-chu' && !BN.dangSua()) A.act.capnhat(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) setTimeout(tuCapNhat, 20e3); });

/* ---- chạy ---- */
(async () => {
  S.open(); tinhToi(); if (S.daVao()) delete R.dataset.cua; else { mauNen(); R.dataset.cua = ''; await cua(); } DL.moKho(); if (S.demo) (await import('./demo.js')).napDemo(); const h = location.hash.slice(1), q = new URLSearchParams(location.search);
  A.view = TR[h] ? h : 'ban'; KEY.forEach(k => { $('#v-' + k).hidden = k !== A.view; }); $('#thanhsua').innerHTML = thanhSua(); mauNen(); A.thanh(); A.syncUI();
  try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 700))]); } catch { }
  A.xong = 1; veNgay(); R.classList.add('san'); requestAnimationFrame(() => slide($('.nav'), KEY.indexOf(A.view), true));
  const cuoi = store.get('ban-mo', 0), dai = q.has('vao') || Date.now() - cuoi > 5 * 36e5; store.set('ban-mo', Date.now()); if (A.view === 'ban') BN.vaoMan(dai && !calm());
  // máy tắt hiệu ứng: mời bật riêng cho app, tối đa ba lần mở
  const moiCd = store.get('ban-cdh', 0); if (still() && moiCd < 3) setTimeout(() => { store.set('ban-cdh', moiCd + 1); toast(V('Máy đang tắt hiệu ứng nên app chạy bản tĩnh', 'This device turns animation off'), () => { setMotion('day'); if (A.view === 'ban') BN.dienLai(); }, V('Bật chuyển động', 'Turn on motion')); }, 1800);
  nhip(); setInterval(nhip, 1000); thuc(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { tinhToi(); mauNen(); A.thanh(); });
  const lam = v => ({ viec: () => TK.sua(null, {}), 'ghi-chu': () => NT.moi(''), tim: openPal })[v]?.(), viec = q.get('lam'), dauTien = location.href; if (viec) { history.replaceState(null, '', location.pathname + (S.demo ? '?demo' : '') + location.hash); setTimeout(lam, 350, viec); }
  // bấm lại biểu tượng app: đưa cửa sổ đang mở lên trước, không tải lại
  window.launchQueue?.setConsumer(p => { if (!p.targetURL || p.targetURL === dauTien) return; const u = new URL(p.targetURL), v = u.hash.slice(1); if (TR[v]) A.go(v); const l = u.searchParams.get('lam'); if (l) { shut(); setTimeout(lam, 200, l); } });
  const nghi = window.requestIdleCallback || (f => setTimeout(f, 200)), cho0 = () => (BN.dangVao() ? setTimeout(cho0, 150) : nghi(() => { S.connect(); H.nap(); ST.khoiDong(); troi(() => { veTroi(); veCho(); }); if (DL.tramUrl()) DL.D.st = DL.D.k ? 'cu' : 'cho'; })); cho0();
  if ('serviceWorker' in navigator && !S.demo && (location.protocol === 'https:' || q.has('sw'))) navigator.serviceWorker.register('sw.js').then(r => {
    // chỉ mời cập nhật khi app này đã có bản cũ trên máy; lần cài đầu thì im lặng
    // nút Cập nhật nằm lại trên thanh đầu; app để nền mà không dở việc gì thì tự cập nhật
    const moi = w => { A.banMoi = w; A.thanh(); if (document.hidden) return tuCapNhat(); toast(V('Có bản mới của Bàn Mintun', 'A new version is ready'), A.act.capnhat, V('Cập nhật', 'Update')); };
    if (r.waiting && r.active) moi(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing, cu = r.active; w?.addEventListener('statechange', () => { if (w.state === 'installed' && cu) moi(w); }); }); setInterval(() => r.update().catch(() => { }), 36e5);
  }).catch(() => { });
})();
window.BAN = { A, S, DL };
