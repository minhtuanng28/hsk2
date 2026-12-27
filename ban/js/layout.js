/* Xếp thẻ kiểu bento: lấp chỗ trống từ trên xuống, thẻ cạnh khoảng hở tự nới ra để không còn lỗ. Hàm thuần, không đụng giao diện. */

/** items: [{k,w,h,mw,mh}] theo thứ tự · cols: số cột. Trả về {P:{k:{x,y,w,h}}, rows}. */
export function pack(items, cols) {
  const G = [], P = {}, row = y => (G[y] = G[y] || new Array(cols).fill(null));
  const free = (x, y, w, h) => { if (x < 0 || y < 0 || x + w > cols) return false; for (let r = y; r < y + h; r++) { const R = row(r); for (let c = x; c < x + w; c++) if (R[c]) return false; } return true; };
  const fill = (k, x, y, w, h) => { for (let r = y; r < y + h; r++) { const R = row(r); for (let c = x; c < x + w; c++) R[c] = k; } };
  for (const it of items) {
    const w = Math.min(it.w, cols), h = it.h; let y = 0, x = -1;
    for (; x < 0; y++) for (let c = 0; c + w <= cols; c++) if (free(c, y, w, h)) { x = c; break; }
    y--; P[it.k] = { x, y, w, h }; fill(it.k, x, y, w, h);
  }
  let rows = 0; for (const k in P) rows = Math.max(rows, P[k].y + P[k].h);
  const M = Object.fromEntries(items.map(i => [i.k, i])), grow = (k, x, y, w, h) => { const p = P[k]; Object.assign(p, { x, y, w, h }); fill(k, x, y, w, h); };
  for (let lan = 0; lan < 60; lan++) {
    let doi = false;
    for (let y = 0; y < rows && !doi; y++) for (let c = 0; c < cols && !doi; c++) {
      if (row(y)[c]) continue;
      const up = y && G[y - 1][c], lf = c && G[y][c - 1]; let r = c; while (r < cols && !row(y)[r]) r++; const rt = r < cols && G[y][r];
      let d = y; while (d < rows && !row(d)[c]) d++; const dn = d < rows && G[d][c];
      const W = k => P[k].w < (M[k].mw || cols), H = k => P[k].h < (M[k].mh || 99);
      const tryDown = k => { const p = P[k]; return H(k) && free(p.x, p.y + p.h, p.w, 1) && p.y + p.h < rows && (grow(k, p.x, p.y, p.w, p.h + 1), true); };
      const tryRight = k => { const p = P[k]; return W(k) && free(p.x + p.w, p.y, 1, p.h) && (grow(k, p.x, p.y, p.w + 1, p.h), true); };
      const tryLeft = k => { const p = P[k]; return W(k) && free(p.x - 1, p.y, 1, p.h) && (grow(k, p.x - 1, p.y, p.w + 1, p.h), true); };
      const tryUp = k => { const p = P[k]; return H(k) && p.y > 0 && free(p.x, p.y - 1, p.w, 1) && (grow(k, p.x, p.y - 1, p.w, p.h + 1), true); };
      // ưu tiên nới thẻ còn ít bị nới nhất, để không có thẻ nào phình quá mức
      const L = [[up, tryDown], [lf, tryRight], [rt, tryLeft], [dn, tryUp]].filter(o => o[0]).map(([k, f], i) => ({ k, f, t: (P[k].w * P[k].h) / (M[k].w * M[k].h) + i * .02 })).sort((a, b) => a.t - b.t);
      for (const o of L) if (o.f(o.k)) { doi = true; break; }
    }
    if (!doi) break;
  }
  let ho = 0; for (let y = 0; y < rows; y++) for (let c = 0; c < cols; c++) if (!row(y)[c]) ho++;
  return { P, rows, ho };
}

/** Đang kéo thẻ k: thử mọi vị trí chèn, chọn thứ tự đưa thẻ về gần tay nhất. */
export function best(items, cols, k, tx, ty) {
  const me = items.find(i => i.k === k), R = items.filter(i => i.k !== k); let top = null;
  for (let i = 0; i <= R.length; i++) {
    const L = [...R.slice(0, i), me, ...R.slice(i)], o = pack(L, cols), p = o.P[k], d = Math.hypot(p.x + p.w / 2 - tx, (p.y + p.h / 2 - ty) * .9);
    if (!top || d < top.d - 1e-6) top = { d, L, o };
  }
  return top;
}

/** Khi người dùng chưa tự xếp: xê dịch nhẹ thứ tự quanh thứ tự ưu tiên để bàn không còn khoảng hở. Cùng đầu vào thì cùng kết quả. */
export function tidy(items, cols, lan = 700) {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, goc = Object.fromEntries(items.map((i, n) => [i.k, n])), B = Object.fromEntries(items.map(i => [i.k, i]));
  const gia = L => { const o = pack(L, cols); let c = o.ho * 60 + o.rows * 3; L.forEach((i, n) => { c += (n - goc[i.k]) ** 2 * .35 * (n < 4 || goc[i.k] < 4 ? 3 : 1); }); const f = o.P[items[0]?.k]; if (f && (f.x || f.y)) c += 300; for (const k in o.P) { const p = o.P[k], q = B[k]; c += (p.w * p.h / (Math.min(q.w, cols) * q.h) - 1) ** 2 * 26; } return { c, o, L }; };
  let top = gia(items); if (cols <= 4 && !top.o.ho) return top;
  let cur = top; for (let i = 0; i < lan; i++) {
    const L = [...cur.L], a = Math.floor(rnd() * L.length), b = Math.min(L.length - 1, Math.max(0, a + Math.round((rnd() - .5) * 8))); if (a === b) continue; L.splice(b, 0, L.splice(a, 1)[0]);
    const n = gia(L), t = 14 * (1 - i / lan); if (n.c < cur.c || rnd() < Math.exp((cur.c - n.c) / (t + .01))) cur = n; if (n.c < top.c) top = n;
  }
  return top;
}
