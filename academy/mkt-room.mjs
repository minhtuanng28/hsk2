const DESKS = [
  ['strategy', 'Chiến lược', 'Strategy', '◎', '#f2ca83'],
  ['content', 'Nội dung & Video', 'Content & Video', '▷', '#c9b0ff'],
  ['review', 'Kiểm chứng & Duyệt', 'Review', '✓', '#ffae9e'],
  ['results', 'Đo lường & CRM', 'Reporting & CRM', '▥', '#9ed9bc'],
];

export const MKT_FIELDS = ['title', 'brief', 'source', 'script'];

export function campaignFields(page) {
  return { title: page?.t || '', brief: page?.b || '', source: page?.mkt?.source || '', script: page?.mkt?.script || '' };
}

export function makeVideoProject(id, campaign, time = Date.now()) {
  const paragraphs = campaign.script.trim().split(/\r?\n\s*\r?\n/).map(text => text.trim()).filter(Boolean);
  if (!paragraphs.length) throw new Error('Cần có lời đọc trước khi mở Tin → Video.');
  return {
    id, time, title: campaign.title, images: [],
    article: { kind: 'own', url: campaign.source, title: campaign.title, text: campaign.script },
    script: {
      title: campaign.title, caption: '', hashtags: [], notes: [],
      scenes: paragraphs.map((text, index) => ({
        text, headline: index === 0 ? campaign.title : '', image: -1, stat: '', viz: null
      }))
    }
  };
}

export async function campaignRevision(campaign, webCrypto = globalThis.crypto) {
  const snapshot = JSON.stringify(MKT_FIELDS.map(key => campaign[key]));
  const bytes = await webCrypto.subtle.digest('SHA-256', new TextEncoder().encode(snapshot));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function ensureVideoProject(project, database = globalThis.indexedDB) {
  return new Promise((resolve, reject) => {
    const request = database.open('tinvideo', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('kv');
    request.onerror = () => reject(request.error);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error('Lịch sử Tin → Video đang bận ở tab khác.'));
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      const tx = db.transaction('kv', 'readwrite');
      const store = tx.objectStore('kv');
      const read = store.get('projects');
      let failure;
      read.onsuccess = () => {
        const projects = read.result || [];
        if (projects.some(item => item.id === project.id)) return;
        if (projects.length >= 40) {
          failure = new Error('Lịch sử Tin → Video đã có 40 dự án. Sao lưu và dọn trống trước khi thêm dự án.');
          tx.abort();
          return;
        }
        store.put([project, ...projects], 'projects');
      };
      tx.oncomplete = () => { db.close(); resolve(project.id); };
      tx.onabort = () => { db.close(); reject(failure || tx.error || new Error('Không thể lưu dự án video.')); };
    };
  });
}

export function renderMarketingRoom({ pages, state, esc, V, reviewCount, adsUrl }) {
  const campaigns = pages.filter(page => page.mkt);
  const page = campaigns.find(item => item.id === state.campaign);
  const fields = state.edits || campaignFields(page);
  const desk = state.desk || 'strategy';
  const latest = page?.mkt?.deliveries?.[0];
  const reviewed = page?.mkt?.deliveries?.find(item => item.reviewId);
  const steps = [
    ['strategy', 'Brief', 'Brief', !!page],
    ['content', 'Kịch bản', 'Script', !!page?.mkt?.script],
    ['content', 'Tin → Video', 'News → Video', !!latest],
    ['review', 'Bàn duyệt', 'Review desk', !!reviewed],
  ];
  const selected = DESKS.find(([id]) => id === desk) || DESKS[0];
  const action = (id, name, classes = 'btn sm') => `<button type="button" class="${classes}" data-act="${id}">${name}</button>`;
  const input = (key, label, limit, placeholder, rows = 0) => `<label class="mkt-field">${label}${rows
    ? `<textarea data-mkt-field="${key}" rows="${rows}" maxlength="${limit}" placeholder="${placeholder}">${esc(fields[key])}</textarea>`
    : `<input data-mkt-field="${key}" maxlength="${limit}" value="${esc(fields[key])}" placeholder="${placeholder}">`}</label>`;
  let content;
  if (desk === 'strategy') {
    content = input('title', V('Tên chiến dịch', 'Campaign name'), 120, V('Ví dụ: Reels giới thiệu dự án', 'Example: Project launch reel'))
      + input('brief', V('Brief', 'Brief'), 12000, V('Mục tiêu, đối tượng, thông điệp, dữ kiện và CTA', 'Goal, audience, message, facts and CTA'), 6)
      + input('source', V('Liên kết nguồn (tuỳ chọn)', 'Source link (optional)'), 2000, 'https://…')
      + `<div class="mkt-actions">${action('mktSave', V('Lưu brief vào Bàn kế hoạch', 'Save brief to Planning'), 'btn pri')}${action('mktContent', V('Soạn kịch bản →', 'Draft script →'))}</div>`;
  } else if (desk === 'content') {
    content = `<details class="mkt-brief"><summary>${V('Xem brief', 'View brief')}</summary><p>${esc(fields.brief || V('Chưa có brief.', 'No brief yet.'))}</p></details>`
      + input('script', V('Lời đọc', 'Narration'), 16000, V('Mỗi đoạn cách nhau một dòng trống sẽ thành một cảnh.', 'Leave a blank line between scenes.'), 9)
      + `<div class="mkt-actions">${(!fields.script.trim() ? action('mktOutline', V('Tạo khung lời đọc', 'Create a narration outline')) : '')+action('mktSave', V('Lưu kịch bản', 'Save script'))}${action('mktVideo', V('Mở trong Tin → Video', 'Open in News → Video'), 'btn pri')}${latest ? action('mktFresh', V('Tạo phiên bản dựng mới', 'Start a new video revision')) : ''}</div>`;
  } else if (desk === 'review') {
    content = `<p>${V('Kiểm tra số liệu, tên riêng, nguồn và CTA trước khi duyệt.', 'Check facts, names, sources and the CTA before approving.')}</p>
      ${reviewed ? `<p class="mkt-receipt">${V('Bản gửi gần nhất', 'Latest submission')} · ${esc(reviewed.reviewId)}</p>` : `<p>${V('Dựng video và bấm Gửi duyệt trong Tin → Video để đưa bản dựng tới bàn này.', 'Render and use Send for review in News → Video.')}</p>`}
      <div class="mkt-actions">${action('mktReview', V('Mở Bàn duyệt bài', 'Open review desk'), 'btn pri')}${action('openLich', V('Lịch đăng', 'Posting calendar'), 'btn')}${action('openNhom', V('Chia sẻ nhóm', 'Share to groups'), 'btn')}</div>`;
  } else {
    content = `<p>${V('Đối chiếu chi tiêu, CPL và tỷ lệ lead đủ điều kiện trước khi lên brief tiếp theo.', 'Compare spend, CPL and qualified leads before planning the next brief.')}</p>
      <div class="mkt-actions">${`<a class="btn sm" href="${adsUrl}" target="_blank" rel="noopener">Ads Command Center ↗</a>`}${action('mktCrm',V('Mở Phòng CRM','Open CRM'))}${action('mktPlan',V('Mở Bàn kế hoạch','Open Planning'))}</div>`;
  }
  return `<div class="mkt-interior">
  <header class="mkt-header"><div><h2 id="mkt-title" tabindex="-1">${V('Phòng MKT','Marketing Studio')}</h2><p>${V('Học viện Mintun', 'Mintun Academy')}</p></div>
    <div class="mkt-actions">${action('mktReplay',V('Mở cửa lại','Replay entry'))}<button type="button" class="btn sm" data-act="close">${V('Về Học viện','Back to Academy')}</button></div></header>
  <section class="mkt-office" aria-label="${V('Bốn bàn làm việc','Four workstations')}">
    <div class="mkt-window" aria-hidden="true"></div>
    <div class="mkt-desks">${DESKS.map(([id, vi, en, icon, color], order) => `<button type="button" class="mkt-desk" data-act="mktDesk" data-id="${id}" aria-pressed="${desk===id}" style="--desk:${color};--order:${order}">
      <span class="mkt-furniture" aria-hidden="true"><span class="mkt-monitor">${icon}</span><span class="mkt-lamp"></span><span class="mkt-table"></span></span><span class="mkt-desk-name">${V(vi,en)}</span></button>`).join('')}</div>
  </section>
  <ol class="mkt-flow" aria-label="${V('Tiến độ chiến dịch','Campaign progress')}">${steps.map(([id, vi, en, done]) => `<li>
    <button type="button" data-act="mktDesk" data-id="${id}" class="btn sm">${done ? '<span aria-hidden="true">✓ </span><span class="mkt-sr-only">'+V('Đã lưu: ','Recorded: ')+'</span>' : ''}${V(vi,en)}</button></li>`).join('')}</ol>
  <div class="mkt-lower"><section class="mkt-campaigns" aria-label="${V('Chiến dịch','Campaigns')}">
    <div class="mkt-section-head"><h3>${V('Chiến dịch','Campaigns')}</h3>${action('mktNew',V('Tạo mới','New'))}</div>
    <div class="mkt-projects">${campaigns.slice().sort((a,b)=>b.at-a.at).map(item => `<button type="button" class="btn" data-act="mktSelect" data-id="${esc(item.id)}" aria-pressed="${page?.id===item.id}">${esc(item.t || V('Chưa đặt tên','Untitled'))}</button>`).join('')}</div>
    <div class="mkt-actions">${action('openLich',V('📅 Lịch đăng','📅 Posting calendar'))}${action('openNhom',V('👥 Chia sẻ nhóm','👥 Share to groups'))}${action('mktChecklist',V('Checklist MKT','Marketing checklist'))}${reviewCount == null ? '' : `<span>${reviewCount} ${V('bài chờ duyệt','waiting for review')}</span>`}</div>
  </section><section class="mkt-editor" aria-labelledby="mkt-desk-title">
     <h3 id="mkt-desk-title" tabindex="-1">${V(selected[1],selected[2])}</h3>
     ${desk !== 'strategy' && fields.title ? `<p class="mkt-current">${esc(fields.title)}</p>` : ''}
     ${content}
     <p id="mkt-status" role="status">${esc(state.message || '')}</p>
  </section></div>
  <div class="mkt-door" aria-hidden="true"><i></i><i></i></div>
  </div>`;
}

export function reviewReceipt(value) {
  return typeof value === 'string' && /^[a-z0-9_-]{1,100}$/i.test(value) ? value : '';
}
