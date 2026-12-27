/* Đồng hồ tập trung. Lưu mốc kết thúc nên tắt app rồi mở lại vẫn đúng giờ. */
import { store, V, T, ds, p2, A, toast, $$ } from './util.js';
import { get, put, today } from './store.js';
import { bao } from './tasks.js';
const LK = 'ban-tt'; export let F = store.get(LK, { dur: 25, left: 1500, end: 0 }); let ac = null;
const luu = () => store.set(LK, F);
export const con = () => (F.end ? Math.max(0, Math.ceil((F.end - Date.now()) / 1000)) : F.left);
export const ms = s => Math.floor(s / 60) + ':' + p2(s % 60);
export const phan = () => 1 - con() / (F.dur * 60);
export const nghi = () => F.dur === 5;
export function bam() { if (F.end) { F.left = con(); F.end = 0; } else { try { ac = ac || new AudioContext(); ac.resume(); } catch { } if (con() <= 0) F.left = F.dur * 60; F.end = Date.now() + F.left * 1000; } luu(); A.draw(); }
export function chon(n) { F = { dur: n, left: n * 60, end: 0 }; luu(); A.draw(); }
export function lai() { chon(F.dur); }
const reng = () => { try { [0, .22, .44].forEach((t, i) => { const o = ac.createOscillator(), v = ac.createGain(), n = ac.currentTime + t; o.type = 'sine'; o.frequency.value = [660, 880, 1175][i]; v.gain.setValueAtTime(.0001, n); v.gain.exponentialRampToValueAtTime(.16, n + .02); v.gain.exponentialRampToValueAtTime(.0001, n + .5); o.connect(v).connect(ac.destination); o.start(n); o.stop(n + .55); }); } catch { } };
/** Gọi mỗi giây: chỉ sửa chữ số và vòng tròn, không vẽ lại thẻ. */
export function nhip() {
  if (!F.end) return false; const s = con(); $$('[data-tt]').forEach(e => { const t = ms(s); if (e.textContent !== t) e.textContent = t; }); $$('[data-tv]').forEach(e => e.style.setProperty('--q', phan().toFixed(4)));
  if (s > 0) return true; const luc = F.end, d = ds(new Date(luc)), n = F.dur; F = { dur: F.dur, left: F.dur * 60, end: 0 }; luu();
  if (n > 5) { const id = 'd-' + d, c = get(id) || {}; put(id, { k: 'dy', f: (c.f || 0) + n, fn: (c.fn || 0) + 1 }); } else A.draw();
  if (Date.now() - luc < 9e4) { reng(); const t = n > 5 ? V(`Xong ${n} phút tập trung`, `${n} minutes of focus done`) : V('Hết giờ nghỉ', 'Break is over'); toast(t, () => { chon(n > 5 ? 5 : 25); bam(); }, n > 5 ? V('Nghỉ 5 phút', 'Take 5') : V('Tập trung tiếp', 'Focus again')); bao(t, n > 5 ? V('Đứng dậy, uống nước, nhìn xa một chút.', 'Stand up, drink water, look away.') : V('Quay lại việc thôi.', 'Back to it.'), 'tap-trung'); navigator.vibrate?.([60, 60, 60]); }
  return false;
}
