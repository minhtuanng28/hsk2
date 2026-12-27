/* Số liệu: lấy gói số từ Trạm (Apps Script), tính lại cho dễ đọc, rồi gợi ý việc nên làm. */
import { store, T, V, ds, day, dplus, dday, dshort, dnear, hm, num, tien, pct, norm, A, ago, sn } from './util.js';
import { cfg, links, demo, all, today } from './store.js';

export const D = { k: null, st: 'cho', loi: '', at: 0 };
const LK = 'ban-so-lieu'; let dang = false, hen = 0;
export const tramUrl = () => { const u = cfg().tram || ''; return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u) ? u : ''; };

export function moKho() { if (demo) return; const j = store.get(LK, null); if (j?.k?.v === 1) { D.k = j.k; D.at = j.at; D.st = 'cu'; } }
/** Lấy số mới. Giữ số cũ trên màn trong lúc chờ. */
export async function tai(moi) {
  if (demo || dang) return; const u = tramUrl(); if (!u) { D.st = 'chua'; return; }
  dang = true; D.st = 'dang'; D.thu = Date.now(); A.draw();
  try {
    const { token } = await import('./cloud.js'); const t = await token(); if (!t) throw new Error('chua-dang-nhap');
    const c = new AbortController(), to = setTimeout(() => c.abort(), 60000);
    const r = await fetch(u, { method: 'POST', body: JSON.stringify({ token: t, moi: !!moi }), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: c.signal }); clearTimeout(to);
    const j = await r.json(); if (!j.ok) throw new Error(j.loi || 'loi'); if (j.v !== 1) throw new Error('phien-ban');
    D.k = j; D.at = Date.now(); D.st = 'ok'; D.loi = ''; store.set(LK, { at: D.at, k: j });
  } catch (e) { D.st = 'loi'; D.loi = e.name === 'AbortError' ? 'qua-lau' : String(e.message || e); }
  dang = false; memo = null; A.draw(); lich();
}
/** Đăng xuất thì quên hết số liệu đang giữ. */
A.quen = () => { D.k = null; D.at = D.thu = 0; D.st = 'cho'; D.loi = ''; memo = null; clearTimeout(hen); };
const lich = () => { clearTimeout(hen); hen = setTimeout(() => (document.hidden ? lich() : tai()), 5 * 60e3); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && tramUrl() && Date.now() - D.at > 5 * 60e3) tai(); });
export const loiText = () => ({ 'chua-dang-nhap': V('Hãy đăng nhập để xem số liệu', 'Sign in to see your numbers'), 'khong-co-quyen': V('Tài khoản này không có quyền xem số liệu', 'This account cannot see the numbers'), 'het-phien': V('Phiên đăng nhập hết hạn, hãy tải lại trang', 'Session expired, reload the page'), 'qua-lau': V('Trạm số liệu trả lời quá lâu', 'The data station took too long') })[D.loi] || V('Chưa lấy được số mới', 'Could not get new numbers');

/* ---------- đường dẫn tới từng app, lấy từ danh sách web của người dùng ---------- */
const tim = (id, re) => { const L = links(); return (L.find(l => l.id === id && re.test(norm(l.t + ' ' + l.s))) || L.find(l => re.test(norm(l.t + ' ' + l.s))))?.u || ''; };
export const LINK = {
  duyet: () => 'https://minhtuanng28.github.io/hsk2/academy/?room=work', video: () => 'https://minhtuanng28.github.io/tin-video/', hsk: () => 'https://minhtuanng28.github.io/hsk2/',
  kt: () => tim('ln-12', /idc ads|indochine ads/), mt: () => tim('ln-13', /mintun ads/), crm: () => tim('ln-11', /^crm|crm fanpage/), gf: () => tim('ln-14', /getfly/), agent: () => tim('ln-30', /code agent/), bang: () => tim('ln-29', /bang dang bai/),
};

/* ---------- bài đăng ---------- */
export const NEN = { fb: 'Fanpage', yt: 'YouTube', tt: 'TikTok' };
export const TTB = {                                                    // trạng thái bài: tên, sắc thái, biểu tượng
  xong: ['Đã đăng', 'Posted', 'ok', 'check'], chay: ['Đang đăng', 'Posting', 'info', 'send'], hen: ['Đã hẹn giờ', 'Scheduled', 'info', 'clock'], cho: ['Chờ duyệt', 'Needs review', 'warn', 'eye'],
  tre: ['Quá giờ chưa đăng', 'Late', 'bad', 'warn'], loi: ['Lỗi', 'Failed', 'bad', 'x'], het: ['Hết hạn', 'Expired', 'off', 'minus'],
  kin: ['Đã đăng nhưng để Riêng tư', 'Posted as private', 'kin', 'lock'], lk: ['Đã đăng, ai có link mới xem', 'Posted as unlisted', 'kin', 'link'],
};
/** Cách hiện một bài: video YouTube để Riêng tư thì tuy đã đăng, người xem vẫn không thấy. */
export const kieu = b => TTB[b.s === 'xong' && b.kin ? (b.kin === 1 ? 'kin' : 'lk') : b.s];
const S0 = { 'Đã đăng': 'xong', 'Đang đăng': 'chay', 'Đã duyệt': 'hen', 'Chờ duyệt': 'cho', 'Lỗi': 'loi', 'Hết hạn': 'het' };
const phut = g => { const [h, m] = String(g).split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const nen = id => (/^yt:tiktok/.test(id) ? 'tt' : /^yt:/.test(id) ? 'yt' : 'fb');
export const usGio = s => { const m = String(s).match(/^(\d+)\/(\d+)\/(\d{4}) (\d+):(\d+)/); return m ? new Date(+m[3], m[1] - 1, +m[2], +m[4], +m[5]).getTime() : 0; };

function baiDang(k) {
  const hom = T(), gio = phut(hm()), row = [], M = {}, hien = new Set(Object.values(k.youtube || {}).flat().map(v => v.id));   // hien: video đang công khai trên kênh
  for (const p of k.bai.kenh) {
    if (p.tat) continue; const n = nen(p.id), ten = p.ten.split('·')[0].trim(); row.push({ id: p.k + ':' + n, page: p.k, n, ten });
    if (n === 'yt' && k.bai.ds.some(b => b.p === p.k && b.tt)) row.push({ id: p.k + ':tt', page: p.k, n: 'tt', ten });
  }
  for (const r of row) for (const b of k.bai.ds) {
    if (b.p !== r.page) continue; let s = S0[b.s], l = b.l; if (!s) continue;
    const phu = r.n === 'tt' && nen(k.bai.kenh.find(p => p.k === r.page).id) === 'yt';
    if (phu && s === 'xong') { const t = b.tt || ''; s = /^http|^Đã đăng/.test(t) ? 'xong' : /^Lỗi/.test(t) ? 'loi' : /^buffer|^Đang/.test(t) ? 'chay' : b.d < dplus(hom, -1) ? 'xong' : 'cho2'; l = /^http/.test(t) ? t : ''; if (s === 'cho2') s = b.d === hom && gio - phut(b.g) < 90 ? 'chay' : 'tre'; }
    if (s === 'hen' && (b.d < hom || (b.d === hom && gio - phut(b.g) > 40))) s = 'tre';
    ((M[b.d] = M[b.d] || {})[r.id] = M[b.d][r.id] || []).push({ id: String(b.id) + r.n, r, g: /^\d\d:\d\d$/.test(b.g) ? b.g : '00:00', m: phut(b.g), s, t: b.n || '', l, e: b.e || '', tt: phu ? b.tt : '', tuyen: b.r, kin: r.n === 'yt' && !hien.has((String(b.l).match(/(?:v=|shorts\/|youtu\.be\/)([\w-]{11})/) || [])[1]) ? b.rt || 0 : 0 });
  }
  for (const d in M) for (const i in M[d]) M[d][i].sort((a, b) => a.m - b.m);
  const ngay = d => row.map(r => ({ r, L: (M[d] || {})[r.id] || [] })), dem = d => { let x = 0, n = 0; for (const { L } of ngay(d)) for (const b of L) { if (b.s === 'het') continue; n++; if (b.s === 'xong') x++; } return [x, n]; };
  const theo = {}; for (const { r, L } of ngay(hom)) { const o = theo[r.n] = theo[r.n] || [0, 0, 0]; for (const b of L) if (b.s !== 'het') { o[1]++; if (b.s === 'xong') { o[0]++; if (b.kin === 1) o[2]++; } } }
  const tatCa = ngay(hom).flatMap(x => x.L), sap = tatCa.filter(b => b.s === 'hen').sort((a, b) => a.m - b.m)[0] || null;
  return { row, ngay, dem, theo, xong: dem(hom)[0], tong: dem(hom)[1], tatCa, sap, sapQua: !!sap && sap.m < gio, cho: tatCa.filter(b => b.s === 'cho').length, gui: tatCa.filter(b => b.s === 'chay').length, hong: tatCa.filter(b => /loi|tre/.test(b.s)).length };
}

/* ---------- quảng cáo ---------- */
function quangCao(k) {
  const a = k.ads, hom = T(), ngay = {}, tk = a.tk.map(t => ({ ...t, nay: 0, qua: 0, b7: 0, b14: 0, lead: 0 })), n7 = dplus(hom, -7), n14 = dplus(hom, -14), qua = dplus(hom, -1);
  for (const [d, i, chi, mess, form] of a.ngay) {
    const o = ngay[d] = ngay[d] || { d, chi: 0, mess: 0, form: 0, lead: 0 }; o.chi += chi; o.mess += mess; o.form += form; o.lead += mess + form;
    const t = tk[i]; if (d === hom) { t.nay += chi; t.lead += mess + form; } else if (d >= n7 && d < hom) t.b7 += chi; else if (d >= n14 && d < n7) t.b14 += chi; if (d === qua) t.qua += chi;
  }
  const L = []; for (let i = 61; i >= 0; i--) { const d = dplus(hom, -i); L.push(ngay[d] || { d, chi: 0, mess: 0, form: 0, lead: 0 }); }
  while (L.length > 14 && !L[0].chi) L.shift();
  const c = L[L.length - 1], tr = L.slice(-8, -1), sum = (X, f) => X.reduce((n, x) => n + x[f], 0), tb = sum(tr, 'chi') / 7, l7 = sum(tr, 'lead');
  const nhom = [['kt', V('Chỉ BM Kế toán công ty', 'Accounting BM only'), t => t.kt && !t.mt], ['ca', V('Cả hai BM cùng quản lý', 'Managed by both BMs'), t => t.kt && t.mt], ['mt', V('Chỉ BM Mintun', 'Mintun BM only'), t => !t.kt && t.mt]]
    .map(([id, ten, f]) => ({ id, ten, chi: sum(tk.filter(f), 'nay'), qua: sum(tk.filter(f), 'qua'), n: tk.filter(f).length }));
  const cpl = (x, l) => (l ? x / l : 0);
  return {
    nay: c, qua: L[L.length - 2], tb, l7: l7 / 7, cpl: cpl(c.chi, c.lead), cpl7: cpl(sum(tr, 'chi'), l7), ngay: L, nhom, bmKt: sum(tk.filter(t => t.kt), 'nay'), bmMt: sum(tk.filter(t => t.mt), 'nay'), nKt: tk.filter(t => t.kt).length, nMt: tk.filter(t => t.mt).length, tk,
    duAn: a.duAn.map(([ten, n, nl, b, bl, t, tl, m, ml]) => ({ ten: ten || V('Chưa rõ dự án', 'Unknown project'), nay: n, leadN: nl, b7: b, lead7: bl, b14: t, lead14: tl, m30: m, lead30: ml, cpl7: cpl(b, bl), cpl14: cpl(t, tl) })),
    cd: a.cd.filter(x => !x[0]).map(([, ten, i, chi, lead]) => ({ ten, tk: tk[i]?.ten || '', chi, lead })), capNhat: a.capNhat, nguong: a.nguong, loiKt: a.loiKt, loiMt: a.loiMt,
  };
}

/* ---------- sức khoẻ hệ thống ---------- */
const crmGio = s => { const m = String(s).match(/^(\d+)\/(\d+) (\d+):(\d+)/); if (!m) return 0; const n = new Date(); let t = new Date(n.getFullYear(), m[2] - 1, +m[1], +m[3], +m[4]).getTime(); if (t - Date.now() > 864e5 * 30) t = new Date(n.getFullYear() - 1, m[2] - 1, +m[1], +m[3], +m[4]).getTime(); return t; };
const TKTT = { 2: ['bị khoá', 'disabled'], 3: ['nợ thanh toán', 'unpaid'], 7: ['đang bị xem xét', 'under review'], 8: ['chờ thanh toán', 'pending settlement'], 9: ['trong thời gian gia hạn', 'in grace period'], 100: ['sắp đóng', 'closing'], 101: ['đã đóng', 'closed'] };
function heThong(k, P, Q) {
  const L = [], now = Date.now(), tuoi = t => (now - t) / 6e4, them = (id, ten, st, txt, luc, url, ic) => L.push({ id, ten, st, txt, luc, url, ic }), hom = T();
  if (P) {
    const g = d => P.ngay(d).flatMap(x => x.L), gan = [0, -1, -2].flatMap(n => g(dplus(hom, n))), cuoi = Math.max(0, ...k.bai.ds.map(b => usGio(b.c || ''))), tre = gan.filter(b => b.s === 'tre');
    them('agent', V('Agent đăng bài', 'Posting agent'), tre.length ? 'bad' : 'ok', tre.length ? V(`${tre.length} bài quá giờ mà chưa đăng`, `${sn(tre.length, 'post')} late`) : V('Đăng đúng giờ', 'Posting on time'), cuoi, LINK.duyet(), 'bot');
    for (const n of ['yt', 'tt', 'fb']) {
      const R = P.row.filter(r => r.n === n); if (!R.length) continue; const X = gan.filter(b => b.r.n === n), loi = X.filter(b => b.s === 'loi'), bl = n === 'fb' ? k.bai.ds.filter(b => b.d >= dplus(hom, -7) && /bình luận/i.test(b.e || '') && nen(k.bai.kenh.find(p => p.k === b.p)?.id || '') === 'fb') : [];
      const kin = X.filter(b => b.s === 'xong' && b.kin === 1).length, xong = X.filter(b => b.s === 'xong').length;
      them(n, NEN[n], loi.length ? 'bad' : bl.length ? 'warn' : 'ok', loi.length ? V(`${loi.length} bài lỗi trong 3 ngày qua`, `${sn(loi.length, 'failed post')} in 3 days`) : bl.length ? V(`${bl.length} bài chưa bình luận được link`, `${sn(bl.length, 'post')} without the link comment`) : kin ? V(`${xong} bài trong 3 ngày qua, ${xong - kin} công khai, ${kin} riêng tư`, `${sn(xong, 'post')} in 3 days, ${xong - kin} public, ${kin} private`) : V(`${xong} bài trong 3 ngày qua, không lỗi`, `${sn(xong, 'post')} in 3 days, no errors`), 0, LINK.duyet(), { yt: 'film', tt: 'music', fb: 'mega' }[n]);
    }
  } else them('agent', V('Bàn duyệt bài', 'Review desk'), 'bad', V('Không đọc được: ', 'Cannot read: ') + (k.loi.bai || ''), 0, LINK.bang(), 'bot');
  if (Q) {
    const nx = Q.tk.filter(t => t.kt && TKTT[t.tt] && (t.nay || t.b7 || t.b14)), cu = tuoi(Q.capNhat) > 180;
    them('kt', V('Quảng cáo · BM Kế toán', 'Ads · Accounting BM'), Q.loiKt?.token || cu ? 'bad' : nx.length || Q.loiKt ? 'warn' : 'ok', Q.loiKt ? Q.loiKt.nd : cu ? V('Số liệu chưa cập nhật', 'Numbers are stale') : nx.length ? V(`${nx.length} tài khoản bị khoá hoặc nợ thanh toán`, `${sn(nx.length, 'account')} disabled or unpaid`) : V(`${Q.nKt} tài khoản, cập nhật đều`, `${sn(Q.nKt, 'account')}, up to date`), Q.capNhat, LINK.kt(), 'chart');
    them('mt', V('Quảng cáo · BM Mintun', 'Ads · Mintun BM'), Q.loiMt ? (Q.loiMt.token ? 'bad' : 'warn') : 'ok', Q.loiMt ? (Q.loiMt.token ? V(`Token hết hiệu lực, lỗi ${Q.loiMt.lan} lần trong 24 giờ`, `Token expired, ${sn(Q.loiMt.lan, 'error')} in 24 h`) : Q.loiMt.nd) : V(`${Q.nMt} tài khoản, không lỗi`, `${sn(Q.nMt, 'account')}, no errors`), Q.loiMt?.den || Q.capNhat, LINK.mt(), 'gauge');
  } else them('kt', V('Quảng cáo Meta', 'Meta ads'), 'bad', V('Không đọc được: ', 'Cannot read: ') + (k.loi.ads || ''), 0, LINK.kt(), 'chart');
  if (k.crm) { const t = crmGio(k.crm.quet), cu = !t || tuoi(t) > 75, n = k.crm.loi.length; them('crm', V('CRM quét fanpage', 'CRM page scan'), cu ? 'bad' : n ? 'warn' : 'ok', cu ? V('Đã lâu chưa quét', 'Has not scanned lately') : n ? V(`${n} page không quét được`, `${sn(n, 'page')} cannot be scanned`) : V(`${k.crm.page} page đang quét`, `${sn(k.crm.page, 'page')} scanned`), t, LINK.crm(), 'crm'); }
  else them('crm', 'CRM', 'bad', V('Không đọc được: ', 'Cannot read: ') + (k.loi.crm || ''), 0, LINK.crm(), 'crm');
  if (k.getfly) { const n = k.getfly.chuaMap.length, s = k.getfly.chuaMap.reduce((a, x) => a + x[1], 0), cu = tuoi(k.getfly.lan) > 75; them('gf', V('Cầu nối Getfly', 'Getfly bridge'), cu || k.getfly.loi ? 'bad' : n ? 'warn' : 'ok', cu ? V('Đã lâu chưa chạy', 'Has not run lately') : k.getfly.loi ? V(`${k.getfly.loi} khách đẩy lỗi hôm nay`, `${sn(k.getfly.loi, 'push failure')} today`) : n ? V(`${s} khách chưa sang Getfly vì ${n} page chưa gắn dự án`, `${sn(s, 'lead')} not in Getfly, ${sn(n, 'page')} without a project`) : V(`Hôm nay đẩy ${k.getfly.day} khách`, `${sn(k.getfly.day, 'lead')} pushed today`), k.getfly.lan, LINK.gf(), 'bridge'); }
  else them('gf', V('Cầu nối Getfly', 'Getfly bridge'), 'bad', V('Không đọc được: ', 'Cannot read: ') + (k.loi.getfly || ''), 0, LINK.gf(), 'bridge');
  return L;
}

/* ---------- gợi ý việc nên làm: luật rõ ràng, mỗi gợi ý kèm lý do và nút mở đúng chỗ ---------- */
const va = L => { const f = new Intl.ListFormat(document.documentElement.lang === 'en' ? 'en' : 'vi', { type: 'conjunction' }); return f.format(L); };
function goiY(k, P, Q) {
  const L = [], hom = T(), gio = new Date().getHours(), them = (id, lv, ic, t, w, nut, url, viec, x = {}) => L.push({ id, lv, ic, t, w, nut, url, viec, ...x });
  if (P) {
    const cho = P.tatCa.filter(b => b.s === 'cho'), theo = [...new Set(cho.map(b => b.r.ten))];
    if (cho.length) them('duyet', gio >= 18 ? 0 : 1, 'eye', V(`Duyệt ${cho.length} bài cho hôm nay`, `Review ${sn(cho.length, 'post')} for today`), V(`${va(theo)}: ${va(cho.map(b => b.g))}. Bài chưa duyệt sẽ hết hạn cuối ngày.`, `${va(theo)}: ${va(cho.map(b => b.g))}. Unreviewed posts expire at the end of the day.`), V('Mở Bàn duyệt', 'Open review desk'), LINK.duyet(), V('Duyệt bài fanpage hôm nay', 'Review today’s posts'));
    const tre = P.tatCa.filter(b => b.s === 'tre'); if (tre.length) them('tre', 0, 'warn', V(`${tre.length} bài quá giờ mà chưa lên`, `${sn(tre.length, 'post')} late`), va(tre.map(b => `${b.r.ten} ${NEN[b.r.n]} ${b.g}`)), V('Xem Bàn duyệt', 'Open review desk'), LINK.duyet(), V('Kiểm tra bài đăng trễ', 'Check late posts'));
    const loi = [0, -1, -2].flatMap(n => P.ngay(dplus(hom, n)).flatMap(x => x.L)).filter(b => b.s === 'loi'); if (loi.length) them('loi', 0, 'x', V(`${loi.length} bài đăng lỗi`, `${sn(loi.length, 'post')} failed`), loi[0].e || loi[0].tt || loi[0].t, V('Xem Bàn duyệt', 'Open review desk'), LINK.duyet(), V('Xử lý bài đăng lỗi', 'Fix failed posts'));
    for (const r of P.row) {
      if (r.n === 'tt' && P.row.some(x => x.page === r.page && x.n === 'yt')) continue; const tao = k.bai.tuyen.filter(t => t.page === r.page && !t.tat && t.tao >= 0), D3 = []; let het = -1;
      for (let n = 1; n <= 14; n++) if ((P.ngay(dplus(hom, n)).find(x => x.r.id === r.id)?.L || []).some(b => /hen|cho|xong/.test(b.s))) het = n;
      if (!tao.length && het < 3) them('het-' + r.page, het < 1 ? 0 : 1, 'cal', het < 1 ? V(`${r.ten} chưa có video cho ngày mai`, `${r.ten} has nothing for tomorrow`) : V(`${r.ten} chỉ còn video đến ${dnear(dplus(hom, het)).toLowerCase()}`, `${r.ten} runs out after ${dnear(dplus(hom, het))}`), V('Dựng thêm để giữ nhịp đăng.', 'Make a few more to keep the rhythm.'), V('Mở Tin → Video', 'Open Tin → Video'), LINK.video(), V(`Dựng video cho ${r.ten}`, `Make videos for ${r.ten}`));
      if (tao.length) {                                                 // agent tự viết mỗi sáng: xem bao nhiêu bài bị bỏ lỡ
        const X = k.bai.ds.filter(b => b.p === r.page && b.d >= dplus(hom, -14) && b.d < hom && b.k !== 'video'), h = X.filter(b => b.s === 'Hết hạn').length;
        if (X.length > 5 && h / X.length > .5) them('lich-duyet', 1, 'bell', V('Đặt giờ duyệt bài mỗi sáng', 'Set a daily review time'), V(`14 ngày qua agent viết ${X.length} bài cho ${r.ten}, ${h} bài hết hạn vì không ai duyệt. Agent viết xong lúc ${tao[0].tao}h.`, `In 14 days the agent wrote ${sn(X.length, 'post')} for ${r.ten}; ${h} expired unreviewed. They are ready at ${tao[0].tao}:00.`), V('Mở Bàn duyệt', 'Open review desk'), LINK.duyet(), V('Duyệt bài fanpage 7:45 hằng ngày', 'Review posts 7:45 every day'));
      }
    }
    const bl = k.bai.ds.filter(b => b.d >= dplus(hom, -7) && /bình luận/i.test(b.e || '')); if (bl.length) them('binh-luan', 1, 'link', V(`${bl.length} bài thiếu bình luận chứa link`, `${sn(bl.length, 'post')} without the link comment`), /engagement/.test(bl[0].e) ? V('Token Facebook thiếu quyền pages_manage_engagement. Cấp lại token có quyền này là agent tự bình luận tiếp.', 'The Facebook token lacks pages_manage_engagement. Issue a token with it and the agent resumes.') : bl[0].e, V('Mở code agent', 'Open agent code'), LINK.agent(), V('Cấp lại token Facebook có quyền pages_manage_engagement', 'Renew the Facebook token with pages_manage_engagement'));
  }
  if (Q) {
    if (Q.loiMt?.token) them('token-mt', 1, 'gauge', V('Nối lại token trong Mintun Ads', 'Reconnect the token in Mintun Ads'), V(`Token BM Kế toán báo hết phiên ít nhất từ ${dshort(ds(new Date(Q.loiMt.tu)))}. Số tổng ở đây vẫn đủ vì lấy từ bảng IDC Ads.`, `The accounting BM token has been invalid since at least ${dshort(ds(new Date(Q.loiMt.tu)))}. Totals here are complete: they come from IDC Ads.`), V('Mở Mintun Ads', 'Open Mintun Ads'), LINK.mt(), V('Nối lại token BM Kế toán trong Mintun Ads', 'Reconnect accounting token in Mintun Ads'));
    if (Q.loiKt?.token) them('token-kt', 0, 'chart', V('Token IDC Ads hết hiệu lực', 'IDC Ads token expired'), Q.loiKt.nd, V('Mở IDC Ads', 'Open IDC Ads'), LINK.kt(), V('Nối lại token IDC Ads', 'Reconnect IDC Ads token'));
    else if (Date.now() - Q.capNhat > 3 * 36e5) them('ads-cu', 1, 'clock', V('Số quảng cáo chưa cập nhật', 'Ad numbers are stale'), V('Lần cuối ', 'Last update ') + ago(Q.capNhat).toLowerCase() + '.', V('Mở IDC Ads', 'Open IDC Ads'), LINK.kt(), V('Kiểm tra lịch chạy của IDC Ads', 'Check the IDC Ads schedule'));
    const dot = Q.cd.filter(c => c.chi >= Q.nguong && !c.lead); if (dot.length) them('dot-tien', 1, 'wallet', V(`${dot.length} chiến dịch tiêu tiền chưa ra lead`, `${sn(dot.length, 'campaign')} spending with no lead`), V(`Hôm nay đã chi ${tien(dot.reduce((n, c) => n + c.chi, 0))}. Nhiều nhất: ${dot[0].ten.slice(0, 60)} (${tien(dot[0].chi)}).`, `${tien(dot.reduce((n, c) => n + c.chi, 0))} spent today. Largest: ${dot[0].ten.slice(0, 60)} (${tien(dot[0].chi)}).`), V('Mở IDC Ads', 'Open IDC Ads'), LINK.kt(), V('Xem lại chiến dịch chưa ra lead', 'Review campaigns with no leads'));
    const nx = Q.tk.filter(t => t.kt && TKTT[t.tt] && (t.nay || t.b7 || t.b14)); if (nx.length) them('tk-loi', 1, 'bank', V(`${nx.length} tài khoản quảng cáo có vấn đề`, `${sn(nx.length, 'ad account')} to check`), va([...nx.slice(0, nx.length > 4 ? 3 : 4).map(t => `${t.ten} (${V(...TKTT[t.tt])})`), ...(nx.length > 4 ? [V(`${nx.length - 3} tài khoản khác`, `${nx.length - 3} more`)] : [])]) + '.', V('Mở IDC Ads', 'Open IDC Ads'), LINK.kt(), V('Xử lý tài khoản quảng cáo bị khoá hoặc nợ', 'Fix disabled or unpaid ad accounts'));
    const dat = Q.duAn.filter(p => p.b7 > 2e6 && p.lead14 > 4 && p.lead7 > 0 && p.cpl7 > p.cpl14 * 1.5).sort((a, b) => b.b7 - a.b7)[0]; if (dat) them('cpl', 1, 'inc', V(`CPL ${dat.ten} tăng ${Math.round(pct(dat.cpl7, dat.cpl14))}%`, `${dat.ten} CPL up ${Math.round(pct(dat.cpl7, dat.cpl14))}%`), V(`7 ngày qua ${tien(dat.cpl7)}, 7 ngày trước đó ${tien(dat.cpl14)}.`, `${tien(dat.cpl7)} in the last 7 days, ${tien(dat.cpl14)} in the 7 days before.`), V('Mở IDC Ads', 'Open IDC Ads'), LINK.kt(), V(`Xem lại quảng cáo ${dat.ten}`, `Review ${dat.ten} ads`));
    const lech = pct(Q.nay.chi, Q.tb); if (gio >= 20 && Q.tb > 5e5 && Math.abs(lech) > 35) them('chi-lech', 2, lech > 0 ? 'inc' : 'dec', V(`Chi hôm nay ${lech > 0 ? 'cao' : 'thấp'} hơn thường lệ ${Math.abs(Math.round(lech))}%`, `Today’s spend is ${Math.abs(Math.round(lech))}% ${lech > 0 ? 'above' : 'below'} usual`), V(`${tien(Q.nay.chi)}, trung bình 7 ngày ${tien(Q.tb)}.`, `${tien(Q.nay.chi)} against a 7-day average of ${tien(Q.tb)}.`), V('Xem biểu đồ', 'See the chart'), '#so-lieu', '');
  }
  if (k.crm) { const n = dday(k.crm.cuoi.slice(0, 10), hom), m = Q ? Q.ngay.slice(-n - 1).reduce((s, x) => s + x.mess, 0) : 0; if (n >= 3 && m > 20) them('crm-im', 1, 'crm', V(`CRM ${n} ngày chưa có khách mới`, `No new CRM leads for ${sn(n, 'day')}`), V(`Cùng lúc quảng cáo ghi nhận ${num(m)} tin nhắn. Có thể khách nhắn mà chưa để số, hoặc bộ quét bỏ sót.`, `Ads recorded ${num(m)} messages meanwhile. People may not leave a number, or the scan misses them.`), V('Mở CRM', 'Open CRM'), LINK.crm(), V('Kiểm tra vì sao CRM không có khách mới', 'Check why CRM has no new leads')); }
  if (k.getfly?.chuaMap.length) { const s = k.getfly.chuaMap.reduce((a, x) => a + x[1], 0); them('gf-map', 2, 'bridge', V(`Gắn dự án cho ${k.getfly.chuaMap.length} page trong Getfly`, `Link ${sn(k.getfly.chuaMap.length, 'page')} to projects in Getfly`), V(`${s} khách đang nằm lại CRM. Nhiều nhất: ${k.getfly.chuaMap[0][0]} (${k.getfly.chuaMap[0][1]}).`, `${sn(s, 'lead')} stuck in the CRM. Most: ${k.getfly.chuaMap[0][0]} (${k.getfly.chuaMap[0][1]}).`), V('Mở cầu nối', 'Open the bridge'), LINK.gf(), V('Gắn dự án cho các page trong Getfly', 'Link pages to projects in Getfly')); }
  if (A.hv?.due > 0 && gio >= 9) them('hsk', 2, 'han', V(`Ôn ${A.hv.due} từ tiếng Trung đến hạn`, `Review ${sn(A.hv.due, 'Chinese word')}`), A.hv.streak ? V(`Chuỗi ${A.hv.streak} ngày${A.hv.on ? ', hôm nay đã ôn.' : ', hôm nay chưa ôn.'}`, `${A.hv.streak}-day streak${A.hv.on ? ', done today.' : ', not yet today.'}`) : V('Vài phút là xong.', 'Takes a few minutes.'), V('Mở app HSK', 'Open HSK'), LINK.hsk(), '');
  const an = today().an || {}; return L.filter(x => !an[x.id]).sort((a, b) => a.lv - b.lv);
}

/* ---------- gói kết quả, tính lại khi có số mới hoặc sang phút mới ---------- */
let memo = null;
export function so() {
  if (!D.k) return null; const ck = [D.k.luc, hm(), document.documentElement.lang, A.hv?.due, JSON.stringify(today().an || 0), links().length].join('|'); if (memo?.ck === ck) return memo;
  const k = { loi: {}, ...D.k }, P = k.bai ? baiDang(k) : null, Q = k.ads ? quangCao(k) : null;
  return memo = { ck, k, P, Q, ht: heThong(k, P, Q), goi: goiY(k, P, Q), luc: k.luc };
}
export const quenSo = () => { memo = null; };
export const crmNgay = k => { const L = []; for (let i = 29; i >= 0; i--) { const d = dplus(T(), -i); L.push({ d, n: k.crm.ngay[d] || 0 }); } return L; };

/* ---------- Tin → Video: đọc bản nháp nằm trên máy này (cùng địa chỉ web) ---------- */
export const TV = { ds: null };
export function docTinVideo() {
  if (demo || !/github\.io$/.test(location.hostname)) return Promise.resolve();
  return new Promise(ok => { try {
    const q = indexedDB.open('tinvideo', 1); q.onupgradeneeded = () => { try { q.result.createObjectStore('kv'); } catch { } }; q.onerror = () => ok();
    q.onsuccess = () => { try { const r = q.result.transaction('kv').objectStore('kv').get('projects'); r.onsuccess = () => { TV.ds = (Array.isArray(r.result) ? r.result : []).map(p => ({ t: String(p.title || '').slice(0, 120), at: +p.time || 0, xong: +p.renderedAt || 0 })); q.result.close(); ok(); }; r.onerror = () => ok(); } catch { ok(); } };
  } catch { ok(); } });
}
