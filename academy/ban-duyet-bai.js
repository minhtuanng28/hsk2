/*
 * BÀN DUYỆT BÀI – module gắn vào phòng làm việc MKT của Học viện
 *
 * Cách dùng:
 *   <div id="ban-duyet-bai"></div>
 *   <script src="ban-duyet-bai.js"></script>
 *   <script>
 *     BanDuyetBai.init({
 *       container: '#ban-duyet-bai',
 *       onBadge: n => { ... hiện số n trên toà nhà phòng MKT ... },
 *       onMo: () => { ... chuyển nhân vật / màn hình sang phòng MKT ... },
 *       onLamVideo: (bai, url) => { ... mở Tin → Video (mặc định mở tab mới) ... },
 *     });
 *     BanDuyetBai.kiemTraKhiMo();   // gọi 1 lần khi mở app
 *   </script>
 *
 * URL Web App và mã bàn duyệt KHÔNG nằm trong code: bấm "Cài đặt" trên bàn duyệt
 * để nhập, chúng được lưu trong trình duyệt của từng máy.
 * Muốn xem thử không cần backend: BanDuyetBai.init({ container, demo: true }).
 */
(function () {
  'use strict';

  const LS = { url: 'bdb_api_url', key: 'bdb_key' };
  const TT = { CHO: 'Chờ duyệt', DUYET: 'Đã duyệt', DANG_DANG: 'Đang đăng', DANG: 'Đã đăng', BO: 'Bỏ', HET: 'Hết hạn', LOI: 'Lỗi' };
  const NHOM = [
    { id: 'can', ten: 'Cần duyệt', tt: [TT.CHO, TT.LOI] },
    { id: 'lich', ten: 'Lịch đăng', tt: [TT.CHO, TT.DUYET, TT.DANG_DANG] },
    { id: 'cho_dang', ten: 'Chờ đăng', tt: [TT.DUYET, TT.DANG_DANG] },
    { id: 'da_dang', ten: 'Đã đăng', tt: [TT.DANG] },
    { id: 'nhom', ten: 'Chia sẻ nhóm', tt: [] },
    { id: 'khac', ten: 'Bỏ / hết hạn', tt: [TT.BO, TT.HET] },
  ];

  const st = { root: null, bai: [], tuyen: [], nhom: 'can', locPage: '', focusId: '', demo: false, onBadge: null, onMo: null, onLamVideo: null, tinVideo: '/tin-video/', dangLam: {}, panel: '', coNgay: false, ky: 0, kieuLich: 'tuan', loaiLich: '', chonLich: '', nhomDau: '' };
  /** Chỉ nhúng bản xem trước video từ Google Drive. */
  const driveXem = u => /^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/preview$/.test(String(u || '')) ? String(u) : '';
  const anhAnToan = a => /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(String(a || '')) ? String(a) : '';

  /* ---------------- ngày ---------------- */
  const isoNgay = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const homNayIso = () => isoNgay(new Date());
  const docNgay = (s, kieu) => { const [y, m, d] = String(s).split('-').map(Number); return y && d ? new Date(y, m - 1, d).toLocaleDateString('vi-VN', kieu || { weekday: 'short', day: '2-digit', month: '2-digit' }) : String(s || ''); };
  const quaGio = (ngay, gio) => { const n = new Date(), g = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); return ngay < homNayIso() || (ngay === homNayIso() && gio <= g); };

  /* ---------------- lưu cấu hình trên máy ---------------- */
  const store = {
    get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
  };

  /* ---------------- gọi API ---------------- */
  async function api(action, data) {
    if (st.demo) return Demo.api(action, data || {});
    const url = store.get(LS.url), key = store.get(LS.key);
    if (!url || !key) throw new Error('Chưa cài URL Web App hoặc mã bàn duyệt (bấm Cài đặt).');
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action, key }, data || {})),
    });
    const j = await res.json();
    if (!j.ok) throw new Error(j.loi || 'Có lỗi');
    return j;
  }

  /* ---------------- tiện ích ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tenMien = u => { const m = String(u || '').match(/^https?:\/\/(?:www\.)?([^/]+)/i); return m ? m[1] : ''; };
  /** Chỉ cho phép link http(s) – chặn javascript:, data: từ nguồn RSS độc hại. */
  const safeUrl = u => /^https?:\/\/[^\s"'<>]+$/i.test(String(u || '')) ? String(u) : '';
  const MAU = ['', 'm1', 'm2', 'm3', 'm4', 'm5'];
  const mauTuyen = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return MAU[h % MAU.length]; };
  const nhieuPage = () => new Set(st.tuyen.map(t => t.page_key)).size > 1;
  const tag = b => `<span class="bdb-tag ${mauTuyen(b.tuyen_id)}">${esc(b.ten_tuyen || b.tuyen_id)}</span>` +
    (nhieuPage() ? `<span class="bdb-page">${esc(b.ten_page || b.page_key)}</span>` : '');

  function toast(html, opts) {
    opts = opts || {};
    injectCss();
    let wrap = document.querySelector('.bdb-toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'bdb-toasts'; document.body.appendChild(wrap); }
    const t = document.createElement('div');
    t.className = 'bdb-toast' + (opts.loai ? ' bdb-toast-' + opts.loai : '');
    t.innerHTML = html;
    wrap.appendChild(t);
    const dong = () => { t.classList.add('bdb-out'); setTimeout(() => t.remove(), 250); };
    t.querySelectorAll('[data-dong]').forEach(b => b.addEventListener('click', dong));
    if (opts.tuDong !== false) setTimeout(dong, opts.ms || 4000);
    return t;
  }

  /* ---------------- CSS ---------------- */
  function injectCss() {
    if (document.getElementById('bdb-css')) return;
    const s = document.createElement('style');
    s.id = 'bdb-css';
    s.textContent = `
.bdb{--bdb-bg:#fff;--bdb-soft:#f5f5f2;--bdb-line:#e3e1da;--bdb-text:#1f1f1d;--bdb-mute:#6b6a64;--bdb-acc:#1d6fd6;--bdb-ok:#1d8a5a;--bdb-bad:#c0392b;--bdb-warn:#b7791f;
 font:14px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--bdb-text);max-width:760px;margin:0 auto}
@media (prefers-color-scheme:dark){.bdb{--bdb-bg:#22221f;--bdb-soft:#2b2b28;--bdb-line:#3a3a36;--bdb-text:#ecebe6;--bdb-mute:#a3a29b}}
.bdb *{box-sizing:border-box}
.bdb-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.bdb-head h2{font-size:18px;font-weight:600;margin:0;flex:1}
.bdb-head small{color:var(--bdb-mute);font-weight:400;margin-left:6px}
.bdb button{font:inherit;border:1px solid var(--bdb-line);background:var(--bdb-bg);color:var(--bdb-text);border-radius:8px;padding:6px 12px;cursor:pointer}
.bdb button:hover{border-color:var(--bdb-mute)}
.bdb button:disabled{opacity:.5;cursor:default}
.bdb .bdb-pri{background:var(--bdb-acc);border-color:var(--bdb-acc);color:#fff}
.bdb .bdb-danger{color:var(--bdb-bad)}
.bdb-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.bdb-chip{border-radius:999px!important;padding:4px 12px!important;font-size:13px}
.bdb-chip.on{background:var(--bdb-text)!important;color:var(--bdb-bg)!important;border-color:var(--bdb-text)!important}
.bdb-panel{background:var(--bdb-soft);border:1px solid var(--bdb-line);border-radius:12px;padding:12px;margin-bottom:12px;display:grid;gap:8px}
.bdb input,.bdb select,.bdb textarea{font:inherit;color:var(--bdb-text);background:var(--bdb-bg);border:1px solid var(--bdb-line);border-radius:8px;padding:6px 10px;width:100%}
.bdb textarea{resize:vertical}
.bdb-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.bdb-row>label{display:flex;gap:6px;align-items:center;color:var(--bdb-mute);font-size:13px}
.bdb-row>label input,.bdb-row>label select{width:auto}
.bdb-card{background:var(--bdb-bg);border:1px solid var(--bdb-line);border-radius:12px;padding:14px;margin-bottom:12px;display:grid;gap:10px}
.bdb-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px;color:var(--bdb-mute)}
.bdb-meta a{color:inherit}
.bdb-tag{font-size:12px;font-weight:600;padding:2px 8px;border-radius:6px;background:#e8f0fd;color:#174a8c}
.bdb-tag.m1{background:#fdf0e3;color:#8a4a12}.bdb-tag.m2{background:#e6f4ec;color:#1d6b45}.bdb-tag.m3{background:#f3e8fb;color:#6a2d8f}.bdb-tag.m4{background:#fbe8ee;color:#8f2d4f}.bdb-tag.m5{background:#e6f3f5;color:#1d5f6b}
.bdb-page{font-size:12px;padding:2px 8px;border-radius:6px;border:1px solid var(--bdb-line)}
.bdb-warn{color:var(--bdb-warn);font-size:13px}
.bdb-st{font-size:12px;padding:2px 8px;border-radius:6px;background:var(--bdb-soft)}
.bdb-st.loi{background:#fbe9e7;color:var(--bdb-bad)}
.bdb-st.duyet{background:#e6f4ec;color:var(--bdb-ok)}
.bdb-fb{border:1px solid var(--bdb-line);border-radius:10px;overflow:hidden}
.bdb-fb-head{display:flex;gap:10px;align-items:center;padding:10px 12px 4px}
.bdb-av{width:34px;height:34px;border-radius:50%;background:var(--bdb-acc);color:#fff;display:grid;place-items:center;font-weight:600;font-size:13px}
.bdb-fb-head small{display:block;color:var(--bdb-mute);font-size:12px}
.bdb-fb textarea{border:0;border-radius:0;padding:8px 12px;min-height:240px;background:transparent}
.bdb-fb-text{padding:8px 12px;white-space:pre-wrap}
.bdb-media img{display:block;width:100%;max-height:360px;object-fit:cover}
.bdb-noimg{padding:28px;text-align:center;color:var(--bdb-mute);background:var(--bdb-soft);font-size:13px}
.bdb-link{background:var(--bdb-soft);padding:10px 12px;border-top:1px solid var(--bdb-line)}
.bdb-link small{color:var(--bdb-mute);text-transform:uppercase;font-size:11px;letter-spacing:.03em}
.bdb-link div{font-weight:600}
.bdb-err{color:var(--bdb-bad);font-size:13px}
.bdb-empty{text-align:center;color:var(--bdb-mute);padding:32px 12px;border:1px dashed var(--bdb-line);border-radius:12px}
.bdb-busy{opacity:.6;pointer-events:none}
.bdb-toasts{position:fixed;bottom:16px;right:16px;left:auto;z-index:99999;display:grid;gap:8px;max-width:340px}
.bdb-toast{font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#1f1f1d;color:#fff;border-radius:12px;padding:12px 14px;box-shadow:0 6px 24px rgba(0,0,0,.18);transition:opacity .25s,transform .25s}
.bdb-toast b{display:block;margin-bottom:2px}
.bdb-toast-can{background:#1d6fd6}
.bdb-toast-loi{background:#c0392b}
.bdb-toast .bdb-tbtn{margin-top:8px;display:flex;gap:6px}
.bdb-toast button{font:inherit;font-size:13px;border:0;border-radius:8px;padding:5px 10px;cursor:pointer;background:rgba(255,255,255,.18);color:#fff}
.bdb-toast button.bdb-pri{background:#fff;color:#1d6fd6}
.bdb-out{opacity:0;transform:translateY(6px)}
.bdb-vid{background:#000;display:grid;place-items:center;position:relative}
.bdb-vid img,.bdb-vid iframe{display:block;width:100%;max-width:320px;aspect-ratio:9/16;border:0;object-fit:cover}
.bdb-vid.ngang img,.bdb-vid.ngang iframe{max-width:100%;aspect-ratio:16/9}
.bdb-vid.vuong img,.bdb-vid.vuong iframe{max-width:420px;aspect-ratio:1/1}
.bdb .bdb-play{position:absolute;inset:auto auto 50% 50%;transform:translate(-50%,50%);border-radius:999px;padding:10px 18px;background:rgba(0,0,0,.65);color:#fff;border-color:rgba(255,255,255,.4);font-weight:600}
.bdb-vtag{font-size:12px;font-weight:600;padding:2px 8px;border-radius:6px;background:#f3e8fb;color:#6a2d8f}
.bdb-vhint{font-size:12px;color:var(--bdb-mute);padding:6px 12px;background:var(--bdb-soft);border-top:1px solid var(--bdb-line)}
.bdb .bdb-mkv{border-color:#8b5cf6;color:#6a2d8f}
.bdb.rong-lich{max-width:none}
.bdb-bang{display:grid;gap:10px}.bdb-loc{gap:10px 14px}.bdb-loc select{width:auto}
.bdb-seg{display:flex;border:1px solid var(--bdb-line);border-radius:8px;overflow:hidden}.bdb .bdb-seg button{border:0;border-radius:0;padding:6px 12px;color:var(--bdb-mute)}.bdb .bdb-seg button[aria-pressed=true]{background:var(--bdb-text);color:var(--bdb-bg)}
.bdb-ky{display:flex;align-items:center;gap:8px;margin-left:auto}.bdb-ky b{min-width:132px;text-align:center;font-variant-numeric:tabular-nums}
.bdb-so{display:flex;flex-wrap:wrap;gap:4px 18px;color:var(--bdb-mute);font-size:13px}.bdb-so b{color:var(--bdb-text);font-size:16px;font-variant-numeric:tabular-nums}.bdb-so .bdb-canh b{color:inherit}
.bdb-tuan{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.bdb-thu{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;font-size:12px;color:var(--bdb-mute);padding:0 8px;margin-bottom:-6px}
.bdb-ngay{background:var(--bdb-soft);border:1px solid var(--bdb-line);border-radius:10px;padding:8px;display:grid;gap:6px;align-content:start;min-height:220px;min-width:0}
.bdb-tuan.thang .bdb-ngay{min-height:104px;gap:4px}
.bdb-ngay>b{font-size:13px}.bdb-ngay>i{color:var(--bdb-mute);font-size:13px;font-style:normal}.bdb-ngay.nay{border-color:var(--bdb-acc);box-shadow:inset 0 2px 0 var(--bdb-acc)}.bdb-ngay.qua{opacity:.72}.bdb-ngay.ngoai{opacity:.45}.bdb-ngay.tha{outline:2px dashed var(--bdb-acc);outline-offset:-2px}
.bdb .bdb-lich{display:block;width:100%;text-align:left;font-size:12.5px;line-height:1.35;padding:6px 8px;border-left:4px solid var(--bdb-ok);overflow-wrap:anywhere}
.bdb .bdb-lich[draggable]{cursor:grab}.bdb .bdb-lich.keo{opacity:.4}
.bdb .bdb-lich.cho{border-style:dashed;border-left:4px dashed var(--bdb-warn)}.bdb .bdb-lich.xong{opacity:.75;border-left-color:var(--bdb-mute)}.bdb .bdb-lich.loi{border-left-color:var(--bdb-bad)}
.bdb-lich img{display:block;width:100%;height:92px;object-fit:cover;object-position:50% 22%;border-radius:6px;margin-bottom:6px}
.bdb-lich span{display:block}.bdb-lt{color:var(--bdb-mute)}.bdb-lt b{color:var(--bdb-text);font-variant-numeric:tabular-nums}.bdb-lt2{font-weight:600;display:-webkit-box!important;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.bdb-lich small{display:block;color:var(--bdb-mute);margin-top:2px}
.bdb-tuan.thang .bdb-lich{padding:3px 6px;font-size:12px}.bdb-tuan.thang .bdb-lt2{-webkit-line-clamp:1;font-weight:400}.bdb-tuan.thang .bdb-lich small:not(.bdb-canh){display:none}
.bdb .bdb-canh{color:var(--bdb-bad);font-size:13px}.bdb .bdb-lich .bdb-canh{font-size:12px;color:var(--bdb-bad)}
.bdb-nen{position:fixed;inset:0;background:rgba(0,0,0,.45);display:grid;place-items:center;z-index:99990;padding:16px}
.bdb-hop{background:var(--bdb-bg);border-radius:14px;padding:16px;width:min(520px,100%);max-height:90vh;overflow:auto;display:grid;gap:14px}.bdb-hop img{width:84px;aspect-ratio:9/16;object-fit:cover;border-radius:8px}.bdb-ht{font-size:16px;overflow-wrap:anywhere}
.bdb-chu{font-size:13px;color:var(--bdb-mute)}
@media (max-width:760px){.bdb-tuan,.bdb-tuan.thang{grid-template-columns:1fr}.bdb-thu{display:none}.bdb-ngay,.bdb-tuan.thang .bdb-ngay{min-height:0}.bdb-tuan.thang .bdb-ngay.rong,.bdb-tuan.thang .bdb-ngay.ngoai{display:none}.bdb-ky{margin-left:0;width:100%;justify-content:space-between}.bdb-tuan .bdb-lich{display:grid;grid-template-columns:54px 1fr;column-gap:10px;align-content:start}.bdb-tuan .bdb-lich>*{grid-column:2}.bdb-tuan .bdb-lich img{grid-column:1;grid-row:1/6;width:54px;height:80px;margin:0}.bdb-tuan .bdb-lich:not(:has(img)){display:block}.bdb-row input[type=date],.bdb-row input[type=time]{font-size:16px}}
@media (max-width:480px){.bdb-toasts{left:12px;right:12px;bottom:12px;max-width:none}}
`;
    document.head.appendChild(s);
  }

  /* ---------------- render ---------------- */
  function demNhom(id) {
    const n = NHOM.find(x => x.id === id);
    return baiDangLoc().filter(b => n.tt.includes(b.trang_thai)).length;
  }

  function baiDangLoc() { return st.bai.filter(b => !st.locPage || b.page_key === st.locPage); }

  function render() {
    if (!st.root) return;
    const nhom = NHOM.find(x => x.id === st.nhom);
    const ds = baiDangLoc().filter(b => nhom.tt.includes(b.trang_thai));
    const pages = [...new Map(st.tuyen.map(t => [t.page_key, t.ten_page])).entries()];
    const homNay = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' });

    st.root.innerHTML = `
<div class="bdb${st.nhom === 'lich' ? ' rong-lich' : ''}">
  <div class="bdb-head">
    <h2>${st.nhom === 'lich' ? 'Lịch đăng' : st.nhom === 'nhom' ? 'Chia sẻ nhóm' : 'Bàn duyệt bài'}<small>${esc(homNay)}${st.demo ? ' · chế độ demo' : ''}</small></h2>
    <button data-bdb="lam_moi">Làm mới</button>
    <button data-bdb="mo_panel" data-panel="nguon">+ Thêm nguồn</button>
    <button data-bdb="mo_panel" data-panel="cai_dat">Cài đặt</button>
  </div>
  ${st.panel === 'nguon' ? panelNguon() : ''}
  ${st.panel === 'cai_dat' ? panelCaiDat() : ''}
  <div class="bdb-chips">
    ${pages.length > 1 && st.nhom !== 'lich' ? `<select class="bdb-locpage" style="width:auto"><option value="">Tất cả page</option>${pages.map(([k, t]) => `<option value="${esc(k)}" ${k === st.locPage ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>` : ''}
    ${NHOM.filter(n => n.id === 'lich' ? st.coNgay : n.id !== 'nhom' || window.ChiaSeNhom).map(n => `<button class="bdb-chip ${n.id === st.nhom ? 'on' : ''}" data-bdb="nhom" data-nhom="${n.id}">${n.ten}${['lich', 'nhom'].includes(n.id) ? '' : ` (${demNhom(n.id)})`}</button>`).join('')}
  </div>
  ${st.nhom === 'lich' ? lichTuan() : st.nhom === 'nhom' ? '<div class="bdb-csn"></div>' : ds.length ? ds.map(the).join('') : rong()}
</div>`;
    const csn = st.root.querySelector('.bdb-csn');
    if (csn && window.ChiaSeNhom) ChiaSeNhom.gan(csn, { bai: baiDangLoc().filter(b => b.kenh !== 'youtube'), dangTai: !st.tuyen.length, toast, anh: anhAnToan, ngay: docNgay });
  }

  /* ---------------- bảng lịch đăng ---------------- */
  const DANG_CHO = [TT.CHO, TT.DUYET];                 // còn dời lịch được
  const TREN_LICH = [TT.CHO, TT.DUYET, TT.DANG_DANG, TT.DANG, TT.LOI];
  const cong = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const ngan = s => String(s).slice(8, 10) + '/' + String(s).slice(5, 7);
  const ten = b => String(b.tieu_de_nguon || b.noi_dung || 'Bài chưa có tiêu đề');
  /** Các ngày đang hiện: tuần từ thứ Hai, hoặc trọn các tuần của tháng. */
  function khoang() {
    const h = new Date(); h.setHours(12, 0, 0, 0);
    if (st.kieuLich === 'thang') {
      const d1 = new Date(h.getFullYear(), h.getMonth() + st.ky, 1, 12), cuoi = new Date(h.getFullYear(), h.getMonth() + st.ky + 1, 0, 12), dau = cong(d1, -((d1.getDay() + 6) % 7)), so = Math.ceil((((d1.getDay() + 6) % 7) + cuoi.getDate()) / 7) * 7;
      return { ngay: Array.from({ length: so }, (_, k) => isoNgay(cong(dau, k))), nhan: 'Tháng ' + (d1.getMonth() + 1) + '/' + d1.getFullYear(), thang: isoNgay(d1).slice(0, 7) };
    }
    const dau = cong(h, -((h.getDay() + 6) % 7) + st.ky * 7), ngay = Array.from({ length: 7 }, (_, k) => isoNgay(cong(dau, k)));
    return { ngay, nhan: ngan(ngay[0]) + ' đến ' + ngan(ngay[6]), thang: '' };
  }
  /** Trùng giờ trên cùng page, hoặc cùng một nội dung còn chờ đăng hai lần. */
  function canhBao(b) {
    if (!DANG_CHO.includes(b.trang_thai)) return [];
    const kia = st.bai.filter(x => x !== b && DANG_CHO.includes(x.trang_thai) && x.page_key === b.page_key), o = [];
    if (kia.some(x => x.ngay === b.ngay && x.gio_dang === b.gio_dang)) o.push('trùng giờ');
    if (b.tieu_de_nguon && kia.some(x => x.tieu_de_nguon === b.tieu_de_nguon)) o.push('trùng nội dung');
    return o;
  }
  const loaiLich = b => st.loaiLich === 'video' ? b.kieu_dang === 'video' : st.loaiLich === 'bai' ? b.kieu_dang !== 'video' : true;
  const lopLich = b => ({ [TT.CHO]: 'cho', [TT.DANG]: 'xong', [TT.LOI]: 'loi', [TT.DANG_DANG]: 'xong' })[b.trang_thai] || 'duyet';

  function lichTuan() {
    const { ngay, nhan, thang } = khoang(), nay = homNayIso(), tuan = st.kieuLich !== 'thang';
    const bai = baiDangLoc().filter(b => TREN_LICH.includes(b.trang_thai) && loaiLich(b)), ky = bai.filter(b => ngay.includes(b.ngay) && (!thang || b.ngay.startsWith(thang)));
    const dem = s => ky.filter(b => b.trang_thai === s).length, xungDot = ky.filter(b => canhBao(b).length).length, trong = ngay.filter(n => n >= nay && (!thang || n.startsWith(thang)) && !ky.some(b => b.ngay === n)).length;
    const pages = [...new Map(st.tuyen.map(x => [x.page_key, x.ten_page])).entries()], nut = (ds, dang, act, nhanNhom) => `<div class="bdb-seg" role="group" aria-label="${nhanNhom}">${ds.map(([k, x]) => `<button data-bdb="${act}" data-v="${esc(k)}" aria-pressed="${k === dang}">${esc(x)}</button>`).join('')}</div>`;
    const the1 = b => {
      const w = canhBao(b), keo = DANG_CHO.includes(b.trang_thai), anh = tuan && anhAnToan(b.anh);
      return `<button class="bdb-lich ${lopLich(b)}" data-bdb="xem_lich" data-id="${esc(b.id)}"${keo ? ' draggable="true"' : ''} title="${esc(ten(b))}">${anh ? `<img alt="" src="${esc(anh)}" draggable="false">` : ''}<span class="bdb-lt"><b>${esc(b.gio_dang)}</b> ${b.kieu_dang === 'video' ? 'Video' : 'Bài'} · ${esc(b.ten_tuyen || b.tuyen_id)}</span><span class="bdb-lt2">${esc(ten(b))}</span><small>${esc(b.trang_thai)}${!st.locPage && pages.length > 1 ? ' · ' + esc(b.ten_page) : ''}</small>${w.length ? `<small class="bdb-canh">⚠ ${esc(w.join(', '))}</small>` : ''}</button>`;
    };
    const o = ngay.map(n => {
      const ds = bai.filter(b => b.ngay === n).sort((a, b) => String(a.gio_dang).localeCompare(String(b.gio_dang)));
      return `<div class="bdb-ngay${n === nay ? ' nay' : ''}${n < nay ? ' qua' : ''}${thang && !n.startsWith(thang) ? ' ngoai' : ''}${ds.length ? '' : ' rong'}" data-ngay="${n}"><b>${esc(tuan ? docNgay(n) : ngan(n))}${n === nay ? ' · hôm nay' : ''}</b>${ds.map(the1).join('') || (n >= nay ? '<i>Trống</i>' : '')}</div>`;
    }).join('');
    return `<div class="bdb-bang">
      <div class="bdb-row bdb-loc"><label>Page <select class="bdb-locpage"><option value="">Tất cả page</option>${pages.map(([k, x]) => `<option value="${esc(k)}" ${k === st.locPage ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
        ${nut([['', 'Tất cả'], ['video', 'Video'], ['bai', 'Bài viết']], st.loaiLich, 'loai_lich', 'Loại nội dung')}${nut([['tuan', 'Tuần'], ['thang', 'Tháng']], st.kieuLich, 'kieu_lich', 'Kiểu xem')}
        <div class="bdb-ky"><button data-bdb="ky" data-t="-1" aria-label="Kỳ trước">‹</button><b>${esc(nhan)}</b><button data-bdb="ky" data-t="1" aria-label="Kỳ sau">›</button>${st.ky ? '<button data-bdb="ky" data-t="0">Hôm nay</button>' : ''}</div></div>
      <div class="bdb-so"><span><b>${dem(TT.CHO)}</b> chờ duyệt</span><span><b>${dem(TT.DUYET)}</b> đã duyệt</span><span><b>${dem(TT.DANG)}</b> đã đăng</span><span><b>${trong}</b> ngày trống</span>${xungDot ? `<span class="bdb-canh"><b>${xungDot}</b> bài bị trùng</span>` : ''}</div>
      ${tuan ? '' : `<div class="bdb-thu">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span>${x}</span>`).join('')}</div>`}
      <div class="bdb-tuan ${tuan ? '' : 'thang'}">${o}</div>
      <div class="bdb-chu">Kéo thẻ sang ngày khác để dời lịch, giờ đăng giữ nguyên. Bấm vào thẻ để đổi giờ. Viền đứt là bài chờ duyệt: chưa duyệt thì tới ngày sẽ không đăng. Bài đã đăng chỉ hiện trong 7 ngày gần nhất.</div>
      ${st.chonLich ? hopLich(st.bai.find(b => String(b.id) === st.chonLich)) : ''}</div>`;
  }

  /** Tình trạng TikTok của video kênh YouTube; bảng cũ chưa có cột tiktok thì không hiện gì. */
  function dongTikTok(b) {
    if (b.tiktok === undefined) return '';
    const t = String(b.tiktok), link = safeUrl(t);
    if (link) return `<div class="bdb-row"><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Xem trên TikTok</a></div>`;
    if (/^Lỗi/.test(t)) return `<div class="bdb-err">TikTok: ${esc(t.replace(/^Lỗi:\s*/, ''))}</div>`;
    return `<div class="bdb-vhint">🎵 TikTok: ${t === 'Đã đăng' ? 'đã đăng' : t ? 'đang gửi' : b.trang_thai === TT.CHO ? 'duyệt xong sẽ lên cùng giờ với YouTube' : 'sẽ lên cùng giờ với YouTube'}</div>`;
  }

  function hopLich(b) {
    if (!b) return '';
    const sua = DANG_CHO.includes(b.trang_thai), w = canhBao(b), xem = driveXem(b.video_xem), fb = safeUrl(b.fb_link);
    return `<div class="bdb-nen" data-bdb="dong_lich"><div class="bdb-hop" role="dialog" aria-modal="true" aria-label="Lịch đăng của bài" data-id="${esc(b.id)}">
      <div class="bdb-row" style="flex-wrap:nowrap;align-items:flex-start">${anhAnToan(b.anh) ? `<img alt="" src="${esc(anhAnToan(b.anh))}">` : ''}<div style="flex:1;min-width:0"><b class="bdb-ht">${esc(ten(b))}</b><div class="bdb-chu" style="margin:4px 0 0">${esc(b.ten_page)} · ${esc(b.ten_tuyen)} · ${esc(b.trang_thai)}${b.thoi_luong ? ' · ' + esc(b.thoi_luong) + ' giây' : ''}</div>${w.length ? `<div class="bdb-canh">⚠ Bị ${esc(w.join(' và '))} với bài khác trên page này</div>` : ''}${b.loi ? `<div class="bdb-err">${esc(b.loi)}</div>` : ''}</div></div>
      ${sua ? `<div class="bdb-row"><label>Ngày đăng <input type="date" name="ngay" min="${homNayIso()}" value="${esc(b.ngay)}"></label><label>Giờ đăng <input type="time" name="gio_dang" value="${esc(b.gio_dang)}"></label><button class="bdb-pri" data-bdb="luu_lich">Lưu lịch</button></div>` : `<div class="bdb-chu">${esc(docNgay(b.ngay))} lúc ${esc(b.gio_dang)}</div>`}
      <div class="bdb-row">${b.trang_thai !== TT.DANG ? `<button data-bdb="mo_bai" data-id="${esc(b.id)}">${b.trang_thai === TT.CHO ? 'Mở để xem và duyệt' : 'Mở bài'}</button>` : ''}${xem ? `<a href="${esc(xem)}" target="_blank" rel="noopener noreferrer">Xem video</a>` : ''}${fb ? `<a href="${esc(fb)}" target="_blank" rel="noopener noreferrer">Xem trên ${b.kenh === 'youtube' ? 'YouTube' : 'Facebook'}</a>` : ''}${b.kenh === 'youtube' && safeUrl(b.tiktok) ? `<a href="${esc(safeUrl(b.tiktok))}" target="_blank" rel="noopener noreferrer">Xem trên TikTok</a>` : ''}${sua ? '<button class="bdb-danger" data-bdb="bo_lich">Bỏ bài</button>' : ''}<button data-bdb="dong_lich" style="margin-left:auto">Đóng</button></div></div></div>`;
  }

  /** Dời lịch: hiện ngay trên bảng, máy chủ báo lỗi thì trả về chỗ cũ. */
  async function doiLich(b, ngay, gio) {
    if (!b || !DANG_CHO.includes(b.trang_thai) || (ngay === b.ngay && gio === b.gio_dang)) return false;
    if (!ngay || !gio) { toast('Chọn đủ ngày và giờ', { loai: 'loi' }); return false; }
    if (ngay < homNayIso()) { toast('Không dời về ngày đã qua được', { loai: 'loi' }); return false; }
    if (b.trang_thai === TT.DUYET && quaGio(ngay, gio) && !window.confirm('Bài này đã duyệt và giờ đăng mới đã qua, nên sẽ lên page trong khoảng 15 phút. Tiếp tục?')) return false;
    const cu = [b.ngay, b.gio_dang]; b.ngay = ngay; b.gio_dang = gio; b._luu = (b._luu || 0) + 1; const lan = b._luu; render();
    try { await api('luu', { id: b.id, ngay, gio_dang: gio }); const w = canhBao(b); toast(`Đã dời sang ${esc(docNgay(ngay))} lúc ${esc(gio)}${w.length ? '<br>⚠ ' + esc(w.join(', ')) : ''}`); return true; }
    catch (e) { if (b._luu === lan) { [b.ngay, b.gio_dang] = cu; render(); } toast(`<b>Chưa dời được</b>${esc(e.message)}`, { loai: 'loi', ms: 6000 }); return false; }
  }

  function rong() {
    if (st.nhom !== 'can') return `<div class="bdb-empty">Không có bài nào ở mục này.</div>`;
    const ts = st.tuyen.filter(t => t.kenh !== 'youtube').filter(t => !st.locPage || t.page_key === st.locPage);
    return `<div class="bdb-empty">Không có bài nào cần duyệt.<br><br>
      <div class="bdb-row" style="justify-content:center">
        ${ts.map(t => `<button data-bdb="tao_lai" data-tuyen="${esc(t.tuyen_id)}">Tạo bài ${esc(t.ten_tuyen)}${nhieuPage() ? ' · ' + esc(t.ten_page) : ''}</button>`).join('')}
      </div></div>`;
  }

  function panelNguon() {
    return `<div class="bdb-panel" data-form="nguon">
  <b>Thêm nguồn cho agent</b>
  <div class="bdb-row">
    <label>Tuyến bài <select name="tuyen_id">${st.tuyen.filter(t => t.kenh !== 'youtube').map(t => `<option value="${esc(t.tuyen_id)}">${esc(t.ten_tuyen)}${nhieuPage() ? ' · ' + esc(t.ten_page) : ''}</option>`).join('')}</select></label>
  </div>
  <input name="link" placeholder="Link bài báo hoặc bài cộng đồng (có thể bỏ trống)">
  <textarea name="ghi_chu" rows="3" placeholder="Bài cộng đồng Facebook: dán nội dung bài vào đây (Facebook chặn đọc tự động). Link báo: có thể ghi chú góc viết mong muốn."></textarea>
  <div class="bdb-row"><button class="bdb-pri" data-bdb="them_nguon">Lưu nguồn</button><button data-bdb="dong_panel">Đóng</button></div>
</div>`;
  }

  function panelCaiDat() {
    return `<div class="bdb-panel" data-form="cai_dat">
  <b>Kết nối với Apps Script</b>
  <input name="url" placeholder="URL Web App (https://script.google.com/macros/s/.../exec)" value="${esc(store.get(LS.url))}">
  <input name="key" type="password" placeholder="Mã bàn duyệt (DESK_KEY)" value="${esc(store.get(LS.key))}">
  <small style="color:var(--bdb-mute)">Chỉ lưu trên trình duyệt của máy này, không đưa lên GitHub. URL phải là script.google.com.</small>
  <div class="bdb-row"><button class="bdb-pri" data-bdb="luu_cai_dat">Lưu và tải bài</button><button data-bdb="dong_panel">Đóng</button></div>
</div>`;
  }

  function the(b) {
    const sua = b.trang_thai === TT.CHO || b.trang_thai === TT.DUYET || b.trang_thai === TT.LOI;
    const stCls = b.trang_thai === TT.LOI ? 'loi' : b.trang_thai === TT.DUYET ? 'duyet' : '';
    const link = safeUrl(b.link_nguon);
    const nguon = link
      ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${esc(b.tieu_de_nguon || b.ten_nguon)}</a>`
      : esc(b.tieu_de_nguon || b.ten_nguon || '');
    const laVideo = b.kieu_dang === 'video', yt = b.kenh === 'youtube';
    const tiLe = b.ti_le === '16:9' ? 'ngang' : b.ti_le === '1:1' ? 'vuong' : '';
    const media = laVideo
      ? `<div class="bdb-vid ${tiLe}" data-vid="${esc(driveXem(b.video_xem))}">${anhAnToan(b.anh) ? `<img alt="Ảnh bìa video" src="${esc(anhAnToan(b.anh))}">` : `<div class="bdb-noimg" style="width:100%">Video trong Drive</div>`}
          ${driveXem(b.video_xem) ? `<button class="bdb-play" data-bdb="xem_video">▶ Xem video</button>` : ''}</div>
         <div class="bdb-vhint">${yt ? 'Sẽ đăng lên YouTube' + (b.ti_le === '9:16' && +b.thoi_luong <= 180 ? ' Shorts' : '') : b.ti_le === '9:16' && (!b.thoi_luong || +b.thoi_luong <= 90) ? 'Sẽ đăng dạng Reels' : 'Sẽ đăng dạng video thường'}${b.thoi_luong ? ' · ' + esc(b.thoi_luong) + ' giây' : ''}. Video vừa gửi cần Drive xử lý 1–3 phút mới xem được.</div>`
      : b.kieu_dang === 'link' && link
      ? `<div class="bdb-link"><small>${esc(tenMien(link))}</small><div>${esc(b.tieu_de_nguon)}</div></div>`
      : (b.anh ? `<div class="bdb-media"><img alt="Ảnh bài đăng" src="${esc(anhAnToan(b.anh))}"></div>`
        : `<div class="bdb-noimg">${b.co_anh ? 'Ảnh có trong Drive (không tải được bản xem trước)' : 'Chưa có ảnh: bài sẽ đăng dạng chữ. Bấm "Đổi ảnh" để lấy ảnh từ thư mục Drive.'}</div>`);

    if (b.trang_thai === TT.LOI && !b.noi_dung) {
      return `<div class="bdb-card" data-id="${esc(b.id)}">
  <div class="bdb-meta">${tag(b)}<span class="bdb-st loi">Lỗi</span><span>${esc(b.ngay)}</span></div>
  <div class="bdb-err">${esc(b.loi)}</div>
  <div class="bdb-row"><button class="bdb-pri" data-bdb="tao_lai" data-tuyen="${esc(b.tuyen_id)}">Tạo lại bài ${esc(b.ten_tuyen || b.tuyen_id)}</button><button class="bdb-danger" data-bdb="bo">Bỏ</button></div>
</div>`;
    }

    return `<div class="bdb-card" data-id="${esc(b.id)}">
  <div class="bdb-meta">
    ${tag(b)}${laVideo ? '<span class="bdb-vtag">🎬 Video</span>' : ''}
    <span class="bdb-st ${stCls}">${esc(b.trang_thai)}</span>
    <span>${esc(b.ngay)} · ${nguon}</span>
  </div>
  ${b.loi ? `<div class="bdb-err">${esc(b.loi)}</div>` : ''}
  ${b.trang_thai === TT.DANG_DANG ? `<div class="bdb-warn">Đang gửi lên ${yt ? 'YouTube' : 'Facebook'}. Nếu trạng thái này kéo dài quá 15 phút, hãy kiểm tra trên ${yt ? 'kênh' : 'page'} xem bài đã lên chưa rồi xử lý trong sheet Bai_dang. Hệ thống không tự đăng lại để tránh đăng trùng.</div>` : ''}
  <div class="bdb-fb">
    <div class="bdb-fb-head"><div class="bdb-av">${esc(String(b.ten_page || 'P').trim().charAt(0).toUpperCase())}</div><div><b>${esc(b.ten_page || 'Fanpage')}</b><small>${b.trang_thai === TT.DANG ? 'Đã đăng' : 'Đăng lúc ' + esc(b.gio_dang) + ' · ' + esc(docNgay(b.ngay))}</small></div></div>
    ${b.binh_luan && yt ? `<div class="bdb-vhint">🔗 Link repo sẽ nằm trong mô tả video</div>` : b.binh_luan ? `<div class="bdb-vhint">💬 ${/^✓/.test(b.binh_luan) ? 'Đã bình luận' : /^✗/.test(b.binh_luan) ? 'Chưa bình luận được' : 'Đăng xong sẽ tự bình luận'}: ${esc(String(b.binh_luan).replace(/^[✓✗…]\s*/, '').replace(/https:\/\//g, '').replace(/\n/g, ' · '))}</div>` : ''}
    ${yt && sua ? `<div style="padding:8px 12px 0"><input name="tieu_de" maxlength="100" aria-label="Tiêu đề trên YouTube" placeholder="Tiêu đề trên YouTube" value="${esc(b.tieu_de_nguon)}"></div>` : ''}
    ${sua ? `<textarea name="noi_dung">${esc(b.noi_dung)}</textarea>` : `<div class="bdb-fb-text">${esc(b.noi_dung)}</div>`}
    ${media}
  </div>
  ${sua ? `
  <div class="bdb-row">
    ${st.coNgay ? `<label>Ngày đăng <input type="date" name="ngay" min="${homNayIso()}" value="${esc(b.ngay)}"></label>` : ''}
    <label>Giờ đăng <input type="time" name="gio_dang" value="${esc(b.gio_dang)}"></label>
    ${yt ? `<label>Chế độ <select name="che_do">${[['public', 'Công khai'], ['unlisted', 'Ai có link mới xem'], ['private', 'Riêng tư']].map(([k, x]) => `<option value="${k}" ${k === (b.che_do || 'private') ? 'selected' : ''}>${x}</option>`).join('')}</select></label>` : ''}
    ${laVideo ? `<input type="hidden" name="kieu_dang" value="video">` : `<label>Kiểu <select name="kieu_dang">
      <option value="anh" ${b.kieu_dang !== 'link' ? 'selected' : ''}>Chỉ ảnh</option>
      ${link && !/facebook\.com|fb\.com/i.test(link) ? `<option value="link" ${b.kieu_dang === 'link' ? 'selected' : ''}>Kèm link báo</option>` : ''}
    </select></label>
    <button data-bdb="doi_anh">Đổi ảnh</button>
    <button class="bdb-mkv" data-bdb="lam_video" title="Tin → Video tự đọc báo, viết lời, đọc giọng, dựng video rồi gửi lại đây chờ duyệt"${st.dangLam[b.id] ? ' disabled' : ''}>${st.dangLam[b.id] ? '⏳ Đang dựng video…' : '🎬 Làm video'}</button>`}
  </div>
  ${yt ? '' : `<div class="bdb-row">
    <input name="ghi_chu" style="flex:1;min-width:200px" placeholder="Muốn AI sửa gì? VD: ngắn hơn, mở bài mạnh hơn, nhấn vào lãi suất">
    <button data-bdb="sua_ai">AI viết lại${b.so_lan_sua ? ' (' + esc(b.so_lan_sua) + ')' : ''}</button>
  </div>`}
  <div class="bdb-row">
    ${b.trang_thai === TT.DUYET
        ? `<button data-bdb="luu">Lưu thay đổi</button><button data-bdb="huy_duyet">Huỷ duyệt</button>`
        : `<button class="bdb-pri" data-bdb="duyet">Duyệt</button><button data-bdb="luu">Lưu nháp</button>`}
    <button class="bdb-danger" data-bdb="bo">Bỏ bài</button>
  </div>` : (safeUrl(b.fb_link) ? `<div class="bdb-row"><a href="${esc(safeUrl(b.fb_link))}" target="_blank" rel="noopener noreferrer">${yt ? 'Xem trên YouTube' : 'Xem bài trên Facebook'}</a></div>` : '')}${yt ? dongTikTok(b) : ''}
</div>`;
  }

  /* ---------------- hành động ---------------- */
  async function taiBai() {
    const root = st.root;
    const focusId = st.focusId;
    try {
      const j = await api('danh_sach');
      if (root !== st.root) return;
      st.bai = j.bai || [];
      st.tuyen = j.tuyen || [];
      st.coNgay = !!j.co_ngay;   // Apps Script bản cũ chưa nhận ngày → ẩn, tránh chọn ngày mà không có tác dụng
      if (!st.coNgay && st.nhom === 'lich') st.nhom = 'can';
      if (st.nhomDau === 'lich') { if (st.coNgay) st.nhom = 'lich'; else toast('Apps Script chưa cập nhật nên chưa xem được lịch', { loai: 'loi' }); }
      st.nhomDau = '';
      if (st.onBadge) st.onBadge(st.bai.filter(b => b.trang_thai === TT.CHO).length);
    } catch (e) {
      if (root !== st.root) return;
      st.bai = [];
      toast(`<b>Không tải được bài</b>${esc(e.message)}`, { loai: 'loi', ms: 6000 });
      if (!st.demo && (!store.get(LS.url) || !store.get(LS.key))) st.panel = 'cai_dat';
    }
    const match = focusId && st.bai.find(b => String(b.id) === focusId);
    if (match) {
      const group = NHOM.find(n => n.tt.includes(match.trang_thai));
      if (group) { st.nhom = group.id; st.locPage = ''; st.focusId = ''; }
    }
    render();
    if (match) {
      const card = Array.from(root.querySelectorAll('.bdb-card')).find(el => el.dataset.id === focusId);
      card?.classList.add('mkt-review-target');
      card?.scrollIntoView({block: 'nearest'});
    }
  }

  function giaTri(card, name) {
    const el = card && card.querySelector(`[name="${name}"]`);
    return el ? el.value : undefined;
  }

  async function onClick(ev) {
    const btn = ev.target.closest('[data-bdb]');
    if (!btn || !st.root.contains(btn)) return;
    const act = btn.dataset.bdb;
    const card = btn.closest('.bdb-card');
    const id = card && card.dataset.id;

    if (act === 'nhom') { st.nhom = btn.dataset.nhom; render(); return; }
    if (act === 'ky') { const d = Number(btn.dataset.t); st.ky = d ? st.ky + d : 0; render(); return; }
    if (act === 'kieu_lich') { st.kieuLich = btn.dataset.v; st.ky = 0; render(); return; }
    if (act === 'loai_lich') { st.loaiLich = btn.dataset.v; render(); return; }
    if (act === 'xem_lich') { st.chonLich = btn.dataset.id; render(); const f = st.root.querySelector('.bdb-hop input, .bdb-hop button'); if (f) f.focus(); return; }
    if (act === 'dong_lich') { if (btn.classList.contains('bdb-nen') && ev.target !== btn) return; st.chonLich = ''; render(); return; }
    if (act === 'luu_lich') { const h = btn.closest('.bdb-hop'), b = st.bai.find(x => String(x.id) === h.dataset.id), n = giaTri(h, 'ngay'), g = giaTri(h, 'gio_dang'); if (b && n === b.ngay && g === b.gio_dang) { st.chonLich = ''; render(); return; } st.chonLich = ''; if (!await doiLich(b, n, g)) render(); return; }
    if (act === 'bo_lich') {
      const b = st.bai.find(x => String(x.id) === btn.closest('.bdb-hop').dataset.id); if (!b || !window.confirm('Bỏ bài “' + ten(b).slice(0, 80) + '” lịch ' + b.gio_dang + ' ngày ' + docNgay(b.ngay) + '? Bài sẽ không đăng nữa.')) return;
      btn.disabled = true; try { await api('bo', { id: b.id }); b.trang_thai = TT.BO; st.chonLich = ''; render(); toast('Đã bỏ bài'); if (st.onBadge) st.onBadge(st.bai.filter(x => x.trang_thai === TT.CHO).length); } catch (e) { btn.disabled = false; toast(`<b>Chưa bỏ được</b>${esc(e.message)}`, { loai: 'loi', ms: 6000 }); }
      return;
    }
    if (act === 'mo_bai') {
      st.chonLich = '';
      const b = st.bai.find(x => String(x.id) === btn.dataset.id); if (!b) return;
      st.nhom = NHOM.find(n => n.id !== 'lich' && n.tt.includes(b.trang_thai)).id; render();
      const el = Array.from(st.root.querySelectorAll('.bdb-card')).find(c => c.dataset.id === String(b.id));
      if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    if (act === 'mo_panel') { st.panel = st.panel === btn.dataset.panel ? '' : btn.dataset.panel; render(); return; }
    if (act === 'dong_panel') { st.panel = ''; render(); return; }
    if (act === 'lam_moi') { await taiBai(); return; }
    if (act === 'xem_video') {
      const v = btn.closest('.bdb-vid'), u = driveXem(v && v.dataset.vid);
      if (u) v.innerHTML = `<iframe src="${esc(u)}" allow="autoplay; fullscreen" allowfullscreen title="Xem video"></iframe>`;
      return;
    }
    if (act === 'lam_video') {
      const b = st.bai.find(x => x.id === id); if (!b) return;
      const url = BanDuyetBai.linkLamVideo(b);
      st.dangLam[b.id] = Date.now(); render();
      if (st.onLamVideo) st.onLamVideo(b, url);
      else if (!window.open(url, '_blank')) {
        delete st.dangLam[b.id];
        render();
        toast('Hãy cho phép mở tab mới để dựng video.', { loai: 'loi' });
      }
      toast('<b>Đang dựng video</b>Tin → Video tự làm và gửi lại đây. Giữ cửa sổ đó mở tới khi xong (khoảng 1–3 phút).', { ms: 6000 });
      return;
    }
    if (act === 'luu_cai_dat') {
      const f = st.root.querySelector('[data-form="cai_dat"]');
      const url = giaTri(f, 'url').trim();
      if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
        toast('URL phải có dạng https://script.google.com/macros/s/.../exec', { loai: 'loi', ms: 6000 });
        return;
      }
      store.set(LS.url, url);
      store.set(LS.key, giaTri(f, 'key').trim());
      st.panel = '';
      await taiBai();
      return;
    }

    let data = {};
    if (act === 'them_nguon') {
      const f = st.root.querySelector('[data-form="nguon"]');
      data = { tuyen_id: giaTri(f, 'tuyen_id'), link: giaTri(f, 'link').trim(), ghi_chu: giaTri(f, 'ghi_chu').trim() };
      if (!data.link && !data.ghi_chu) { toast('Nhập link hoặc nội dung trước đã', { loai: 'loi' }); return; }
      if (data.link && !safeUrl(data.link)) { toast('Link phải bắt đầu bằng http:// hoặc https://', { loai: 'loi' }); return; }
    } else if (act === 'tao_lai') {
      data = { tuyen_id: btn.dataset.tuyen };
    } else if (id) {
      data = { id };
      if (['duyet', 'luu', 'sua_ai'].includes(act)) {
        data.noi_dung = giaTri(card, 'noi_dung');
        data.gio_dang = giaTri(card, 'gio_dang');
        data.kieu_dang = giaTri(card, 'kieu_dang');
        if (card.querySelector('[name=che_do]')) { data.che_do = giaTri(card, 'che_do'); data.tieu_de = giaTri(card, 'tieu_de').trim(); if (act === 'duyet' && !data.tieu_de) { toast('Video YouTube cần tiêu đề', { loai: 'loi' }); return; } }
        if (st.coNgay && act !== 'sua_ai') {
          data.ngay = giaTri(card, 'ngay');
          if (!data.ngay) { toast('Chọn ngày đăng trước đã', { loai: 'loi' }); return; }
        }
      }
      if (act === 'sua_ai') {
        data.ghi_chu = (giaTri(card, 'ghi_chu') || '').trim();
        if (!data.ghi_chu) { toast('Gõ yêu cầu sửa vào ô bên cạnh trước đã', { loai: 'loi' }); return; }
      }
      if (act === 'duyet' && !(data.noi_dung || '').trim()) { toast('Nội dung đang trống', { loai: 'loi' }); return; }
      if (act === 'duyet' && quaGio(data.ngay || (st.bai.find(x => x.id === id) || {}).ngay, data.gio_dang) && !window.confirm('Giờ đăng này đã qua. Duyệt thì bài sẽ được đăng trong khoảng 15 phút. Tiếp tục?')) return;
    }

    const vung = card || st.root.querySelector('.bdb');
    vung.classList.add('bdb-busy');
    const nhan = btn.textContent;
    btn.textContent = act === 'sua_ai' || act === 'tao_lai' ? 'AI đang viết…' : 'Đang xử lý…';
    try {
      const j = await api(act, data);
      if (j.thong_bao) toast(esc(j.thong_bao));
      if (act === 'them_nguon') st.panel = '';
      await taiBai();
    } catch (e) {
      toast(`<b>Chưa làm được</b>${esc(e.message)}`, { loai: 'loi', ms: 6000 });
      vung.classList.remove('bdb-busy');
      btn.textContent = nhan;
    }
  }

  /* ---------------- public ---------------- */
  const BanDuyetBai = {
    init(opts) {
      opts = opts || {};
      injectCss();
      st.demo = !!opts.demo;
      st.onBadge = opts.onBadge || null;
      st.focusId = opts.focusId || '';
      if (st.focusId) { st.nhom = 'can'; st.locPage = ''; }
      st.chonLich = ''; if (opts.nhom) { st.nhom = opts.nhom === 'lich' ? 'can' : opts.nhom; st.nhomDau = opts.nhom; }
      st.onMo = opts.onMo || null;
      st.onLamVideo = opts.onLamVideo || null;
      if (opts.tinVideoUrl) st.tinVideo = opts.tinVideoUrl;
      if (opts.apiUrl && !store.get(LS.url)) store.set(LS.url, opts.apiUrl);
      st.root = typeof opts.container === 'string' ? document.querySelector(opts.container) : opts.container;
      if (st.root) {
        st.root.addEventListener('click', onClick);
        // kéo thả trên máy tính; điện thoại thì bấm vào thẻ để chọn ngày
        let keoId = '';
        const oNgay = ev => ev.target.closest && ev.target.closest('.bdb-ngay');
        const boDanhDau = () => st.root.querySelectorAll('.tha').forEach(x => x.classList.remove('tha'));
        st.root.addEventListener('dragstart', ev => { const c = ev.target.closest('.bdb-lich[draggable]'); if (!c) return; keoId = c.dataset.id; ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData('text/plain', keoId); c.classList.add('keo'); });
        st.root.addEventListener('dragover', ev => { const o = keoId && oNgay(ev); if (!o || o.dataset.ngay < homNayIso()) return; ev.preventDefault(); if (!o.classList.contains('tha')) { boDanhDau(); o.classList.add('tha'); } });
        st.root.addEventListener('drop', ev => { const o = keoId && oNgay(ev); if (!o) return; ev.preventDefault(); const b = st.bai.find(x => String(x.id) === keoId); keoId = ''; boDanhDau(); if (b) doiLich(b, o.dataset.ngay, b.gio_dang); });
        st.root.addEventListener('dragend', () => { keoId = ''; boDanhDau(); st.root.querySelectorAll('.keo').forEach(x => x.classList.remove('keo')); });
        st.root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && st.chonLich) { ev.stopPropagation(); st.chonLich = ''; render(); } });
        st.root.addEventListener('change', ev => {
          if (ev.target.classList.contains('bdb-locpage')) { st.locPage = ev.target.value; render(); }
        });
        render();
        taiBai();
      }
      return BanDuyetBai;
    },

    /** Gọi khi mở app: báo có bài cần duyệt hay không. */
    async kiemTraKhiMo(opts) {
      opts = opts || {};
      if (opts.onMo) st.onMo = opts.onMo;
      if (opts.onBadge) st.onBadge = opts.onBadge;
      try {
        const t = await api('tom_tat');
        if (st.onBadge) st.onBadge(t.cho_duyet);
        if (t.loi) {
          toast(`<b>Agent gặp lỗi hôm nay</b>${t.loi} bài tạo không thành công.
            <div class="bdb-tbtn"><button class="bdb-pri" data-mo>Xem</button><button data-dong>Để sau</button></div>`,
            { loai: 'loi', tuDong: false });
        } else if (t.kiem_tra) {
          toast(`<b>Có ${t.kiem_tra} bài cần kiểm tra</b>Bài kẹt ở trạng thái Đang đăng, hãy xem trên page.
            <div class="bdb-tbtn"><button class="bdb-pri" data-mo>Xem</button><button data-dong>Để sau</button></div>`,
            { loai: 'loi', tuDong: false });
        } else if (t.cho_duyet) {
          toast(`<b>Có ${t.cho_duyet} bài cần bạn duyệt</b>Chưa duyệt trước 23h thì bài sẽ không được đăng.
            <div class="bdb-tbtn"><button class="bdb-pri" data-mo>Mở bàn duyệt</button><button data-dong>Để sau</button></div>`,
            { loai: 'can', tuDong: false });
        } else {
          toast(`<b>Không có bài cần duyệt</b>${t.cho_dang ? t.cho_dang + ' bài đã duyệt đang chờ tới giờ đăng.' : 'Agent sẽ tạo bài mới lúc 7h sáng.'}`);
        }
        document.querySelectorAll('.bdb-toast [data-mo]').forEach(b => b.addEventListener('click', () => {
          b.closest('.bdb-toast').remove();
          st.nhom = 'can';
          if (st.onMo) st.onMo();
          BanDuyetBai.mo();
        }));
        return t;
      } catch (e) {
        return null;
      }
    },

    mo() {
      if (st.root) {
        taiBai();
        st.root.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },

    lamMoi: () => taiBai(),

    /** Link mở Tin → Video ở chế độ tự động: dựng xong tự gửi video về bàn này, bài chữ cũ tự chuyển sang Bỏ. */
    linkLamVideo(b) {
      const u = new URL(st.tinVideo, location.href), link = safeUrl(b.link_nguon);
      if (link && !/facebook\.com|fb\.com/i.test(link)) u.searchParams.set('url', link);
      else u.searchParams.set('topic', [b.tieu_de_nguon, b.noi_dung].filter(Boolean).join('\n\n').slice(0, 1500));
      u.searchParams.set('auto', 'full'); u.searchParams.set('post', b.id); u.searchParams.set('tuyen', b.tuyen_id);
      u.searchParams.set('from', 'desk');
      return u.toString();
    },

    huyDungVideo(postId) { delete st.dangLam[postId]; },
    /** Tin → Video báo đã gửi xong (hoặc lỗi) cho bài id. */
    xongVideo(postId) { if (postId) delete st.dangLam[postId]; return taiBai(); },

    /** Cập nhật số bài chờ duyệt (không hiện thông báo). */
    async capNhatSo() {
      try { const t = await api('tom_tat'); if (st.onBadge) st.onBadge(t.cho_duyet); return t; } catch (e) { return null; }
    },
  };

  /* ---------------- dữ liệu demo ---------------- */
  const anhDemo = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420"><rect width="800" height="420" fill="#1e3a5f"/>' +
    '<rect x="40" y="40" width="720" height="340" rx="16" fill="none" stroke="#c9a961" stroke-width="2"/>' +
    '<text x="400" y="200" font-family="sans-serif" font-size="34" fill="#fff" text-anchor="middle">Ảnh từ thư mục Drive</text>' +
    '<text x="400" y="245" font-family="sans-serif" font-size="18" fill="#c9a961" text-anchor="middle">khung mẫu Canva của bạn</text></svg>');

  const Demo = {
    bai: null,
    seed() {
      const d = new Date(), ngay = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      this.bai = [
        {
          id: 'd1', ngay, page_key: 'IDC', ten_page: 'Fanpage chính', tuyen_id: 'MKT', ten_tuyen: 'Marketing', trang_thai: TT.CHO, ten_nguon: 'Nguồn demo', tieu_de_nguon: 'Bài demo: thay đổi mới của quảng cáo Reels',
          link_nguon: 'https://example.com/bai-demo-mkt', kieu_dang: 'anh', co_anh: true, anh: anhDemo, gio_dang: '11:30', so_lan_sua: 0,
          noi_dung: 'Đây là bài demo để bạn xem giao diện.\n\nKhi chạy thật, Gemini sẽ chọn 1 tin marketing nổi bật trong 48h qua và viết lại ở đây.\n\nBạn sửa trực tiếp trong ô này, hoặc gõ yêu cầu bên dưới để AI viết lại.\n\nNguồn: Nguồn demo\n#marketing #bdsmarketing',
        },
        {
          id: 'd2', ngay, page_key: 'IDC', ten_page: 'Fanpage chính', tuyen_id: 'BDS', ten_tuyen: 'Bất động sản', trang_thai: TT.CHO, ten_nguon: 'Nguồn demo', tieu_de_nguon: 'Bài demo: tin bất động sản kèm link báo',
          link_nguon: 'https://example.com/bai-demo-bds', kieu_dang: 'link', co_anh: false, gio_dang: '19:30', so_lan_sua: 0,
          noi_dung: 'Bài demo dạng kèm link báo.\n\nKhi chạy thật, đây là tin BĐS TP.HCM được viết lại theo góc nhìn người làm thị trường, cuối bài có CTA nhẹ.\n\nĐổi "Kiểu" sang "Chỉ ảnh" nếu bạn không muốn gắn link.\n\nNguồn: Nguồn demo',
        },
        {
          id: 'd3', ngay, page_key: 'IDC', ten_page: 'Fanpage chính', tuyen_id: 'MKT', ten_tuyen: 'Marketing', trang_thai: TT.DANG, ten_nguon: 'Nguồn demo', tieu_de_nguon: 'Bài demo đã đăng hôm qua',
          link_nguon: '', kieu_dang: 'anh', gio_dang: '11:30', fb_link: 'https://www.facebook.com/',
          noi_dung: 'Bài demo đã đăng. Bài đã đăng chỉ xem, không sửa.',
        },
        {
          id: 'd4', ngay, page_key: 'IDC', ten_page: 'Fanpage chính', tuyen_id: 'MKT', ten_tuyen: 'Marketing', trang_thai: TT.CHO, ten_nguon: 'Tin → Video', tieu_de_nguon: 'Video demo gửi từ Tin → Video',
          link_nguon: '', kieu_dang: 'video', co_anh: true, anh: anhDemo, gio_dang: '11:30', so_lan_sua: 0, ti_le: '9:16', thoi_luong: 42,
          noi_dung: 'Thẻ video demo. Khi chạy thật, đây là video Tin → Video vừa dựng, bấm ▶ để xem ngay trên thẻ.\n\nCaption do AI viết từ lời đọc trong video, bạn sửa rồi Duyệt là agent tự đăng Reels.\n\n#marketing',
        },
      ];
    },
    async api(action, p) {
      if (!this.bai) this.seed();
      await new Promise(r => setTimeout(r, action === 'sua_ai' || action === 'tao_lai' ? 900 : 250));
      const b = this.bai.find(x => x.id === p.id);
      const ap = () => { if (p.noi_dung) b.noi_dung = p.noi_dung; if (p.gio_dang) b.gio_dang = p.gio_dang; if (p.ngay) b.ngay = p.ngay; if (p.kieu_dang) b.kieu_dang = p.kieu_dang; if (b.kieu_dang === 'anh') { b.co_anh = true; b.anh = anhDemo; } };
      switch (action) {
        case 'tom_tat': return { ok: true, cho_duyet: this.bai.filter(x => x.trang_thai === TT.CHO).length, loi: 0, kiem_tra: 0, cho_dang: this.bai.filter(x => x.trang_thai === TT.DUYET).length };
        case 'danh_sach': return {
          ok: true, co_ngay: true, bai: this.bai.map(x => Object.assign({}, x)),
          tuyen: [{ tuyen_id: 'MKT', ten_tuyen: 'Marketing', page_key: 'IDC', ten_page: 'Fanpage chính' },
            { tuyen_id: 'BDS', ten_tuyen: 'Bất động sản', page_key: 'IDC', ten_page: 'Fanpage chính' }],
        };
        case 'duyet': ap(); b.trang_thai = TT.DUYET; return { ok: true, thong_bao: `Đã duyệt, đăng lúc ${b.gio_dang} ngày ${String(b.ngay).split("-").reverse().join("/")}` };
        case 'luu': ap(); return { ok: true, thong_bao: 'Đã lưu' };
        case 'huy_duyet': b.trang_thai = TT.CHO; return { ok: true, thong_bao: 'Đã chuyển về Chờ duyệt' };
        case 'bo': b.trang_thai = TT.BO; return { ok: true, thong_bao: 'Đã bỏ bài' };
        case 'sua_ai': ap(); b.noi_dung = '[Demo – AI đã sửa theo yêu cầu: ' + p.ghi_chu + ']\n\n' + b.noi_dung; b.so_lan_sua = (b.so_lan_sua || 0) + 1; return { ok: true, thong_bao: 'AI đã viết lại' };
        case 'doi_anh': b.kieu_dang = 'anh'; b.co_anh = true; b.anh = anhDemo; return { ok: true };
        case 'them_nguon': return { ok: true, thong_bao: 'Demo: đã thêm nguồn' };
        case 'tao_lai': return { ok: true, thong_bao: 'Demo: khi chạy thật, agent sẽ tạo bài mới ở đây' };
        default: throw new Error('Lệnh không hợp lệ');
      }
    },
  };

  window.BanDuyetBai = BanDuyetBai;
})();
