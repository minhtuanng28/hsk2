/* Đọc một dòng gõ nhanh thành việc: ngày, giờ, lặp lại, ưu tiên. Hiểu tiếng Việt và tiếng Anh. Chỉ đọc ở đầu và cuối câu để không nhầm nội dung. */
import { ds, day, T, p2 } from './util.js';

const TH = { 'chủ nhật': 0, cn: 0, 'thứ hai': 1, 'thứ 2': 1, t2: 1, 'thứ ba': 2, 'thứ 3': 2, t3: 2, 'thứ tư': 3, 'thứ 4': 3, t4: 3, 'thứ năm': 4, 'thứ 5': 4, t5: 4, 'thứ sáu': 5, 'thứ 6': 5, t6: 5, 'thứ bảy': 6, 'thứ 7': 6, t7: 6, sunday: 0, sun: 0, monday: 1, mon: 1, tuesday: 2, tue: 2, wednesday: 3, wed: 3, thursday: 4, thu: 4, friday: 5, fri: 5, saturday: 6, sat: 6 };
const tN = Object.keys(TH).sort((a, b) => b.length - a.length).join('|');
const toi = w => { const n = (w - new Date().getDay() + 7) % 7; return ds(day(n || 7)); };
const gio = (h, m, b) => { h = +h; m = +(m || 0); if (/chiều|tối|đêm|pm/i.test(b || '') && h < 12) h += 12; if (/sáng|am/i.test(b || '') && h === 12) h = 0; return h < 24 && m < 60 ? p2(h) + ':' + p2(m) : null; };
const LUAT = [                                                          // [mẫu, hàm trả về phần đọc được]
  ['(?:mỗi ngày|hằng ngày|hàng ngày|every day|everyday|daily)', () => ({ r: 'd' })],
  ['(?:ngày thường|t2-t6|t2 đến t6|weekdays|every weekday)', () => ({ r: 'wd' })],
  [`(?:mỗi|hằng|every)\\s+(${tN})`, m => ({ r: 'w', d: toi(TH[m[1].toLowerCase()]) })],
  ['(?:mỗi tuần|hằng tuần|hàng tuần|every week|weekly)', () => ({ r: 'w' })], ['(?:mỗi tháng|hằng tháng|hàng tháng|every month|monthly)', () => ({ r: 'm' })],
  ['(?:lúc\\s+|at\\s+)?(\\d{1,2})(?:h|g|giờ|:)\\s?(\\d{2})?(?:\\s*(sáng|chiều|tối|đêm))?', m => { if (/:/.test(m[0]) && !m[2]) return null; const h = gio(m[1], m[2], m[3]); return h && { h }; }],
  ['(?:at\\s+)?(\\d{1,2})(?::(\\d{2}))?\\s?(am|pm)', m => { const h = gio(m[1], m[2], m[3]); return h && { h }; }],
  ['(?:ngày\\s+)?(\\d{1,2})/(\\d{1,2})(?:/(\\d{4}))?', m => { const a = +m[1], b = +m[2]; if (!a || !b || a > 31 || b > 12) return null; let y = +(m[3] || new Date().getFullYear()), d = `${y}-${p2(b)}-${p2(a)}`; if (new Date(d + 'T12:00').getDate() !== a) return null; if (!m[3] && d < T()) d = (y + 1) + d.slice(4); return { d }; }],
  ['(?:hôm nay|today)', () => ({ d: T() })], ['(?:ngày mai|Ngày mai|tomorrow|tmr)', () => ({ d: ds(day(1)) })], ['mai', () => ({ d: ds(day(1)) }), 'phan-biet-hoa'], ['(?:ngày mốt|ngày kia)', () => ({ d: ds(day(2)) })], ['(?:tuần sau|tuần tới|next week)', () => ({ d: ds(day(7)) })],
  [`(?:on\\s+)?(${tN})(?:\\s+(?:này|tới))?`, m => ({ d: toi(TH[m[1].toLowerCase()]) })],
];
const RX = LUAT.map(([p, f, c]) => [new RegExp(`^${p}(?=$|[\\s,])[\\s,]*`, c ? 'u' : 'iu'), new RegExp(`(?:^|[\\s,])${p}$`, c ? 'u' : 'iu'), f]);
export function doc(s) {
  let t = s.trim(); const o = {}; if (t[0] === '!') { o.p = 1; t = t.slice(1).trim(); } if (/\s!$/.test(t)) { o.p = 1; t = t.slice(0, -1).trim(); }
  for (let n = 0; n < 8; n++) {                                         // mỗi lần đọc được một phần thì dò lại từ luật đầu
    let doi = false; vong:
    for (const [dau, cuoi, f] of RX) for (const re of [cuoi, dau]) {
      const m = t.match(re); if (!m) continue; const v = f(re === cuoi ? m[0].trim().match(new RegExp(re.source.replace('(?:^|[\\s,])', ''), re.flags)) || m : m); if (!v) continue; if (Object.keys(v).some(k => k in o)) continue;
      const c = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).trim(); if (!c) continue; Object.assign(o, v); t = c; doi = true; break vong;
    }
    if (!doi) break;
  }
  t = t.replace(/\s+(?:lúc|vào|vào lúc|at|on)$/iu, '').replace(/[\s,]+$/u, '').replace(/\s{2,}/g, ' ');
  if (o.r && !o.d) o.d = o.r === 'wd' && [0, 6].includes(new Date().getDay()) ? toi(1) : T(); if (o.h && !o.d) { const n = new Date(), nay = p2(n.getHours()) + ':' + p2(n.getMinutes()); o.d = o.h > nay ? T() : ds(day(1)); }
  return { t, ...o };
}
/** Ngày kế tiếp của việc lặp lại. */
export function ke(d, r) {
  const g = d || T(), base = g < T() ? T() : g; if (r === 'd') return ds(day(1, base)); if (r === 'wd') { let n = 1; while ([0, 6].includes(day(n, base).getDay())) n++; return ds(day(n, base)); }
  if (r === 'w') { let n = ds(day(7, g)); while (n <= T()) n = ds(day(7, n)); return n; }
  if (r === 'm') { const a = day(0, g), k = +g.slice(8); for (let i = 1; i < 30; i++) { const y = a.getFullYear(), m = a.getMonth() + i, cu = new Date(y, m + 1, 0).getDate(), x = ds(new Date(y, m, Math.min(k, cu), 12)); if (x > T()) return x; } }
  return '';
}
