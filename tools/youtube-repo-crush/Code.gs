/**
 * REPO CRUSH - YOUTUBE + TIKTOK
 * Chạy trong tài khoản Google sở hữu kênh YouTube. Mỗi 10 phút đọc bảng Bai_dang của agent đăng bài,
 * lấy video ĐÃ DUYỆT và tới giờ của kênh này, đăng lên YouTube và TikTok (qua Buffer) rồi ghi link lại vào bảng.
 * Không có web app. Chỉ động vào các dòng của kênh này.
 *
 * Cài: 1) chia sẻ Google Sheet của agent cho tài khoản này (quyền sửa)  2) điền SHEET_ID  3) chạy batDau() một lần và cấp quyền.
 * TikTok: Cài đặt dự án → Thuộc tính tập lệnh → thêm BUFFER_KEY (khoá tạo ở publish.buffer.com/settings/api), rồi chạy noiTikTok().
 * Kênh "Chuyện Nhỏ Mỗi Ngày" (page_key CC) chỉ có TikTok, cùng nằm trong tài khoản Buffer đó: chạy noiCoChu() một lần sau khi nối kênh trong Buffer.
 * Chưa có khoá thì phần TikTok tự nghỉ, YouTube vẫn chạy. Không bao giờ ghi khoá vào mã nguồn hay vào bảng.
 */
const SHEET_ID = '';
const KENH = 'UCXnU1vx4mx7myzJNAF1H8lg';   // youtube.com/@repocrush
const PAGE_KEY = 'RC';
const TZ = 'Asia/Ho_Chi_Minh';
const TOI_DA_MOI_LUOT = 2;

/** Chạy tay một lần: kiểm tra đúng kênh, đọc được bảng, rồi bật lịch 10 phút. */
function batDau() {
  const k = kenhCuaToi_();
  if (k.id !== KENH) throw new Error('Tài khoản này đang là kênh "' + k.ten + '", không phải Repo Crush');
  bang_();
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('chay').timeBased().everyMinutes(10).create();
  Logger.log('Xong. Kênh ' + k.ten + ' đã nối, cứ 10 phút kiểm tra một lần.');
}

function chay() {
  const khoa = LockService.getScriptLock();
  if (!khoa.tryLock(1000)) return;
  try {
    baiToiGio_(bang_()).slice(0, TOI_DA_MOI_LUOT).forEach(dangMot_);
    if (khoaBuffer_()) KENH_TT.forEach(k => { try { tiktok_(k); } catch (e) { Logger.log('TikTok ' + k.page + ': ' + (e.message || e)); } });   // kênh này lỗi không chặn kênh kia
  } finally { khoa.releaseLock(); }
}

function kenhCuaToi_() {
  const c = (YouTube.Channels.list('snippet', { mine: true }).items || [])[0];
  if (!c) throw new Error('Tài khoản này chưa có kênh YouTube');
  return { id: c.id, ten: c.snippet.title };
}

/** Đọc bảng thành các dòng {_row, cot: giá trị dạng chữ như đang hiện trên Sheet}. */
function bang_() {
  const s = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Bai_dang');
  if (!s) throw new Error('Không thấy sheet Bai_dang');
  const v = s.getDataRange().getDisplayValues(), cot = v[0].map(String);
  ['id', 'page_key', 'trang_thai', 'ngay', 'gio_dang', 'video_id', 'tieu_de_nguon', 'noi_dung', 'fb_post_id', 'fb_link', 'loi', 'che_do']
    .forEach(c => { if (!cot.includes(c)) throw new Error('Bảng thiếu cột ' + c); });
  return { s, cot, dong: v.slice(1).map((r, i) => { const o = { _row: i + 2 }; cot.forEach((c, j) => o[c] = String(r[j]).trim()); return o; }) };
}

function toiGio_(x) {
  const now = new Date(), ngay = Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), gio = Utilities.formatDate(now, TZ, 'HH:mm');
  return x.ngay < ngay || (x.ngay === ngay && ('0' + x.gio_dang).slice(-5) <= gio);
}
const baiToiGio_ = b => b.dong.filter(x => x.page_key === PAGE_KEY && x.trang_thai === 'Đã duyệt' && x.video_id && toiGio_(x));

/** Chỉ ghi các ô cần ghi, sau khi đọc lại đúng dòng và đúng trạng thái. */
function ghi_(id, tuTrangThai, o) {
  const b = bang_(), x = b.dong.find(d => d.id === id);
  if (!x || x.trang_thai !== tuTrangThai) return null;
  Object.keys(o).forEach(c => b.s.getRange(x._row, b.cot.indexOf(c) + 1).setValue(o[c]));
  SpreadsheetApp.flush();
  return x;
}

function dangMot_(b0) {
  // Đánh dấu trước khi tải lên: script chết giữa chừng thì không đăng trùng, thẻ sẽ kẹt "Đang đăng" để bạn kiểm tra.
  const b = ghi_(b0.id, 'Đã duyệt', { trang_thai: 'Đang đăng' });
  if (!b) return;
  const props = PropertiesService.getScriptProperties(), nho = 'yt_' + b.id;
  try {
    let id = props.getProperty(nho);
    if (!id) { id = taiLen_(b); props.setProperty(nho, id); }
    ghi_(b.id, 'Đang đăng', { trang_thai: 'Đã đăng', fb_post_id: 'yt:' + id, fb_link: 'https://www.youtube.com/watch?v=' + id, loi: '' });
  } catch (e) {
    ghi_(b.id, 'Đang đăng', { trang_thai: 'Lỗi', loi: 'YouTube: ' + String(e.message || e).slice(0, 300) });
  }
}

/** Tiêu đề tối đa 100 ký tự, YouTube không nhận dấu < >. */
const sach_ = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);

function thongTin_(b) {
  const moTa = sach_(b.noi_dung, 4500), repo = (String(b.binh_luan || '').match(/https:\/\/github\.com\/[\w-]+\/[\w.-]+/g) || []).filter(l => moTa.indexOf(l) < 0);
  const tags = (moTa.match(/#[\p{L}\p{N}_]+/gu) || []).map(t => t.slice(1)).slice(0, 10);
  return {
    snippet: { title: sach_(b.tieu_de_nguon, 100) || 'Repo Crush', description: moTa + (repo.length ? '\n\nRepo: ' + repo.join('\n') : ''), tags, categoryId: '28', defaultLanguage: 'en', defaultAudioLanguage: 'en' },
    status: { privacyStatus: ['public', 'unlisted', 'private'].includes(b.che_do) ? b.che_do : 'private', selfDeclaredMadeForKids: false },
  };
}

function taiLen_(b) {
  const k = kenhCuaToi_();
  if (k.id !== KENH) throw new Error('Đang nối nhầm kênh ' + k.ten);
  const bytes = DriveApp.getFileById(b.video_id).getBlob().getBytes(), auth = { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() };
  const mo = UrlFetchApp.fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'post', contentType: 'application/json; charset=UTF-8', muteHttpExceptions: true, payload: JSON.stringify(thongTin_(b)),
    headers: Object.assign({ 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': String(bytes.length) }, auth),
  });
  const h = mo.getHeaders(), noi = h.Location || h.location;
  if (mo.getResponseCode() !== 200 || !noi) throw new Error(loi_(mo));
  const len = UrlFetchApp.fetch(noi, { method: 'put', contentType: 'video/mp4', payload: bytes, headers: auth, muteHttpExceptions: true });
  let j = {}; try { j = JSON.parse(len.getContentText()); } catch (e) { }
  if (!j.id) throw new Error(loi_(len));
  return j.id;
}
function loi_(r) { try { const e = JSON.parse(r.getContentText()).error; return e.message + ' (' + ((e.errors && e.errors[0] && e.errors[0].reason) || r.getResponseCode()) + ')'; } catch (e) { return 'HTTP ' + r.getResponseCode(); } }

/* ============================ TIKTOK (qua Buffer) ============================ */

// ten: tên kênh trong Buffer. khac: nhận kênh TikTok còn lại, không trùng tên các kênh trên (dùng khi @ có thể đổi).
// chiTikTok: không có YouTube, nên đăng TikTok xong thì tự chuyển thẻ sang Đã đăng. tu: bài trước ngày này không tự đăng. bia: mốc lấy ảnh bìa (mili giây), tranh vẽ tay cần chờ lên màu xong.
const KENH_TT = [
  { page: 'RC', ten: 'repocrush', nho: 'BUFFER_KENH', tu: '2026-12-23' },
  { page: 'CC', khac: true, nho: 'BUFFER_KENH_CC', tu: '2026-12-27', chiTikTok: true, bia: 3400 },
];
const cauHinh_ = page => KENH_TT.find(k => k.page === page);
const COT_TT = 'tiktok';          // '' chờ · 'Đang gửi' · 'buffer:<id>' chờ TikTok xử lý · link hoặc 'Đã đăng' · 'Lỗi: …'

const khoaBuffer_ = () => PropertiesService.getScriptProperties().getProperty('BUFFER_KEY');

/** Chạy tay một lần sau khi dán BUFFER_KEY: chỉ kiểm tra, không đăng gì. */
function noiTikTok() {
  if (!khoaBuffer_()) throw new Error('Chưa có BUFFER_KEY trong Thuộc tính tập lệnh');
  noi_(cauHinh_('RC'));
}
/** Chạy tay một lần sau khi nối TikTok "Chuyện Nhỏ Mỗi Ngày" trong Buffer: chỉ kiểm tra, không đăng gì. */
function noiCoChu() {
  if (!khoaBuffer_()) throw new Error('Chưa có BUFFER_KEY trong Thuộc tính tập lệnh');
  noi_(cauHinh_('CC'));
}
function noi_(h) {
  PropertiesService.getScriptProperties().deleteProperty(h.nho);
  const k = kenhTikTok_(h);
  cotTikTok_(bang_());
  Logger.log('Xong. TikTok @' + k.ten + ' đã nối, video đã duyệt từ ngày ' + h.tu + ' sẽ tự lên.');
}

function buffer_(query, variables) {
  const r = UrlFetchApp.fetch('https://api.buffer.com', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + khoaBuffer_() }, payload: JSON.stringify({ query, variables: variables || {} }),
  });
  let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) { }
  if (j.errors && j.errors.length) throw new Error(j.errors[0].message);
  if (!j.data) throw new Error('Buffer trả về HTTP ' + r.getResponseCode());
  return j.data;
}

function kenhTikTok_(h) {
  const props = PropertiesService.getScriptProperties(), nho = props.getProperty(h.nho);
  if (nho) return JSON.parse(nho);
  for (const o of buffer_('query { account { organizations { id } } }').account.organizations) {
    const ds = buffer_('query($i: ChannelsInput!) { channels(input: $i) { id name service isDisconnected } }', { i: { organizationId: o.id } }).channels;
    const ten = c => c.name.toLowerCase().replace(/^@/, ''), tt = ds.filter(c => c.service === 'tiktok');
    const hop = h.khac ? tt.filter(c => !KENH_TT.some(x => x.ten === ten(c))) : tt.filter(c => ten(c) === h.ten);
    if (hop.length > 1) throw new Error('Buffer có nhiều kênh TikTok lạ: ' + hop.map(ten).join(', ') + '. Ghi rõ ten cho kênh ' + h.page);
    const k = hop[0];
    if (!k) continue;
    if (k.isDisconnected) throw new Error('Buffer đã mất kết nối với TikTok, hãy nối lại trong Buffer');
    const v = { org: o.id, id: k.id, ten: k.name };
    props.setProperty(h.nho, JSON.stringify(v));
    return v;
  }
  throw new Error('Buffer chưa nối TikTok ' + (h.ten ? '@' + h.ten : 'cho ' + h.page));
}

/** Bảng cũ chưa có cột tiktok thì thêm tiêu đề ở cuối. */
function cotTikTok_(b) {
  if (b.cot.includes(COT_TT)) return b;
  b.s.getRange(1, b.cot.length + 1).setValue(COT_TT);
  SpreadsheetApp.flush();
  return bang_();
}

/** Ghi ô tiktok khi ô đó vẫn đang là giá trị cũ. */
function ghiTT_(id, tu, den) {
  const b = bang_(), x = b.dong.find(d => d.id === id);
  if (!x || x[COT_TT] !== tu) return null;
  b.s.getRange(x._row, b.cot.indexOf(COT_TT) + 1).setValue(den);
  SpreadsheetApp.flush();
  return x;
}

function tiktok_(h) {
  const b = cotTikTok_(bang_()), ds = b.dong.filter(x => x.page_key === h.page && x.video_id && x.ngay >= h.tu);
  ds.filter(x => /^buffer:/.test(x[COT_TT])).slice(0, 3).forEach(xemTikTok_);
  // YouTube lỗi không chặn TikTok, vì bài đó đã được duyệt.
  const cho = ds.filter(x => !x[COT_TT] && toiGio_(x) && (['Đã duyệt', 'Đang đăng', 'Đã đăng'].includes(x.trang_thai) || (x.trang_thai === 'Lỗi' && /^YouTube:/.test(x.loi))));
  if (cho.length) guiTikTok_(cho.sort((p, q) => (p.ngay + p.gio_dang < q.ngay + q.gio_dang ? -1 : 1))[0]);   // mỗi lượt một bài
}

function guiTikTok_(b0) {
  const h = cauHinh_(b0.page_key);
  const b = ghiTT_(b0.id, '', 'Đang gửi'); if (!b) return;
  const props = PropertiesService.getScriptProperties(), dem = 'ttlan_' + b.id;
  let daGui = false;
  try {
    const k = kenhTikTok_(h), asset = taiBuffer_(b, k);
    const i = {
      channelId: k.id, schedulingType: 'automatic', mode: 'shareNow', text: chuTikTok_(b.noi_dung),
      assets: [{ video: { id: asset, metadata: { thumbnailOffset: h.bia || 1200 } } }], metadata: { tiktok: { isAiGenerated: true } },
    };
    let r;
    for (let lan = 0; lan < 4; lan++) {
      daGui = true;
      r = buffer_('mutation($i: CreatePostInput!) { createPost(input: $i) { __typename ... on PostActionSuccess { post { id } } ... on MutationError { message } } }', { i }).createPost;
      if (r.post) break;
      daGui = false;   // Buffer báo từ chối nên chắc chắn chưa đăng
      if (!/process|ready|pending/i.test(r.message || '')) break;
      Utilities.sleep(15000);
    }
    if (!r.post) throw new Error(r.message || r.__typename);
    ghiTT_(b.id, 'Đang gửi', 'buffer:' + r.post.id);
    if (h.chiTikTok) ghi_(b.id, 'Đã duyệt', { trang_thai: 'Đang đăng' });
    props.deleteProperty(dem);
  } catch (e) {
    const n = Number(props.getProperty(dem) || 0) + 1, loi = String(e.message || e).slice(0, 200);
    props.setProperty(dem, String(n));
    // Mất mạng đúng lúc bấm đăng thì không biết bài đã lên chưa: dừng để khỏi đăng trùng. Lỗi trước đó thì tự thử lại tối đa 3 lần.
    ghiTT_(b.id, 'Đang gửi', daGui ? 'Lỗi: ' + loi + ' (xem TikTok trước khi gửi lại)' : n < 3 ? '' : 'Lỗi: ' + loi);
    if (h.chiTikTok && (daGui || n >= 3)) ghi_(b.id, 'Đã duyệt', { trang_thai: 'Lỗi', loi: 'TikTok: ' + loi });
    Logger.log('TikTok ' + b.id + ' lần ' + n + ': ' + loi);
  }
}

function taiBuffer_(b, k) {
  const blob = DriveApp.getFileById(b.video_id).getBlob(), bytes = blob.getBytes(), ma = s => Utilities.base64Encode(s);
  const r = UrlFetchApp.fetch('https://uploads.buffer.com/uploads', {
    method: 'post', contentType: 'application/offset+octet-stream', payload: bytes, muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + khoaBuffer_(), 'Tus-Resumable': '1.0.0', 'Upload-Length': String(bytes.length),
      'Upload-Metadata': 'filename ' + ma(b.page_key.toLowerCase() + '-' + b.id + '.mp4') + ',organizationId ' + ma(k.org),
    },
  });
  let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) { }
  if (!j.id) throw new Error('Tải video lên Buffer lỗi HTTP ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 120));
  return j.id;
}

function xemTikTok_(b) {
  try {
    const p = buffer_('query($i: PostInput!) { post(input: $i) { status externalLink error { message } } }', { i: { id: b[COT_TT].slice(7) } }).post;
    const rieng = (cauHinh_(b.page_key) || {}).chiTikTok;
    if (p.status === 'sent') {
      ghiTT_(b.id, b[COT_TT], p.externalLink || 'Đã đăng');
      if (rieng) ghi_(b.id, 'Đang đăng', { trang_thai: 'Đã đăng', fb_post_id: 'yt:' + b[COT_TT], fb_link: p.externalLink || '', loi: '' });
    } else if (p.status === 'error') {
      const loi = 'Lỗi: ' + ((p.error && p.error.message) || 'TikTok từ chối').slice(0, 200);
      ghiTT_(b.id, b[COT_TT], loi);
      if (rieng) ghi_(b.id, 'Đang đăng', { trang_thai: 'Lỗi', loi: 'TikTok: ' + loi.slice(5) });
    }
  } catch (e) { Logger.log('Xem trạng thái TikTok ' + b.id + ': ' + e.message); }
}

/** Buffer chỉ nhận 5 hashtag cho TikTok, tối đa 2.200 ký tự. */
function chuTikTok_(s) {
  let n = 0;
  return String(s || '').replace(/#shorts\b/gi, '').replace(/#[\p{L}\p{N}_]+/gu, h => (++n <= 5 ? h : '')).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').trim().slice(0, 2200);
}
