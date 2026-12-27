/* Cầu nối tài khoản: dùng chung đăng nhập Google và tài liệu users/{uid} với app HSK, Học viện, Nhịp sống.
   Dữ liệu của Bàn Mintun nằm riêng ở trường `ban`. Trường `s` (HSK và Học viện) chỉ bị ghi khi tick việc của Học viện. */
const FBCFG = { apiKey: 'AIzaSyCzG2TNB2fwUSUDycsxQ8a2D1GaWzVHl28', authDomain: 'hsk-app-f5201.firebaseapp.com', projectId: 'hsk-app-f5201', storageBucket: 'hsk-app-f5201.firebasestorage.app', messagingSenderId: '278418991443', appId: '1:278418991443:web:9cb95ad3a99e01b7ae59a6' };
const B = 'https://www.gstatic.com/firebasejs/13.3.0/', DAY = 700e3;            // một tài liệu Firestore tối đa 1 MB, dùng chung với các app khác
const isO = x => x && typeof x === 'object' && !Array.isArray(x);
let fb = null, H = null, ref = null, uns = null, raw = null, luot = 0;
/* Chỉ chủ của bàn vào được. Ở đây là mã băm SHA-256 của email, không phải email. Dữ liệu thật do luật Firestore và Trạm số liệu giữ riêng. */
const CHU = ['12056fb048a2d1e206b84173c521e84661af06a912296a0939ed7aa7c7d610fb'];
const laChu = async u => !!u.emailVerified && CHU.includes([...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode((u.email || '').toLowerCase())))].map(b => b.toString(16).padStart(2, '0')).join(''));

export async function start(h) {
  H = h; if (fb) return;
  const [app, auth, fs] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
  const a = app.initializeApp(FBCFG); fb = { auth, fs, A: auth.getAuth(a), D: fs.getFirestore(a) };
  try { fb.A.languageCode = document.documentElement.lang; } catch { }
  auth.onAuthStateChanged(fb.A, async u => {
    const lan = ++luot; uns?.(); uns = null; raw = null; ref = null;
    if (u) { const dung = await laChu(u); if (lan !== luot) return; if (!dung) { H.user(null); H.acad(null); return H.state('la', u.email || ''); } }   // không đăng xuất họ: các app khác trong Học viện dùng chung phiên này
    ref = u ? fs.doc(fb.D, 'users', u.uid) : null; H.user(u); if (!u) return H.acad(null);
    uns = fs.onSnapshot(ref, { includeMetadataChanges: true }, sn => {
      if (sn.metadata.fromCache && !sn.exists()) return; if (sn.metadata.hasPendingWrites) return;
      const d = sn.exists() ? sn.data() : {};
      let S = null; if (d.ban) { try { const j = JSON.parse(d.ban); if (j.v !== 1 || !isO(j.S)) throw 0; S = j.S; } catch { return H.state('off', 'du-lieu-hong'); } }
      H.snap(S); if (d.s !== raw) { raw = d.s; H.acad(hv(d.s)); }
    }, e => H.state('off', e.code || ''));
  });
}
/** Gộp các thay đổi vào bản mới nhất trên tài khoản, để hai máy cùng sửa không đè nhau. */
export async function write(L) {
  if (!ref) throw { code: 'chua-dang-nhap' };
  await fb.fs.runTransaction(fb.D, async tx => {
    const sn = await tx.get(ref), j = JSON.parse((sn.exists() && sn.data().ban) || '{"v":1,"S":{}}'); if (j.v !== 1 || !isO(j.S)) throw { code: 'du-lieu-hong' };
    for (const id in L) L[id] === null ? delete j.S[id] : j.S[id] = { ...j.S[id], ...L[id] };
    const s = JSON.stringify({ v: 1, S: j.S, at: Date.now() }); if (s.length > DAY) throw { code: 'qua-day' };
    tx.set(ref, { ban: s }, { merge: true });
  });
}
export const token = async () => (ref && fb?.A.currentUser ? fb.A.currentUser.getIdToken() : null);
export async function google() {
  if (!fb) throw { code: 'offline' }; const p = new fb.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  try { await fb.auth.signInWithPopup(fb.A, p); } catch (e) { if (/popup-blocked|operation-not-supported/.test(e.code || '')) return fb.auth.signInWithRedirect(fb.A, p); if (!/closed|cancelled/.test(e.code || '')) throw e; }
}
export const signOut = () => fb?.auth.signOut(fb.A);

/* ---- Học viện: việc hôm nay, ý tưởng video, lượt ôn HSK ---- */
const p2 = n => String(n).padStart(2, '0'), ds = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), arr = x => (Array.isArray(x) ? x : []), chu = t => (isO(t) ? t.vi || t.en || '' : String(t ?? ''));
function hv(s) {
  let Z; try { Z = JSON.parse(s || 'null'); } catch { } if (!Z || Z.v !== 1) return null;
  const A = Z.acad?.v === 1 ? Z.acad : null, D = 864e5, now = Date.now(), T = ds(new Date()), hk = d => d.split('-').map(Number).join('-'); let due = 0, words = 0, st = 0, t = new Date(T + 'T12:00').getTime();
  for (const c of Object.values(Z.cards || {})) { words++; if (c && c[3] <= now + 108e5) due++; }
  const co = () => { const x = hk(ds(new Date(t))); return Z.days?.[x] || Z.fz?.[x]; }; if (!co()) t -= D; while (co() && st < 3000) { st++; t -= D; }
  const td = A?.today || {}, cur = td.d === T;
  return {
    due, words, streak: st, on: Z.days?.[hk(T)] || 0,
    viec: arr(td.items).filter(i => cur || !(i.done || i.rec)).map(i => ({ id: i.id, t: chu(i.t), h: /^\d\d:\d\d$/.test(i.at || '') ? i.at : '', p: i.p ? 1 : 0, x: i.done ? 1 : 0 })),
    yTuong: arr(A?.cre?.ideas).filter(i => !i.done).length, mucTieu: +A?.cre?.goal || 5,
  };
}
/** Tick một việc trong danh sách "Việc hôm nay" của Học viện. */
export async function tickHV(id, x) {
  if (!ref) return;
  await fb.fs.runTransaction(fb.D, async tx => {
    const sn = await tx.get(ref), d = sn.exists() ? sn.data() : {}, st = d.s ? JSON.parse(d.s) : null; if (!st || st.v !== 1 || st.acad?.v !== 1) throw { code: 'hoc-vien' };
    const i = arr(st.acad.today?.items).find(i => i.id === id); if (!i) return; i.done = !!x; i.doneAt = x ? Date.now() : 0;
    st.acad.updatedAt = Math.max(Date.now(), (st.acad.updatedAt || 0) + 1); st.updated = Math.max(Date.now(), (st.updated || 0) + 1);
    tx.set(ref, { s: JSON.stringify(st), v: 1, updated: fb.fs.serverTimestamp() }, { merge: true });
  });
}
