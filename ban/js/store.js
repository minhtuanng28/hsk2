/* Kho dữ liệu. Mỗi mục là một "doc" nhỏ {k:loại,…}. Ghi vào máy trước cho nhanh, rồi gom lại lưu lên tài khoản.
   Loại: ln web · tk việc · nt ghi chú · hb thói quen · dy số liệu trong ngày · cfg cài đặt · memo giấy nhớ. */
import { store, T, V, A } from './util.js';

const LK = 'ban-mintun-2';
export const demo = new URLSearchParams(location.search).has('demo') && /^(localhost|127\.0\.0\.1)$/.test(location.hostname);   // chạy thử, chỉ trên máy đang sửa mã
let base = {}, pend = {}, uidNow = null, link = null, ft = 0, busy = false, wait = 0, flushed = [];
export const sync = { st: 'local', msg: '', user: null };

/* ---- web mặc định cho người chưa đăng nhập: chỉ các trang đã công khai ---- */
const HV = 'https://minhtuanng28.github.io/hsk2/', TV = 'https://minhtuanng28.github.io/';
const MAU = [
  ['01', 'Học viện', 'Học viện 3D', '', HV + 'academy/', 'Thế giới 3D gom phòng MKT, CRM, kế hoạch, Pomodoro', 'school', 0, 1],
  ['02', 'Học viện', 'Tiếng Trung HSK 1–4', 'Tiếng Trung', HV, 'Flashcard, bài khoá, chạy offline', 'han', 2, 1],
  ['03', 'Học viện', 'Business English B2+', 'English', HV + 'en.html', 'BĐS, marketing, tài chính, kinh tế', 'en', 4],
  ['04', 'Học viện', 'Thị trấn Hán ngữ', 'Thị trấn', HV + 'the-gioi/', 'Phố 3D nhập vai theo bài khoá', 'town', 1],
  ['05', 'Học viện', 'Đêm tuyết 雪夜', 'Đêm tuyết', HV + 'the-gioi/dem-tuyet.html', 'Làng mùa đông, 8 nhân vật, 8 tình huống', 'snow', 4],
  ['06', 'Học viện', 'Ngân hàng Mintun', 'Ngân hàng', HV + 'finance/', 'Tài chính cá nhân', 'bank', 6],
  ['07', 'Học viện', 'Sức khoẻ', '', HV + 'health/', 'Google Health và Bác sĩ AI', 'heart', 5],
  ['08', 'Học viện', 'Nhịp sống 2027', 'Nhịp sống', HV + 'nhip/', 'Kế hoạch ngày, lịch tuần, thói quen, mục tiêu năm', 'sun', 3],
  ['09', 'Học viện', 'Tủ kiến thức', '', HV + 'tu/', 'Tủ 300 ngăn và tủ 1000 ngăn', 'drawer', 2],
  ['10', 'Học viện', 'Việc hôm nay', '', HV + 'note/', 'Ghi chú việc hằng ngày của Học viện', 'task', 1],
  ['17', 'Sáng tạo', 'Tin → Video', '', TV + 'tin-video/', 'Link báo hoặc repo thành video 9:16', 'film', 5, 1],
  ['18', 'Sáng tạo', 'Dựng lời nói', '', TV + 'tin-video/loi-noi/', 'Clip nói trước camera thành video chữ động', 'mic', 3],
  ['19', 'Sáng tạo', 'Repo Crush', '', TV + 'repocrush/', 'Trang link repo cho kênh video', 'star', 6],
  ['20', 'Sáng tạo', 'Minh Tuấn Portfolio', 'Portfolio', TV, 'Trang gửi khách và đối tác', 'user', 0],
  ['21', 'Sáng tạo', 'Giọng Quê HR', '', TV + 'giong-que-hr/', 'Email tin xấu theo giọng các miền', 'en', 1],
  ['23', 'Nguồn', 'GitHub', '', 'https://github.com/minhtuanng28?tab=repositories', 'Toàn bộ repo của minhtuanng28', 'code', 7],
];
import { COL } from './util.js';
export function seed() {
  const o = {}; MAU.forEach((m, i) => o['ln-' + m[0]] = { k: 'ln', o: i, g: m[1], t: m[2], s: m[3], u: m[4], n: m[5], i: m[6], c: COL[m[7]], f: m[8] || 0 });
  [['Ôn từ tiếng Trung', 2], ['Bơi hoặc chạy bộ', 4], ['Học Marketing AI', 3]].forEach(([t, c], i) => o['hb-' + (i + 1)] = { k: 'hb', o: i, t, c: COL[c], log: {} });
  return o;
}

/* ---- đọc, ghi ---- */
const keep = () => {
  if (demo) return;
  const cu = store.get(LK, null) || {}, p = cu.u === uidNow ? { ...cu.p } : {};
  flushed.forEach(id => delete p[id]); flushed = []; Object.assign(p, pend);
  if (!store.set(LK, { u: uidNow, b: base, p })) sync.full = true;
};
export const get = id => (pend[id] === null ? null : pend[id] ? { ...base[id], ...pend[id] } : base[id] || null);
export const all = k => { const S = new Set([...Object.keys(base), ...Object.keys(pend)]), L = []; for (const id of S) { const v = get(id); if (v && v.k === k) L.push({ id, ...v }); } return L; };
export const put = (id, o, slow) => { pend[id] = { ...(pend[id] || (pend[id] === null ? {} : null)), ...o }; keep(); A.draw(); later(slow ? 1600 : 700); };
export const del = id => { const old = get(id); pend[id] = null; keep(); A.draw(); later(700); return () => put(id, old); };
const later = ms => { clearTimeout(ft); ft = setTimeout(flush, ms); };
export const flushNow = () => { clearTimeout(ft); return flush(); };
export const dirty = () => Object.keys(pend).length;

async function flush() {
  if (demo) { for (const id in pend) pend[id] === null ? delete base[id] : base[id] = { ...base[id], ...pend[id] }; pend = {}; return; }
  if (!link || busy || !dirty()) return; busy = true; const L = { ...pend };
  try {
    await link.write(L);
    for (const id in L) { if (L[id] === null) delete base[id]; else base[id] = { ...base[id], ...L[id] }; if (pend[id] === L[id]) { delete pend[id]; flushed.push(id); } }
    keep(); wait = 0; state('ok');
  } catch (e) { const cam = e?.code === 'permission-denied'; wait = cam ? 600 : Math.min(60, (wait || 2) * 2); state(e?.code === 'qua-day' ? 'full' : cam ? 'cam' : 'off', e?.code || ''); setTimeout(flush, wait * 1000); }
  busy = false; if (dirty() && !wait) later(300);
}
function state(st, msg = '') { if (sync.st === st && sync.msg === msg) return; sync.st = st; sync.msg = msg; A.syncUI?.(); A.draw(); }
export const syncText = () => ({
  ok: V('Đã lưu lên tài khoản', 'Saved to your account'), wait: V('Đang nối tài khoản…', 'Connecting to your account…'), local: V('Đang lưu trên máy này', 'Saved on this device only'),
  out: V('Chưa đăng nhập', 'Signed out'), la: V('Tài khoản này không vào được', 'This account has no access'), off: V('Mất kết nối, đang giữ trên máy này', 'Offline, kept on this device'), cam: V('Tài khoản chưa cho app này lưu, đang giữ trên máy này', 'Your account does not accept this data yet, kept on this device'),
  full: V('Dữ liệu trên tài khoản đã đầy, hãy xoá bớt ghi chú dài', 'Your account storage is full, delete some long notes'), demo: V('Bản chạy thử, không lưu gì', 'Demo, nothing is saved'),
})[sync.st] || '';

/* ---- mở app ---- */
export function open() {
  if (demo) { sync.st = 'demo'; return; }
  const j = store.get(LK, null);
  if (j) { base = j.b || {}; pend = j.p || {}; uidNow = j.u || null; }
  if (!Object.keys(base).length && !dirty()) base = seed();
  addEventListener('storage', e => { if (e.key !== LK || !e.newValue) return; try { const n = JSON.parse(e.newValue); if (n.u !== uidNow) return location.reload(); if (sync.st !== 'ok') { base = n.b || base; pend = { ...n.p, ...pend }; A.draw(); } } catch { } });
  addEventListener('online', () => { wait = 0; flush(); });
  addEventListener('pagehide', () => { if (dirty()) flush(); });
}
/** Máy này đã đăng nhập đúng tài khoản chủ (lần này hoặc lần trước). */
export const daVao = () => demo || !!uidNow;
export const fill = S => { base = S; pend = {}; };                       // bản chạy thử nạp dữ liệu mẫu

let noi = false;
export async function connect() {
  if (demo || noi) return; noi = true; state('wait');
  const slow = setTimeout(() => { if (sync.st === 'wait') state('off'); }, 9000);
  try {
    const C = await import('./cloud.js');
    await C.start({
      user(u) {
        clearTimeout(slow); sync.user = u ? { email: u.email || '', name: u.displayName || '' } : null;
        if (!u) { link = null; if (uidNow) reset(); if (A.xong) return location.reload(); state('out'); return; }
        if (uidNow && uidNow !== u.uid) reset();
        const la = !uidNow; uidNow = u.uid; keep(); sync.first = la; state('wait');
      },
      snap(S) {
        const moi = S === null; link = C;
        if (moi) { const s = seed(); for (const id in s) if (!(id in pend)) pend[id] = s[id]; base = {}; }
        else base = S;
        keep(); state(dirty() ? 'wait' : 'ok'); if (dirty()) later(moi ? 50 : 400); A.draw(); A.moCua?.(); A.ready?.();
      },
      acad(z) { A.hv = z; A.draw(); },
      state,
    });
  } catch { clearTimeout(slow); state('off'); }
}
function reset() { A.quen?.(); base = seed(); pend = {}; uidNow = null; store.del(LK); store.del('ban-so-lieu'); }
export async function signOut() { await flushNow(); const C = await import('./cloud.js'); await C.signOut(); }

/* ---- sao lưu ---- */
export const dump = () => { const o = {}; for (const id of new Set([...Object.keys(base), ...Object.keys(pend)])) { const v = get(id); if (v) o[id] = v; } return o; };
export function restore(j) {
  const L = Object.entries(j || {}).filter(([i, v]) => /^[\w-]{1,60}$/.test(i) && v && typeof v === 'object' && typeof v.k === 'string'); if (!L.length) return 0;
  for (const [i, v] of L) pend[i] = v; keep(); A.draw(); later(200); return L.length;
}

/* ---- lối tắt hay dùng ---- */
export const cfg = () => get('cfg') || {};
export const setCfg = o => put('cfg', { k: 'cfg', ...o });
export const today = (d = T()) => get('d-' + d) || {};
export const setToday = (o, d = T()) => put('d-' + d, { k: 'dy', ...o });
export const links = () => all('ln').sort((a, b) => (a.o ?? 1e15) - (b.o ?? 1e15) || (a.t || '').localeCompare(b.t || ''));
