/**
 * REPO CRUSH - YOUTUBE
 * Chạy trong tài khoản Google sở hữu kênh YouTube. Mỗi 10 phút đọc bảng Bai_dang của agent đăng bài,
 * lấy video ĐÃ DUYỆT và tới giờ của kênh này, đăng lên YouTube rồi ghi link lại vào bảng.
 * Không có web app, không có khoá bí mật. Chỉ động vào các dòng của kênh này.
 *
 * Cài: 1) chia sẻ Google Sheet của agent cho tài khoản này (quyền sửa)  2) điền SHEET_ID  3) chạy batDau() một lần và cấp quyền.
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
  try { baiToiGio_(bang_()).slice(0, TOI_DA_MOI_LUOT).forEach(dangMot_); } finally { khoa.releaseLock(); }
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

function baiToiGio_(b) {
  const now = new Date(), ngay = Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), gio = Utilities.formatDate(now, TZ, 'HH:mm');
  return b.dong.filter(x => x.page_key === PAGE_KEY && x.trang_thai === 'Đã duyệt' && x.video_id && (x.ngay < ngay || (x.ngay === ngay && ('0' + x.gio_dang).slice(-5) <= gio)));
}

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
