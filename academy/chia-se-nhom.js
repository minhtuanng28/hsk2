/*
 * CHIA SẺ NHÓM – chọn 2–3 nhóm Facebook hợp với video vừa lên page, soạn lời dẫn riêng cho từng nhóm.
 * Facebook đã bỏ API đăng nhóm (4/2024) nên phần này KHÔNG tự đăng: chép lời dẫn, mở nhóm, bạn tự dán và đăng.
 * Danh sách nhóm, lời dẫn và nhật ký lưu trong trình duyệt của máy này.
 */
(function () {
  'use strict';
  const LS = 'csn_v1', NGAY = 864e5, NGHI = 3, TOI_DA = 3, CHO_AI = 25000;
  const CHU_DE = { ai: 'AI, vibe code', mkt: 'Marketing', ads: 'Quảng cáo', bds: 'Bất động sản' };
  // Số liệu và nội quy đọc trên trang Giới thiệu của từng nhóm ngày 22/12/2026.
  const G = (slug, ten, cd, tv, bai, luat, them) => Object.assign({ id: slug, url: 'https://www.facebook.com/groups/' + slug, ten, cd, tv, bai, luat, vao: false, tag: '', linkBl: false }, them);
  const GOC = [
    G('vibe.coding.chua', 'Vibe Coding chưa?', ['ai'], '72K', 722, 'Bài phải liên quan AI, công nghệ. Ghi nguồn. Tag page hoặc nhóm ngoài sẽ không được duyệt. Viết đủ chữ, không viết tắt.', { vao: true }),
    G('177509761233313', 'Cộng đồng Vibe Coding - Việt Nam', ['ai'], '200K', 21, 'Đầu bài gắn hashtag: #vibe_tool cho công cụ, #vibe_workflow cho quy trình. Câu hỏi trống sẽ không được duyệt.', { vao: true, tag: '#vibe_tool' }),
    G('vibecodevietnamchiase', 'Cộng Đồng Vibe Code Việt Nam (Học Tập & Chia Sẻ)', ['ai'], '74K', 11, 'Không bán hàng, không dùng bot, không spam link.', { vao: true }),
    G('congdongvibecode', 'Cộng đồng Vibe code uy tín', ['ai'], '13K', 12, 'Nhóm không ghi nội quy riêng. Khá vắng bài.', { vao: true }),
    G('1435608931502393', 'Cộng Đồng Claude & OpenClaw & AI Agent Việt Nam', ['ai'], '207K', 406, 'Không tự quảng bá, không đăng liên kết không phù hợp.'),
    G('2700193050346256', 'Claude - Codex - Grok - Ai Agent VN', ['ai'], '74K', 371, 'Ưu tiên kiến thức, cách làm. Không kéo thành viên ra ngoài Facebook, nên để link repo ở bình luận.', { linkBl: true }),
    G('1619005472412508', 'CỘNG ĐỒNG CLAUDE AI VIỆT NAM', ['ai'], '230K', 173, 'Nhóm không ghi nội quy riêng.'),
    G('sachmarketing', 'Agentic Marketing – Chiến lược Marketing bằng AI', ['mkt', 'ads'], '55K', 51, 'Nhóm không ghi nội quy riêng.'),
    G('nacongdonghocai', 'AI Việt Nam - Ứng dụng AI trong Kinh doanh & Bán hàng', ['mkt'], '128K', 28, 'Không tự quảng bá, không đăng liên kết không phù hợp.'),
    G('tuhocquangcaoadshieuqua', 'Hội tự học chạy quảng cáo Facebook Tiktok Google ads hiệu quả', ['ads'], '774K', 815, 'Nhóm không ghi nội quy riêng. Nhiều bài mỗi ngày nên bài dễ trôi.'),
    G('2200554810089654', 'CỘNG ĐỒNG MARKETING BẤT ĐỘNG SẢN', ['bds'], '6,7K', 31, 'Cấm rao bán. Bài share từ page khác không được duyệt, vi phạm 3 lần bị cấm vĩnh viễn.'),
    G('congdongmktbds', 'Cộng Đồng Marketing Bất Động Sản', ['bds'], '14K', 10, 'Chia sẻ kinh nghiệm, case study marketing BĐS. Đúng tệp nhưng ít bài.'),
  ];

  let d = null, host = null, o = {}, chon = '', mo = '', dangViet = '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const doc = () => { let x = null; try { x = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { } return x && Array.isArray(x.nhom) ? Object.assign({ log: [], chu: {} }, x) : { nhom: GOC.map(g => ({ ...g })), log: [], chu: {} }; };
  const ghi = () => { try { localStorage.setItem(LS, JSON.stringify(d)); return true; } catch (e) { o.toast('Trình duyệt không cho lưu trên máy này', { loai: 'loi' }); return false; } };
  /** Chỉ nhận link nhóm Facebook; trả về dạng gọn hoặc rỗng. */
  const linkNhom = u => { const m = String(u || '').trim().match(/^(?:https?:\/\/)?(?:www\.|m\.|web\.)?facebook\.com\/groups\/([\w.-]+)/i); return m ? { id: m[1], url: 'https://www.facebook.com/groups/' + m[1] } : null; };

  /* ---------- chọn nhóm ---------- */
  function chuDe(b) {
    const s = (b.tieu_de_nguon + ' ' + b.noi_dung).toLowerCase(), r = [];
    if (/bất động sản|bđs|bds|batdongsan|căn hộ|môi giới|quy hoạch/.test(s)) r.push('bds');
    if (/quảng cáo|\bads\b|bidding|chiến dịch|roas|\bcpl\b/.test(s)) r.push('ads');
    if (/marketing|content|khách hàng|thương hiệu|viral|đối thủ/.test(s)) r.push('mkt');
    if (/github\.com|vibe|claude|codex|cursor|mã nguồn|repo|\bai\b/.test(s + ' ' + (b.link_nguon || ''))) r.push('ai');
    return r.length ? r : ['mkt'];
  }
  const daDang = (v, g) => d.log.find(x => x.v === v && x.g === g);
  const lanCuoi = g => Math.max(0, ...d.log.filter(x => x.g === g).map(x => x.at));
  const homNay = () => d.log.filter(x => new Date(x.at).toDateString() === new Date().toDateString()).length;
  /** Tối đa 3 nhóm: đã tham gia, đúng chủ đề, chưa nhận video này, không vừa đăng trong 3 ngày. Trải đều chủ đề trước. */
  function goiY(b) {
    const cd = chuDe(b), hop = d.nhom.filter(g => g.vao && !daDang(b.id, g.id) && g.cd.some(c => cd.includes(c)) && Date.now() - lanCuoi(g.id) >= NGHI * NGAY).sort((x, y) => (y.bai || 0) - (x.bai || 0)), ra = [], con = TOI_DA - d.log.filter(x => x.v === b.id).length;
    for (const c of cd) { const g = hop.find(x => x.cd.includes(c) && !ra.includes(x)); if (g && ra.length < con) ra.push(g); }
    for (const g of hop) if (ra.length < con && !ra.includes(g)) ra.push(g);
    return ra;
  }

  /* ---------- lời dẫn ---------- */
  const linkRepo = b => (String((b.binh_luan || '') + ' ' + (b.link_nguon || '') + ' ' + (b.noi_dung || '')).match(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+/) || [''])[0].replace(/\.$/, '');
  const nguon = b => linkRepo(b) || (/^https?:\/\/[^\s"'<>]+$/i.test(b.link_nguon || '') ? b.link_nguon : '');
  const than = b => String(b.noi_dung || '').split(/\n\s*\n/).map(x => x.trim()).filter(x => x && !/^#/.test(x) && !/^(nguồn|link|repo)\b.*[:.]/i.test(x) && !/follow|theo dõi (page|kênh|mình)|link .{0,20}bình luận|xem hết video/i.test(x));
  const MO = {
    ai: ['Một repo đáng xem cho anh em vibe code: ', 'Có repo này khá hợp với ai đang làm việc cùng AI: ', 'Chia sẻ thêm một công cụ mã nguồn mở: ', 'Ai hay làm app với Claude, Codex hay Cursor có thể lưu lại: '],
    mkt: ['Một công cụ mã nguồn mở mà dân marketing có thể thử: ', 'Gợi ý cho team marketing muốn đưa AI vào việc hằng ngày: '],
    ads: ['Anh em chạy quảng cáo có thể tham khảo: ', 'Một cách làm đáng thử khi chạy quảng cáo: '],
    bds: ['Gợi ý cho anh em làm marketing bất động sản: ', 'Một công cụ có thể dùng khi làm nội dung dự án: '],
  };
  const KET = {
    ai: ['Bạn nào từng dùng thì cho xin nhận xét thực tế nhé.', 'Mọi người đang dùng công cụ nào cho việc này?', 'Có repo nào tương tự mà ổn hơn không, mọi người góp ý giúp.', 'Mọi người thấy nó hợp với loại dự án nào nhất?'],
    mkt: ['Team mọi người đang xử lý việc này bằng cách nào?', 'Theo mọi người thì áp dụng vào khâu nào là hợp nhất?'],
    ads: ['Anh em đang kiểm tra phần này thế nào?', 'Anh em có cách nào gọn hơn thì chia sẻ thêm nhé.'],
    bds: ['Anh em làm dự án thấy dùng vào khâu nào hợp nhất?', 'Có ai áp dụng cho dự án của mình chưa, chia sẻ thêm nhé.'],
  };
  /** Bản nháp ghép từ caption: chỉ dùng thông tin có sẵn, không nhận là đã tự dùng. */
  function nhap(b, g, k) {
    const cd = g.cd.find(c => chuDe(b).includes(c)) || g.cd[0], p = than(b), repo = !!linkRepo(b), n = nguon(b);
    const cung = d.nhom.filter(x => x.cd[0] === g.cd[0]).indexOf(g), i = Math.max(0, cung) + (k || 0), lay = (a, j) => a[j % a.length];
    let giua = p.filter(x => !/\?\s*\S{0,3}$/.test(x)); if (!giua.length) giua = p; giua = giua.slice(0, 3); if (giua.length > 2 && i % 2) giua = giua.slice(1);
    const dau = repo ? lay(MO[cd], i) : 'Một nội dung đáng đọc cho anh em: ';
    return [g.tag, dau + b.tieu_de_nguon + '.', ...(i % 4 > 1 ? [lay(KET[cd], i), ...giua] : [...giua, lay(KET[cd], i)]), n ? (g.linkBl ? 'Link mình để ở bình luận.' : (repo ? 'Repo: ' : 'Nguồn: ') + n) : ''].filter(Boolean).join('\n\n');
  }
  const kh = (b, g) => b.id + '|' + g.id;
  const chu = (b, g) => d.chu[kh(b, g)] || nhap(b, g);

  /** Nhờ AI viết lại bằng nguồn đã cài trong Tin → Video (Gemini trước, rồi các nguồn dự phòng). */
  async function aiViet(b, g) {
    let s = {}; try { s = JSON.parse(localStorage.getItem('tv_settings') || '{}'); } catch (e) { }
    const M = await import(new URL('../../tin-video/models.js?v=2', location.href).href);
    const lenh = `Viết một bài đăng ngắn vào nhóm Facebook "${g.ten}" để chia sẻ video dưới đây.
Quy định của nhóm: ${g.luat || 'không ghi'}
Yêu cầu:
- Tiếng Việt tự nhiên, 60 đến 120 chữ, xưng "mình", giọng chia sẻ cho người trong nghề (${g.cd.map(c => CHU_DE[c]).join(', ')}), không quảng cáo.
- Chỉ dùng thông tin trong nội dung gốc. Không nói mình đã dùng thử, không thêm số liệu, không hứa kết quả. Giữ lại các lưu ý hạn chế nếu có.
- Mở đầu bằng điều có ích cho người trong nhóm, kết bằng một câu hỏi cụ thể dễ trả lời.
- Không nhắc tên page, không kêu gọi theo dõi, không hashtag, không chèn link.
Trả về JSON {"bai":"..."}.

Tiêu đề: ${b.tieu_de_nguon}
Nội dung gốc:
${String(b.noi_dung).slice(0, 2500)}`;
    const body = { contents: [{ role: 'user', parts: [{ text: lenh }] }], generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 4000 } };
    const models = [...new Set([s.textModel || 'gemini-3.6-flash', ...String(s.fallbackModels || 'gemini-3.7-flash, gemini-3.8-flash, gemini-3.5-flash, gemini-3.5-flash-lite').split(/[\s,]+/)].filter(Boolean))];
    const gem = async () => {
      let loi = null;
      for (const m of models) {
        const ac = new AbortController(), hen = setTimeout(() => ac.abort(), CHO_AI); let r, j;
        try { r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': s.geminiKey }, body: JSON.stringify(body), signal: ac.signal }); j = await r.json().catch(e => { if (ac.signal.aborted) throw e; return {}; }); }
        catch (e) { loi = new M.AiError(ac.signal.aborted ? 'Google trả lời quá lâu' : 'không gọi được Google', 503); continue; } finally { clearTimeout(hen); }
        if (r.ok && j.candidates) return j; loi = new M.AiError((j.error && j.error.message || 'HTTP ' + r.status).slice(0, 160), r.status);
        if (![404, 429, 500, 503].includes(r.status)) break;
      }
      throw loi;
    };
    const ds = M.cleanChain(s.aiChain).filter(p => p.on !== false && M.ready(p) && (p.id !== 'gemini' || s.geminiKey));
    if (!ds.length) throw new Error('Chưa có key AI. Nhập trong Tin → Video, mục Cài đặt.');
    const { out } = await M.runChain(ds.map(p => ({ id: p.id, name: p.name, run: () => p.id === 'gemini' ? gem() : M.callOpenAI(p, body) })), new M.Rest());
    const t = (out.candidates[0].content.parts || []).filter(x => !x.thought).map(x => x.text || '').join('').replace(/^\s*```(?:json)?|```\s*$/g, '');
    const bai = String(JSON.parse(t).bai || '').trim(); if (!bai) throw new Error('AI trả lời rỗng');
    const n = nguon(b); return [g.tag, bai, n ? (g.linkBl ? 'Link mình để ở bình luận.' : (linkRepo(b) ? 'Repo: ' : 'Nguồn: ') + n) : ''].filter(Boolean).join('\n\n');
  }

  /* ---------- giao diện ---------- */
  function css() {
    if (document.getElementById('csn-css')) return;
    const s = document.createElement('style'); s.id = 'csn-css';
    s.textContent = `.csn{display:grid;gap:14px}.csn h3{font-size:15px;margin:0}.csn p{margin:0}.csn-mo{color:var(--bdb-mute);font-size:13px}
.csn-vid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.bdb .csn-v{display:flex;gap:10px;align-items:center;text-align:left;padding:8px;min-width:0}.bdb .csn-v[aria-pressed=true]{border-color:var(--bdb-acc);box-shadow:inset 0 0 0 1px var(--bdb-acc)}
.csn-v img{width:36px;height:64px;object-fit:cover;border-radius:6px;flex:none}.csn-v span{min-width:0;font-weight:600;font-size:13px;line-height:1.35}.csn-v small{display:block;color:var(--bdb-mute);font-weight:400;margin-top:2px}
.csn-g{border:1px solid var(--bdb-line);border-radius:12px;padding:12px;display:grid;gap:8px}.csn-g textarea{min-height:250px;line-height:1.5}
.csn-t{display:flex;gap:4px 10px;align-items:baseline;flex-wrap:wrap}.csn-t b{overflow-wrap:anywhere}
.csn-ds{border:1px solid var(--bdb-line);border-radius:12px;overflow:hidden}.csn-d{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:10px 12px;align-items:center}.csn-d+.csn-d{border-top:1px solid var(--bdb-line)}.csn-d>div{min-width:0;overflow-wrap:anywhere}
.csn-canh{color:var(--bdb-warn);font-size:13px}.csn-nut{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.bdb .csn a{color:var(--bdb-acc)}
@media(max-width:560px){.csn-d{grid-template-columns:1fr}.csn-nut{justify-content:flex-start}.bdb .csn textarea,.bdb .csn input,.bdb .csn select{font-size:16px}}`;
    document.head.appendChild(s);
  }
  const ngayGio = t => new Date(t).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const phu = g => [g.cd.map(c => CHU_DE[c]).join(', '), g.tv ? g.tv + ' thành viên' : '', g.bai ? g.bai + ' bài/tháng' : ''].filter(Boolean).join(' · ');

  function theNhom(b, g) {
    const c = lanCuoi(g.id), vua = c && Date.now() - c < NGHI * NGAY, viet = dangViet === kh(b, g);
    return `<div class="csn-g" data-g="${esc(g.id)}"><div class="csn-t"><b>${esc(g.ten)}</b><span class="csn-mo">${esc(phu(g))}</span></div>
      ${g.luat ? `<p class="csn-mo">Nội quy: ${esc(g.luat)}</p>` : ''}${vua ? `<p class="csn-canh">Bạn vừa đăng nhóm này ${esc(ngayGio(c))}. Nên cách ít nhất ${NGHI} ngày.</p>` : ''}
      <textarea aria-label="Lời dẫn cho ${esc(g.ten)}" data-csn-chu ${viet ? 'disabled' : ''}>${esc(chu(b, g))}</textarea>
      <div class="bdb-row"><button class="bdb-pri" data-csn="chep_mo">Chép lời dẫn, mở nhóm</button>${g.linkBl && nguon(b) ? '<button data-csn="chep_link">Chép link cho bình luận</button>' : ''}<button data-csn="ai" ${viet ? 'disabled' : ''}>${viet ? 'AI đang viết…' : 'AI viết lại'}</button><button data-csn="xong">Tôi đã đăng</button></div></div>`;
  }
  function form(g) {
    return `<div class="csn-g" data-form="nhom" data-g="${esc(g.id || '')}"><b>${g.id ? 'Sửa nhóm' : 'Thêm nhóm'}</b>
      <input name="ten" placeholder="Tên nhóm" value="${esc(g.ten || '')}"><input name="url" placeholder="https://www.facebook.com/groups/…" value="${esc(g.url || '')}">
      <div class="bdb-row">${Object.entries(CHU_DE).map(([k, t]) => `<label><input type="checkbox" name="cd" value="${k}" ${(g.cd || []).includes(k) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
      <textarea name="luat" rows="2" style="min-height:0" placeholder="Nội quy cần nhớ khi đăng">${esc(g.luat || '')}</textarea><input name="tag" placeholder="Hashtag nhóm bắt buộc (nếu có)" value="${esc(g.tag || '')}">
      <div class="bdb-row"><label><input type="checkbox" name="linkBl" ${g.linkBl ? 'checked' : ''}> Để link ở bình luận</label></div>
      <div class="bdb-row"><button class="bdb-pri" data-csn="luu_nhom">Lưu nhóm</button><button data-csn="dong_form">Đóng</button>${g.id ? '<button class="bdb-danger" data-csn="xoa_nhom">Xóa nhóm</button>' : ''}</div></div>`;
  }
  const dong = (g, nut) => mo === g.id ? form(g) : `<div class="csn-d" data-g="${esc(g.id)}"><div><a href="${esc(linkNhom(g.url) ? g.url : '#')}" target="_blank" rel="noopener noreferrer">${esc(g.ten)}</a><p class="csn-mo">${esc(phu(g))}${lanCuoi(g.id) ? ' · đăng gần nhất ' + esc(ngayGio(lanCuoi(g.id))) : ''}</p>${g.vao ? '' : `<p class="csn-mo">${esc(g.luat)}</p>`}</div><div class="csn-nut">${nut}<button data-csn="sua_nhom">Sửa</button></div></div>`;

  function ve() {
    if (!host || !host.isConnected) return;
    const vs = o.bai.filter(b => b.kieu_dang === 'video' && b.trang_thai === 'Đã đăng').sort((a, b) => (b.ngay + b.gio_dang).localeCompare(a.ngay + a.gio_dang));
    if (!vs.some(b => String(b.id) === chon)) chon = vs[0] ? String(vs[0].id) : '';
    const b = vs.find(x => String(x.id) === chon), dn = b ? goiY(b) : [], xong = b ? d.log.filter(x => x.v === b.id) : [], fid = b && (String(b.video_xem || '').match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)\/preview$/) || [])[1], fb = b && /^https:\/\/(www\.)?facebook\.com\//.test(b.fb_link || '') ? b.fb_link : '';
    const vao = d.nhom.filter(g => g.vao), chua = d.nhom.filter(g => !g.vao), khac = b ? vao.filter(g => !dn.includes(g) && !daDang(b.id, g.id)) : [];
    host.innerHTML = `<div class="csn">
      <p class="csn-mo">Chọn video đã lên page, chép lời dẫn rồi tự đăng trong nhóm. Facebook không cho công cụ ngoài đăng nhóm, nên bước cuối là của bạn.</p>
      ${vs.length ? `<div class="csn-vid">${vs.map(v => { const n = d.log.filter(x => x.v === v.id).length; return `<button class="csn-v" data-csn="chon" data-v="${esc(v.id)}" aria-pressed="${String(v.id) === chon}">${o.anh(v.anh) ? `<img alt="" src="${esc(o.anh(v.anh))}">` : ''}<span>${esc(v.tieu_de_nguon)}<small>${esc(o.ngay(v.ngay))}${n ? ` · đã vào ${n} nhóm` : ''}</small></span></button>`; }).join('')}</div>` : o.dangTai ? '<div class="bdb-empty">Đang tải danh sách video… Nếu chờ lâu, bấm Làm mới.</div>' : '<div class="bdb-empty">Chưa có video nào lên page trong 7 ngày qua. Video đăng xong sẽ hiện ở đây.</div>'}
      ${b ? `<div class="bdb-row"><h3 style="flex:1">Nên chia sẻ vào</h3>${fid ? `<a href="https://drive.google.com/uc?export=download&id=${esc(fid)}" target="_blank" rel="noopener noreferrer">Tải video</a>` : ''}${fb ? `<a href="${esc(fb)}" target="_blank" rel="noopener noreferrer">Xem trên page</a>` : ''}</div>
      <p class="csn-mo">Tải video rồi đăng thẳng file vào nhóm. Đừng dán link page: nhiều nhóm sẽ không duyệt.</p>
      ${homNay() >= TOI_DA ? `<p class="csn-canh">Hôm nay bạn đã đăng ${homNay()} nhóm. Để mai đăng tiếp thì đỡ bị Facebook coi là spam.</p>` : ''}
      ${dn.map(g => theNhom(b, g)).join('') || `<div class="bdb-empty">${xong.length >= TOI_DA ? 'Video này đã vào ' + xong.length + ' nhóm, vậy là đủ. Dành nhóm còn lại cho video sau.' : vao.length ? 'Không còn nhóm nào hợp lúc này: các nhóm đúng chủ đề đã có video này hoặc vừa đăng trong ' + NGHI + ' ngày qua.' : 'Hãy đánh dấu nhóm bạn đã tham gia ở danh sách bên dưới.'}</div>`}
      ${khac.length ? `<div class="bdb-row"><label>Nhóm khác <select data-csn-khac><option value="">Chọn nhóm…</option>${khac.map(g => `<option value="${esc(g.id)}">${esc(g.ten)}</option>`).join('')}</select></label></div>${o.them && khac.some(g => g.id === o.them) ? theNhom(b, khac.find(g => g.id === o.them)) : ''}` : ''}
      ${xong.length ? `<div class="csn-ds">${xong.map(x => `<div class="csn-d" data-g="${esc(x.g)}"><div>Đã đăng: ${esc((d.nhom.find(g => g.id === x.g) || {}).ten || x.g)}<p class="csn-mo">${esc(ngayGio(x.at))}</p></div><div class="csn-nut"><button data-csn="huy_xong">Bấm nhầm</button></div></div>`).join('')}</div>` : ''}` : ''}
      <div class="bdb-row"><h3 style="flex:1">Nhóm của bạn (${vao.length})</h3><button data-csn="them_nhom">+ Thêm nhóm</button></div>
      ${mo === '+' ? form({ cd: ['ai'] }) : ''}<div class="csn-ds">${vao.map(g => dong(g, '')).join('')}</div>
      ${chua.length ? `<h3>Gợi ý tham gia thêm (${chua.length})</h3><div class="csn-ds">${chua.map(g => dong(g, '<button data-csn="vao">Tôi đã tham gia</button>')).join('')}</div>` : ''}
      <p class="csn-mo">Danh sách và nhật ký chỉ lưu trên trình duyệt này, máy khác sẽ không thấy. Số thành viên và nội quy xem ngày 22/12/2026.</p></div>`;
  }

  async function chep(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {
      const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e2) { } a.remove(); return ok;
    }
  }
  async function bam(ev) {
    const n = ev.target.closest('[data-csn]'); if (!n) return; ev.stopPropagation();
    const act = n.dataset.csn, hop = n.closest('[data-g]'), g = hop && d.nhom.find(x => x.id === hop.dataset.g), b = o.bai.find(x => String(x.id) === chon);
    if (act === 'chon') { chon = n.dataset.v; o.them = ''; ve(); }
    else if (act === 'chep_mo' && g && b) { const ok = await chep(chu(b, g)); window.open(g.url, '_blank', 'noopener'); o.toast(ok ? '<b>Đã chép lời dẫn</b>Dán vào nhóm, kèm file video. Đăng xong quay lại bấm "Tôi đã đăng".' : 'Trình duyệt không cho chép. Hãy bôi đen lời dẫn để chép.', { loai: ok ? '' : 'loi', ms: 7000 }); }
    else if (act === 'chep_link' && b) o.toast(await chep(nguon(b)) ? 'Đã chép link' : 'Trình duyệt không cho chép', {});
    else if (act === 'xong' && g && b) { if (!daDang(b.id, g.id)) d.log.push({ v: b.id, ten: b.tieu_de_nguon, g: g.id, at: Date.now() }); d.log = d.log.slice(-500); o.them = ''; if (ghi()) o.toast('Đã ghi vào nhật ký'); ve(); }
    else if (act === 'huy_xong' && b) { d.log = d.log.filter(x => !(x.v === b.id && x.g === hop.dataset.g)); ghi(); ve(); }
    else if (act === 'ai' && g && b) {
      dangViet = kh(b, g); ve();
      try { d.chu[kh(b, g)] = await aiViet(b, g); ghi(); } catch (e) { o.toast(`<b>AI chưa viết được</b>${esc(String(e && e.message || e).slice(0, 220))}. Bản nháp cũ vẫn dùng được.`, { loai: 'loi', ms: 7000 }); }
      dangViet = ''; ve();
    }
    else if (act === 'vao' && g) { g.vao = true; ghi(); ve(); }
    else if (act === 'them_nhom') { mo = mo === '+' ? '' : '+'; ve(); }
    else if (act === 'sua_nhom' && g) { mo = g.id; ve(); }
    else if (act === 'dong_form') { mo = ''; ve(); }
    else if (act === 'xoa_nhom' && g) { d.nhom = d.nhom.filter(x => x !== g); mo = ''; ghi(); ve(); }
    else if (act === 'luu_nhom') {
      const f = k => hop.querySelector(`[name="${k}"]`), l = linkNhom(f('url').value), cd = [...hop.querySelectorAll('[name=cd]:checked')].map(x => x.value), ten = f('ten').value.trim();
      if (!l) { o.toast('Link phải có dạng facebook.com/groups/…', { loai: 'loi' }); return; }
      if (!ten || !cd.length) { o.toast('Nhập tên nhóm và chọn ít nhất một chủ đề', { loai: 'loi' }); return; }
      if (d.nhom.some(x => x !== g && x.id.toLowerCase() === l.id.toLowerCase())) { o.toast('Nhóm này đã có trong danh sách', { loai: 'loi' }); return; }
      const moi = { ten, cd, luat: f('luat').value.trim(), tag: f('tag').value.trim(), linkBl: f('linkBl').checked, url: l.url };
      if (g) { if (g.id !== l.id) d.log.forEach(x => { if (x.g === g.id) x.g = l.id; }); Object.assign(g, moi, { id: l.id }); } else d.nhom.push(Object.assign({ id: l.id, vao: true }, moi));
      mo = ''; ghi(); ve();
    }
  }
  function doi(ev) { if (ev.target.matches('[data-csn-khac]')) { o.them = ev.target.value; ve(); } }
  function go(ev) { if (!ev.target.matches('[data-csn-chu]')) return; const b = o.bai.find(x => String(x.id) === chon), g = d.nhom.find(x => x.id === ev.target.closest('[data-g]').dataset.g); if (b && g) { d.chu[kh(b, g)] = ev.target.value; ghi(); } }

  window.ChiaSeNhom = {
    /** opts: { bai, toast, anh: src an toàn, ngay: định dạng ngày } */
    gan(el, opts) { o = Object.assign({ them: o.them || '' }, opts); if (!d) d = doc(); css(); if (host !== el) { host = el; el.addEventListener('click', bam); el.addEventListener('change', doi); el.addEventListener('input', go); } ve(); },
    _t: { chuDe, goiY, nhap, linkNhom, dat: x => { d = x || doc(); return d; } },
  };
})();
