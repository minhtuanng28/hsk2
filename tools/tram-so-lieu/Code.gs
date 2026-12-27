/**
 * BÀN MINTUN · TRẠM SỐ LIỆU
 *
 * Đọc các Google Sheet đang có (Bàn duyệt, quảng cáo, CRM, Getfly) và số xem video YouTube,
 * gom lại thành một gói nhỏ cho app Bàn Mintun. Script này CHỈ ĐỌC: không ghi Sheet, không đăng bài, không có trigger.
 *
 * Ai xem được: app gửi kèm phiên đăng nhập Google (Firebase) của người mở app. Script hỏi Google xem phiên đó
 * có thật không, rồi chỉ trả số liệu cho các email trong EMAIL. Không có khoá bí mật nào phải chép tay.
 *
 * Cài: xem HUONG-DAN.md. Bản trên GitHub để trống ID Sheet và email, bản đang chạy nằm trong Apps Script.
 */
const SHEET = {
  bai: '',      // Agent đăng bài (Bàn duyệt)
  adsKt: '',    // IDC Ads – BM Kế toán công ty
  adsMt: '',    // Mintun Ads – BM Manage account Mintun
  crm: '',      // CRM Fanpage – Data tổng
  getfly: '',   // Cầu nối CRM → Getfly – Sổ cái
};
const EMAIL = [''];
const YOUTUBE = { RC: 'UCXnU1vx4mx7myzJNAF1H8lg' };      // page_key trong Bàn duyệt → ID kênh
const FIREBASE_KEY = 'AIzaSyCzG2TNB2fwUSUDycsxQ8a2D1GaWzVHl28', FIREBASE_DU_AN = 'hsk-app-f5201';   // khoá web, công khai sẵn trong các app
const TZ = 'Asia/Ho_Chi_Minh', NHO_GIAY = 240;

/* ============================ CỬA VÀO ============================ */

function doGet() { return ra_({ ok: true, ten: 'Trạm số liệu Bàn Mintun' }); }

function doPost(e) {
  let q = {};
  try { q = JSON.parse(e.postData.contents) || {}; } catch (x) { }
  try {
    xacThuc_(String(q.token || ''));
    return ra_(Object.assign({ ok: true }, tongHop_(!!q.moi)));
  } catch (x) { return ra_({ ok: false, loi: String((x && x.message) || x) }); }
}

const ra_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

/** Hỏi Google xem phiên đăng nhập có thật không. Nhớ kết quả 10 phút để đỡ hỏi lại. */
function xacThuc_(token) {
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) throw new Error('chua-dang-nhap');
  // Phiên tự khai không phải của email trong danh sách, hoặc đã hết hạn, thì từ chối ngay, khỏi tốn lượt gọi Google.
  let p = {}; try { p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(token.split('.')[1])).getDataAsString()) || {}; } catch (x) { }
  if (p.aud !== FIREBASE_DU_AN || EMAIL.indexOf(String(p.email || '').toLowerCase()) < 0) throw new Error('khong-co-quyen');
  if (!(p.exp * 1000 > Date.now())) throw new Error('het-phien');
  const nho = CacheService.getScriptCache(), k = 'p' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  let email = nho.get(k);
  if (!email) { email = emailCua_(token); nho.put(k, email, 600); }
  if (EMAIL.indexOf(email) < 0) throw new Error('khong-co-quyen');
}

function emailCua_(token) {
  const r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FIREBASE_KEY,
    { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: token }), muteHttpExceptions: true });
  let u = null; try { u = (JSON.parse(r.getContentText()).users || [])[0]; } catch (e) { }
  if (r.getResponseCode() === 200 && u && u.emailVerified) return String(u.email).toLowerCase();
  // Khoá web có thể chỉ cho gọi từ trang của bạn. Khi đó thử mở đúng hồ sơ của người này: Firestore chỉ cho chính chủ đọc.
  const p = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(token.split('.')[1])).getDataAsString());
  if (r.getResponseCode() === 403 && p.sub && p.email_verified && p.aud === FIREBASE_DU_AN) {
    const f = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + FIREBASE_DU_AN + '/databases/(default)/documents/users/' + encodeURIComponent(p.sub) + '?mask.fieldPaths=v',
      { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true });
    if (f.getResponseCode() === 200) return String(p.email).toLowerCase();
  }
  throw new Error('het-phien');
}

/* ============================ GOM SỐ LIỆU ============================ */

/** Chạy tay một lần để cấp quyền và xem script đọc được những gì. */
function kiemTra() {
  const k = tongHop_(true);
  Logger.log('Bài: ' + (k.bai ? k.bai.ds.length : 'lỗi') + ' · Dòng quảng cáo: ' + (k.ads ? k.ads.ngay.length : 'lỗi') + ' · Khách CRM: ' + (k.crm ? k.crm.tong : 'lỗi') +
    ' · Getfly: ' + (k.getfly ? k.getfly.lan : 'lỗi') + ' · YouTube: ' + (k.youtube ? Object.keys(k.youtube).map(x => k.youtube[x].length).join(',') : 'lỗi') + ' · Lỗi: ' + JSON.stringify(k.loi));
}

function tongHop_(moi) {
  const nho = CacheService.getScriptCache();
  if (!moi) { const s = nho.get('goi'); if (s) try { return JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(s), 'application/x-gzip')).getDataAsString('UTF-8')); } catch (e) { } }
  const D = docTatCa_(), kq = { v: 1, luc: Date.now(), hom: ngay_(new Date()), loi: {} };
  [['bai', bai_], ['ads', ads_], ['crm', crm_], ['getfly', getfly_], ['youtube', youtube_]].forEach(([ten, fn]) => {
    try { kq[ten] = fn(D); } catch (e) { kq[ten] = null; kq.loi[ten] = String((e && e.message) || e).slice(0, 180); }
  });
  try { nho.put('goi', Utilities.base64Encode(Utilities.gzip(Utilities.newBlob(JSON.stringify(kq), 'application/json', 'g')).getBytes()), NHO_GIAY); } catch (e) { }
  return kq;
}

const ngay_ = d => Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
const lui_ = n => ngay_(new Date(Date.now() - n * 864e5));
const so_ = x => { const n = Number(String(x == null ? '' : x).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
const chu_ = (x, n) => String(x == null ? '' : x).replace(/\s+/g, ' ').trim().slice(0, n || 200);
/** Số ngày của Google Sheet → mili giây. Sheet đang để giờ Việt Nam (GMT+7). */
const gio_ = x => (typeof x === 'number' && x > 20000 ? Math.round((x - 25569) * 864e5 - 7 * 36e5) : 0);
/** Bảng [[tiêu đề], …] → [{cột: giá trị}]. */
function dong_(v) { const h = (v && v[0]) || []; return (v || []).slice(1).map(r => { const o = {}; h.forEach((c, i) => o[c] = r[i] == null ? '' : r[i]); return o; }); }

/** Đọc mọi bảng cùng lúc cho nhanh. Bảng dài (quảng cáo, sổ cái) chỉ lấy phần cuối. */
function docTatCa_() {
  const tok = ScriptApp.getOAuthToken(), goc = 'https://sheets.googleapis.com/v4/spreadsheets/';
  const goi = ds => UrlFetchApp.fetchAll(ds.map(u => ({ url: u, headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true }))).map(r => {
    let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) { }
    return r.getResponseCode() === 200 ? j : { _loi: (j.error && j.error.message) || 'HTTP ' + r.getResponseCode() };
  });
  const dai = ['adsKt', 'adsMt', 'getfly'], hang = {};
  goi(dai.map(k => goc + SHEET[k] + '?fields=sheets.properties(title,gridProperties.rowCount)')).forEach((j, i) => {
    hang[dai[i]] = {}; (j.sheets || []).forEach(s => hang[dai[i]][s.properties.title] = s.properties.gridProperties.rowCount);
  });
  const cuoi = (k, tab, cot, n) => { const h = (hang[k] || {})[tab] || 1000; return tab + '!A' + Math.max(2, h - n + 1) + ':' + cot + h; };
  const can = {
    bai: ['Bai_dang!A1:Y', 'Page!A1:D', 'Tuyen_bai!A1:I', 'Log!A1:B'],
    adsKt: ['Raw!A1:L1', cuoi('adsKt', 'Raw', 'L', 7000), 'Accounts!A1:K', 'Projects!A1:B', cuoi('adsKt', 'Log', 'B', 1000), 'Settings!A1:B'],
    adsMt: ['Raw!A1:L1', cuoi('adsMt', 'Raw', 'L', 3500), 'Accounts!A1:J', cuoi('adsMt', 'Log', 'B', 400)],
    crm: ['Leads!B1:B', 'Leads!L1:L', 'Pages!A1:F'],
    getfly: [cuoi('getfly', 'NhatKy', 'G', 110), cuoi('getfly', 'NhatKy', 'H', 3).replace(/!A/, '!H')],
  };
  const ten = Object.keys(can), D = {};
  goi(ten.map(k => goc + SHEET[k] + '/values:batchGet?majorDimension=ROWS&valueRenderOption=' + (k === 'getfly' ? 'UNFORMATTED_VALUE' : 'FORMATTED_VALUE') +
    '&' + can[k].map(r => 'ranges=' + encodeURIComponent(r)).join('&'))).forEach((j, i) => {
      D[ten[i]] = j._loi ? { loi: j._loi } : (j.valueRanges || []).map(x => x.values || []);
    });
  return D;
}
function lay_(D, k) { if (!D[k] || D[k].loi) throw new Error((D[k] && D[k].loi) || 'không đọc được'); return D[k]; }

/* ---------- Bàn duyệt: bài đăng theo kênh, giờ, trạng thái ---------- */
function bai_(D) {
  const [b, p, t, log] = lay_(D, 'bai'), tu = lui_(35), chiTiet = lui_(8);
  const kenh = dong_(p).filter(x => x.page_key).map(x => ({ k: x.page_key, ten: chu_(x.ten_page, 60), id: chu_(x.fb_page_id, 60), tat: x['tat (x)'] ? 1 : 0 }));
  const tuyen = dong_(t).filter(x => x.tuyen_id).map(x => ({ k: x.tuyen_id, page: x.page_key, ten: chu_(x.ten_tuyen, 60), gio: chu_(x['gio_dang (HH:mm)'], 5), tao: x['gio_tao (0-23)'] === '' ? -1 : so_(x['gio_tao (0-23)']), tat: x['tat (x)'] ? 1 : 0 }));
  const laYt = {}; kenh.forEach(x => { if (/^yt:UC/.test(x.id)) laYt[x.k] = 1; });
  const ds = dong_(b).filter(x => x.id && (x.ngay >= tu || /^(Chờ duyệt|Đang đăng|Lỗi|Đã duyệt)$/.test(x.trang_thai))).map(x => {
    const o = { id: x.id, d: x.ngay, g: ('0' + x.gio_dang).slice(-5), p: x.page_key, r: x.tuyen_id, s: x.trang_thai, k: x.kieu_dang };
    if (x.tiktok) o.tt = chu_(x.tiktok, 140);
    if (laYt[x.page_key] && x.che_do !== 'public') o.rt = x.che_do === 'unlisted' ? 2 : 1;       // video YouTube để Riêng tư hoặc ai có link mới xem
    if (x.ngay >= chiTiet) { o.n = chu_(x.tieu_de_nguon, 110); if (x.fb_link) o.l = chu_(x.fb_link, 160); if (x.cap_nhat) o.c = x.cap_nhat; }
    if (x.loi && x.trang_thai !== 'Bỏ') o.e = chu_(x.loi, 180);
    return o;
  });
  return { kenh, tuyen, ds, log: dong_(log).slice(-12).map(x => [chu_(x.thoi_gian, 20), chu_(x.noi_dung, 170)]) };
}

/* ---------- Quảng cáo ---------- */
const boDau_ = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
/** Hai bảng quảng cáo có nhiều tài khoản trùng nhau. Lấy bảng Kế toán làm gốc, bảng Mintun chỉ thêm tài khoản chưa có, nên tổng không bị cộng đôi. */
function ads_(D) {
  const [h, raw, acc, prj, log, cai] = lay_(D, 'adsKt'), tu = lui_(62), hom = lui_(0), homQua = lui_(1), n7 = lui_(7), n14 = lui_(14), n30 = lui_(30);
  let mt = null; try { mt = lay_(D, 'adsMt'); } catch (e) { }
  const tk = [], so = {}, them = (a, kt) => {
    if (!a.account_id) return; if (!(a.account_id in so)) { so[a.account_id] = tk.length; tk.push({ id: a.account_id, ten: chu_(a.name, 60), tt: so_(a.status), no: so_(a.balance), kt: 0, mt: 0, c: 0 }); }
    const x = tk[so[a.account_id]]; x[kt ? 'kt' : 'mt'] = 1; x.c = Math.max(x.c, Date.parse(a.updated || '') || 0);
  };
  dong_(acc).forEach(a => them(a, 1)); const cuaKt = {}; tk.forEach(a => cuaKt[a.id] = 1); if (mt) dong_(mt[2]).forEach(a => them(a, 0));
  const tuKhoa = dong_(prj).filter(x => x.project).map(x => [x.project, String(x.keywords || x.project).split(',').map(k => boDau_(k).trim()).filter(Boolean)]);
  const nhoDuAn = {}, duAn = ten => { if (!(ten in nhoDuAn)) { const s = boDau_(ten), f = tuKhoa.find(x => x[1].some(k => s.indexOf(k) >= 0)); nhoDuAn[ten] = f ? f[0] : ''; } return nhoDuAn[ten]; };
  const N = {}, P = {}, C = {};
  const doc = (tieuDe, dong, boQua) => {
    const cot = {}; (tieuDe[0] || []).forEach((c, i) => cot[c] = i);
    ['date', 'account_id', 'campaign_id', 'campaign_name', 'spend', 'messages', 'leads'].forEach(c => { if (cot[c] == null) throw new Error('Bảng Raw thiếu cột ' + c); });
    dong.forEach(r => {
      const d = r[cot.date], a = r[cot.account_id]; if (!(d >= tu) || !a || (boQua && boQua[a])) return;
      const v = [so_(r[cot.spend]), so_(r[cot.messages]), so_(r[cot.leads]), so_(r[cot.impressions]), so_(r[cot.link_clicks])];
      if (!(a in so)) them({ account_id: a, name: a }, !boQua);
      const k = d + '|' + so[a], x = N[k] = N[k] || [d, so[a], 0, 0, 0, 0, 0]; v.forEach((y, i) => x[i + 2] += y);
      const ten = r[cot.campaign_name] || '', da = duAn(ten) || '', l = v[1] + v[2];
      if (d >= n30) { const q = P[da] = P[da] || [da, 0, 0, 0, 0, 0, 0, 0, 0], o = d === hom ? 1 : d >= n7 ? 3 : d >= n14 ? 5 : 0; q[7] += v[0]; q[8] += l; if (o) { q[o] += v[0]; q[o + 1] += l; } }
      if ((d === hom || d === homQua) && v[0] > 0) { const q = d + '|' + r[cot.campaign_id]; C[q] = C[q] || [d === hom ? 0 : 1, chu_(ten, 90), so[a], 0, 0]; C[q][3] += v[0]; C[q][4] += l; }
    });
  };
  doc(h, raw, null); if (mt) doc(mt[0], mt[1], cuaKt);
  const tron = x => x.map(y => (typeof y === 'number' ? Math.round(y) : y)), S = {}; dong_(cai).forEach(x => S[x.key] = so_(x.value));
  return {
    ngay: Object.keys(N).sort().map(k => tron(N[k])),                  // [ngày, số thứ tự tài khoản, chi, tin nhắn, form, hiển thị, bấm link]
    tk,                                                                // kt, mt: tài khoản thuộc BM Kế toán, BM Mintun
    duAn: Object.keys(P).map(k => tron(P[k])).sort((a, b) => b[7] - a[7]).slice(0, 30),   // [dự án, chi và lead hôm nay, 7 ngày qua, 7 ngày trước đó, 30 ngày]
    cd: Object.keys(C).map(k => tron(C[k])).sort((a, b) => a[0] - b[0] || b[3] - a[3]).slice(0, 140),       // [0 hôm nay · 1 hôm qua, tên, tài khoản, chi, lead]
    capNhat: tk.reduce((m, x) => Math.max(m, x.kt ? x.c : 0), 0), capNhatMt: tk.reduce((m, x) => Math.max(m, x.mt && !x.kt ? x.c : 0), 0),
    nguong: S.spend_no_msg || 150000, loiKt: gomLoi_(log || []), loiMt: mt ? gomLoi_(mt[3] || []) : { nd: 'Không đọc được bảng Mintun Ads', lan: 1, tu: Date.now(), den: Date.now() },
  };
}
/** Lỗi lặp lại trong 24 giờ gần nhất của một bảng Log [thời gian, nội dung]. */
function gomLoi_(v) {
  const doc = s => { const m = String(s).match(/^(\d+)\/(\d+)\/(\d{4}) (\d+):(\d+):(\d+)/); return m ? Date.UTC(+m[3], m[1] - 1, +m[2], m[4] - 7, +m[5], +m[6]) : 0; };
  const L = v.map(r => [doc(r[0]), String(r[1] || '')]).filter(x => x[0] && /lỗi|error|invalid|exceeded|too many|fail/i.test(x[1]));
  const moi = L.filter(x => x[0] > Date.now() - 864e5); if (!moi.length) return null;
  const loai = s => s.replace(/^[^:]*:\s*/, '').slice(0, 60), k = loai(moi[moi.length - 1][1]), cung = L.filter(x => loai(x[1]) === k);
  return { tu: cung[0][0], den: cung[cung.length - 1][0], lan: moi.length, nd: chu_(moi[moi.length - 1][1], 170), token: /access token|session/i.test(k) ? 1 : 0 };
}

/* ---------- CRM và Getfly. Chỉ đếm, không gửi tên hay số điện thoại khách. ---------- */
function crm_(D) {
  const [ng, tt, pg] = lay_(D, 'crm'), tu = lui_(62), N = {}, T = {}; let cuoi = '', tong = 0;
  ng.slice(1).forEach(r => { const m = String(r[0] || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: (\d{1,2}):(\d{2}))?/); if (!m) return; tong++; const d = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2), g = d + ' ' + ('0' + (m[4] || 0)).slice(-2) + ':' + (m[5] || '00'); if (g > cuoi) cuoi = g; if (d >= tu) N[d] = (N[d] || 0) + 1; });
  tt.slice(1).forEach(r => { const k = chu_(r[0], 30); if (k) T[k] = (T[k] || 0) + 1; });
  const P = dong_(pg), bat = P.filter(x => /true/i.test(x['Bật quét']));
  return { tong, cuoi, ngay: N, tt: T, page: bat.length, quet: bat.map(x => chu_(x['Lần quét cuối'], 14)).sort((a, b) => khoa_(a) < khoa_(b) ? 1 : -1)[0] || '',
    loi: bat.filter(x => !/^OK/.test(x['Kết quả gần nhất'] || 'OK')).map(x => [chu_(x['Tên page'], 70), chu_(x['Kết quả gần nhất'], 90)]).slice(0, 10) };
}
const khoa_ = s => { const m = String(s).match(/(\d+)\/(\d+) (\d+):(\d+)/); return m ? ('0' + m[2]).slice(-2) + ('0' + m[1]).slice(-2) + ('0' + m[3]).slice(-2) + ('0' + m[4]).slice(-2) : ''; };
function getfly_(D) {
  const [v, ct] = lay_(D, 'getfly'), L = v.filter(r => gio_(r[0])); if (!L.length) throw new Error('Nhật ký trống');
  const hom = lui_(0), cuoi = L[L.length - 1], nay = L.filter(r => ngay_(new Date(gio_(r[0]))) === hom), P = {};
  const nd = String((ct.length && ct[ct.length - 1][0]) || ''); (nd.match(/Chưa map page\/dự án: "([^"]+)"/g) || []).forEach(s => { const id = s.match(/"([^"]+)"/)[1]; P[id] = (P[id] || 0) + 1; });
  let ten = {}; try { dong_(lay_(D, 'crm')[2]).forEach(x => ten[x['Page ID']] = chu_(x['Tên page'], 70)); } catch (e) { }
  return { lan: gio_(cuoi[0]), day: nay.reduce((n, r) => n + so_(r[3]), 0), loi: nay.reduce((n, r) => n + so_(r[5]), 0), chuaMap: Object.keys(P).filter(k => k !== 'TEST').map(k => [ten[k] || k, P[k]]).sort((a, b) => b[1] - a[1]) };
}

/* ---------- YouTube: số xem 15 video gần nhất, lấy từ nguồn cấp công khai của kênh ---------- */
function youtube_() {
  const ra = {};
  Object.keys(YOUTUBE).forEach(k => {
    const r = UrlFetchApp.fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + YOUTUBE[k], { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error('YouTube HTTP ' + r.getResponseCode());
    ra[k] = (r.getContentText().match(/<entry>[\s\S]*?<\/entry>/g) || []).map(e => {
      const g = re => (e.match(re) || [])[1] || '';
      return { id: g(/<yt:videoId>([^<]+)/), t: chu_(g(/<title>([^<]*)/).replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'), 110), luc: Date.parse(g(/<published>([^<]+)/)) || 0, xem: so_(g(/statistics views="(\d+)"/)), thich: so_(g(/starRating count="(\d+)"/)) };
    }).filter(x => x.id);
  });
  return ra;
}
