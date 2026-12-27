/* Nhân vật hình hộp. Gốc là chú ninja khối bo góc trong Học viện (thân đỏ, tấm mặt màu da, mắt đen, chân ngắn);
   mọi người trong phố dùng chung khung đó, chỉ thay tóc, áo, mũ. Mỗi người gộp còn 8 khối vẽ nên nhẹ. */
import * as T from './three.module.min.js';

export const chMat = new T.MeshLambertMaterial({vertexColors: true});
const _c = new T.Color(), _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1), _n = new T.Vector3(), _nm = new T.Matrix3();
const RB = {};
function rbox(w, h, d, r, s = 2){
  const k = [w, h, d, r, s].join(); if (RB[k]) return RB[k];
  const n = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), P = g.attributes.position, N = g.attributes.normal, hs = .5 / n;
  r = Math.min(w / 2, h / 2, d / 2, r); const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r;
  for (let i = 0; i < P.count; i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i); _n.set(x - Math.sign(x) * hs, y - Math.sign(y) * hs, z - Math.sign(z) * hs).normalize();
    P.setXYZ(i, bx * Math.sign(x) + _n.x * r, by * Math.sign(y) + _n.y * r, bz * Math.sign(z) + _n.z * r); N.setXYZ(i, _n.x, _n.y, _n.z); }
  return RB[k] = g;
}
const G0 = {cone: new T.ConeGeometry(.5, 1, 14), cyl: new T.CylinderGeometry(.5, .5, 1, 14), sph: new T.SphereGeometry(.5, 12, 9), box: new T.BoxGeometry(1, 1, 1)};
class Part {
  constructor(){ this.l = []; }
  /* khối bo góc: rộng, cao, sâu, màu, tâm x y z */
  r(w, h, d, c, x, y, z, o = {}){ this.l.push([rbox(w, h, d, o.r ?? Math.min(w, h, d) * .32, o.s ?? 2), c, x, y, z, o, 1, 1, 1]); return this; }
  g(k, w, h, d, c, x, y, z, o = {}){ this.l.push([G0[k], c, x, y, z, o, w, h, d]); return this; }
  build(){
    let vn = 0, inx = 0; for (const [g] of this.l){ vn += g.attributes.position.count; inx += g.index.count; }
    const pos = new Float32Array(vn * 3), nor = new Float32Array(vn * 3), col = new Float32Array(vn * 3), idx = new Uint16Array(inx); let v = 0, k = 0;
    for (const [g, c, x, y, z, o, sx, sy, sz] of this.l){
      _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s.set(sx, sy, sz)); _nm.getNormalMatrix(_m); _c.set(c);
      const P = g.attributes.position, N = g.attributes.normal, I = g.index;
      for (let i = 0; i < I.count; i++) idx[k++] = I.getX(i) + v;
      for (let i = 0; i < P.count; i++, v++){ _p.fromBufferAttribute(P, i).applyMatrix4(_m); _n.fromBufferAttribute(N, i).applyMatrix3(_nm).normalize();
        pos[v*3] = _p.x; pos[v*3+1] = _p.y; pos[v*3+2] = _p.z; nor[v*3] = _n.x; nor[v*3+1] = _n.y; nor[v*3+2] = _n.z; col[v*3] = _c.r; col[v*3+1] = _c.g; col[v*3+2] = _c.b; }
    }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(pos, 3)); b.setAttribute('normal', new T.BufferAttribute(nor, 3)); b.setAttribute('color', new T.BufferAttribute(col, 3)); b.setIndex(new T.BufferAttribute(idx, 1)); b.computeBoundingSphere();
    return b;
  }
  mesh(){ const m = new T.Mesh(this.build(), chMat); m.matrixAutoUpdate = true; return m; }
}
export function shade(c, k){ return '#' + new T.Color(c).offsetHSL(0, 0, k).getHexString(); }

/* ---------- tóc ---------- */
export const HAIRS = {
  ngan: 'Tóc ngắn', re: 'Rẽ ngôi', dung: 'Vuốt dựng', bob: 'Tóc bob', dai: 'Tóc dài', duoi: 'Đuôi ngựa', haibim: 'Hai bím', bui: 'Búi cao'
};
function hair(H, k, c){
  if (!k || k === 'khong') return;
  /* tóc tối màu được nâng sáng nhẹ để còn thấy khối, lọn tóc xen hai sắc */
  const q = new T.Color(c), l = q.r * .3 + q.g * .59 + q.b * .11; if (l < .06) q.lerp(new T.Color('#7a5a4c'), .16); c = '#' + q.getHexString(); const d = '#' + q.clone().multiplyScalar(.72).getHexString(), e = '#' + q.clone().multiplyScalar(1.28).getHexString();
  if (k === 'ong'){ H.r(.12, .26, .36, c, .31, .98, -.08).r(.12, .26, .36, c, -.31, .98, -.08).r(.62, .28, .12, c, 0, .98, -.24).r(.3, .2, .1, c, 0, .7, .27, {r: .05}).r(.14, .05, .05, c, .13, 1.06, .27).r(.14, .05, .05, c, -.13, 1.06, .27); return; }
  H.r(.7, .22, .6, c, 0, 1.17, -.01, {r: .1}).r(.7, .46, .16, d, 0, 1.0, -.22, {r: .07});
  for (const s of [-1, 1]) H.r(.1, .28, .4, c, s * .32, 1.07, -.06, {r: .04});
  if (k === 'ngan') H.r(.6, .12, .1, c, 0, 1.13, .27, {r: .04}).r(.2, .1, .1, c, .14, 1.07, .28, {r: .04});
  if (k === 're') H.r(.4, .16, .12, c, -.13, 1.14, .27, {r: .05, rz: .25}).r(.24, .14, .12, c, .2, 1.15, .27, {r: .05, rz: -.4});
  if (k === 'dung'){ for (let i = 0; i < 5; i++) H.g('cone', .2, .26, .2, c, -.24 + i * .12, 1.32 + (i % 2) * .03, .06 - (i % 2) * .1, {rz: (2 - i) * .16, rx: .15}); H.r(.62, .08, .1, c, 0, 1.17, .27, {r: .03}); }
  if (k === 'bob') { H.r(.62, .16, .1, c, 0, 1.11, .27, {r: .04}); for (const s of [-1, 1]) H.r(.13, .5, .5, c, s * .34, .96, -.03, {r: .06}); H.r(.68, .5, .14, d, 0, .95, -.23, {r: .06}); for (const [x, h, u] of [[-.25, .5, c], [-.085, .55, e], [.085, .52, c], [.25, .5, d]]) H.r(.18, h, .13, u, x, 1.17 - h / 2, -.285, {r: .055}); }
  if (k === 'dai') { H.r(.62, .15, .1, c, 0, 1.12, .27, {r: .04}); for (const s of [-1, 1]) H.r(.12, .62, .22, c, s * .34, .88, .07, {r: .05}); H.r(.68, .8, .14, d, 0, .82, -.24, {r: .06}); for (const [x, h, u] of [[-.26, .78, c], [-.09, .92, e], [.09, .86, c], [.26, .76, d]]) H.r(.19, h, .14, u, x, 1.2 - h / 2, -.3, {r: .06}); H.r(.2, .1, .08, '#e8553a', 0, 1.1, -.38, {r: .03}); }
  if (k === 'duoi') { H.r(.6, .14, .1, c, .02, 1.13, .27, {r: .04, rz: -.08}).r(.18, .16, .16, '#e8553a', 0, 1.16, -.34, {r: .05}).r(.2, .58, .2, c, 0, .88, -.42, {r: .08, rx: .14}); }
  if (k === 'haibim') { H.r(.62, .15, .1, c, 0, 1.12, .27, {r: .04}); for (const s of [-1, 1]) H.r(.12, .1, .12, '#f2b632', s * .4, 1.02, -.04, {r: .04}).r(.17, .5, .18, c, s * .43, .76, -.02, {r: .07, rz: s * .1}); }
  if (k === 'bui') { H.r(.3, .26, .28, c, 0, 1.38, -.05, {r: .12}).r(.36, .06, .34, '#d8352a', 0, 1.27, -.05, {r: .03}).r(.62, .1, .1, c, 0, 1.15, .27, {r: .04}); }
}
/* ---------- mũ, phụ kiện đầu ---------- */
export const HATS = {khong: ['Không mũ', 0], nonla: ['Nón lá', 25], noel: ['Mũ Noel', 30], luoitrai: ['Mũ lưỡi trai', 20], noi: ['Mũ nồi', 20], hoa: ['Hoa cài', 15], tainghe: ['Tai nghe', 35], daubep: ['Mũ đầu bếp', 30], vuongmien: ['Vương miện', 100], mulong: ['Mũ lông', 30]};
function hat(H, k, c = '#e8553a'){
  if (k === 'nonla') H.g('cone', 1.24, .42, 1.24, '#ead9a8', 0, 1.42, 0).g('cone', .5, .17, .5, '#f6ebc6', 0, 1.56, 0).r(.03, .5, .03, '#c4473a', .3, .92, .12, {r: .01, rz: .12}).r(.03, .5, .03, '#c4473a', -.3, .92, .12, {r: .01, rz: -.12});
  if (k === 'noel') H.r(.76, .13, .66, '#ffffff', 0, 1.22, 0, {r: .06}).r(.62, .22, .52, '#d62f35', 0, 1.36, 0, {r: .1}).r(.4, .2, .34, '#d62f35', .08, 1.52, -.02, {r: .08, rz: -.35}).r(.24, .16, .22, '#c4272d', .26, 1.58, -.02, {r: .07, rz: -.9}).r(.16, .16, .16, '#ffffff', .4, 1.5, -.02, {r: .08});
  if (k === 'luoitrai') H.r(.72, .2, .62, c, 0, 1.27, -.01, {r: .09}).r(.5, .06, .3, shade(c, -.08), 0, 1.2, .4, {r: .03, rx: .12}).r(.1, .06, .1, '#ffffff', 0, 1.39, 0, {r: .03});
  if (k === 'noi') H.r(.82, .14, .7, c, .05, 1.31, 0, {r: .07, rz: -.12}).r(.06, .1, .06, c, .06, 1.42, 0, {r: .02});
  if (k === 'mulong'){ const f = '#e9dcc4'; H.r(.74, .26, .64, c, 0, 1.3, -.01, {r: .1}).r(.7, .2, .12, f, 0, 1.24, .3, {r: .05}); for (const s of [-1, 1]) H.r(.14, .42, .32, c, s * .37, 1.0, -.02, {r: .06}).r(.1, .34, .26, f, s * .345, .99, .05, {r: .04}); }
  if (k === 'hoa') { for (let i = 0; i < 5; i++){ const a = i / 5 * 6.28; H.r(.11, .11, .06, '#ff8fb0', .29 + Math.cos(a) * .09, 1.22 + Math.sin(a) * .09, .27, {r: .03}); } H.r(.09, .09, .08, '#ffd84a', .29, 1.22, .29, {r: .03}); }
  if (k === 'tainghe') { H.r(.78, .07, .12, '#2c3140', 0, 1.31, 0, {r: .03}); for (const s of [-1, 1]) H.r(.07, .34, .12, '#2c3140', s * .37, 1.17, 0, {r: .03}).r(.13, .24, .26, '#f4622a', s * .39, 1.0, 0, {r: .06}); }
  if (k === 'daubep') H.r(.66, .22, .58, '#ffffff', 0, 1.3, 0, {r: .05}).r(.82, .3, .72, '#ffffff', 0, 1.52, 0, {r: .14}).r(.4, .2, .36, '#f4f1ea', .06, 1.66, .04, {r: .1});
  if (k === 'vuongmien') { H.r(.6, .1, .52, '#e9b93c', 0, 1.3, 0, {r: .02}); for (const [x, z] of [[-.24, .22], [0, .22], [.24, .22], [-.24, -.2], [.24, -.2], [0, -.2]]) H.g('cone', .14, .2, .12, '#f4cb52', x, 1.43, z); H.r(.08, .08, .05, '#d8352a', 0, 1.3, .27, {r: .02}); }
  if (k === 'canhsat') H.r(.76, .18, .66, '#20325e', 0, 1.32, 0, {r: .07}).r(.7, .1, .6, '#182648', 0, 1.22, 0, {r: .03}).r(.46, .05, .22, '#10182e', 0, 1.19, .37, {r: .02, rx: .2}).r(.12, .12, .04, '#f2c23c', 0, 1.31, .34, {r: .02});
  if (k === 'nhaga') H.r(.7, .16, .6, '#1f3f7a', 0, 1.3, 0, {r: .05}).r(.72, .06, .62, '#d8352a', 0, 1.22, 0, {r: .02}).r(.44, .05, .2, '#142a55', 0, 1.19, .36, {r: .02, rx: .2}).r(.1, .08, .04, '#f2c23c', 0, 1.31, .31, {r: .02});
  if (k === 'rom') H.g('cyl', 1.2, .05, 1.1, '#e2c277', 0, 1.24, 0).r(.6, .22, .54, '#e8cc86', 0, 1.34, 0, {r: .09}).r(.63, .06, .57, '#c4473a', 0, 1.28, 0, {r: .02});
  if (k === 'phuthuy') H.r(.7, .14, .6, c, 0, 1.24, 0, {r: .05});
  if (k === 'gau') for (const s of [-1, 1]) H.r(.22, .2, .12, '#22252e', s * .26, 1.3, 0, {r: .08});
}
/* ---------- trang phục ---------- */
export const OUTFITS = {
  ninja: ['Ninja', 0, '#ea4f3d'], hoodie: ['Áo hoodie', 0, '#3f8fd6'], vay: ['Váy xòe', 0, '#ff8fae'], aodai: ['Áo dài', 50, '#fdfaf3'], hanphuc: ['Hán phục', 60, '#5aa7a0'],
  vest: ['Vest công sở', 40, '#2b3350'], bongda: ['Áo bóng đá', 30, '#d8352a'], daubep: ['Đầu bếp', 40, '#ffffff'], gautruc: ['Gấu trúc', 90, '#ffffff'], phihanh: ['Phi hành gia', 120, '#eef1f6'], aobong: ['Áo bông', 50, '#c8452f']
};
const SK = '#f7d3bd';
function outfit(P, o){
  const {torso: B, head: H, al, ar, ll, lr} = P, c = o.oc || (OUTFITS[o.fit] || [])[2] || '#3f8fd6', skin = o.skin || SK, d = shade(c, -.08), lt = shade(c, .08);
  const arms = (sl, hand = skin, w = .15) => { for (const A of [al, ar]) A.r(w, .3, .17, sl, 0, -.12, 0, {r: .06}).r(.13, .11, .14, hand, 0, -.3, .01, {r: .05}); };
  const legs = (pt, sh, bare) => { for (const L of [ll, lr]) L.r(.17, .3, .19, bare ? skin : pt, 0, -.13, 0, {r: .05}).r(.19, .12, .27, sh, 0, -.28, .035, {r: .05}); };
  const tee = (cc, w = .54, dp = .38) => B.r(w, .42, dp, cc, 0, .52, 0, {r: .1});
  switch (o.fit){
    case 'ninja': B.r(.66, .56, .5, c, 0, .6, 0, {r: .15}); H.r(.68, .6, .56, c, 0, .96, 0, {r: .16}).r(.56, .3, .08, skin, 0, .93, .27, {r: .08}); H.r(.18, .13, .1, d, 0, 1.02, -.3, {r: .04}).r(.11, .34, .04, d, .09, .82, -.33, {r: .02, rz: .22}).r(.11, .28, .04, shade(c, -.04), -.09, .86, -.335, {r: .02, rz: -.25}); if (o.dai !== 0) B.r(.68, .07, .52, d, 0, .46, 0, {r: .03}).r(.12, .1, .05, '#ffd76a', 0, .46, .26, {r: .03});
      arms(c, skin, .14); legs(skin, c); break;
    case 'gautruc': B.r(.68, .52, .52, '#fbfbf8', 0, .56, 0, {r: .16}); H.r(.7, .62, .58, '#fbfbf8', 0, .96, 0, {r: .18}).r(.54, .32, .08, skin, 0, .93, .275, {r: .08}); hat(H, 'gau'); arms('#22252e', '#22252e', .17); legs('#22252e', '#22252e'); break;
    case 'phihanh': B.r(.66, .5, .48, '#eef1f6', 0, .54, 0, {r: .13}).r(.46, .4, .22, '#c9d0dc', 0, .6, -.3, {r: .06}).r(.26, .16, .04, '#2f6fd0', 0, .56, .25, {r: .03}).r(.05, .05, .03, '#e8553a', -.07, .57, .28, {r: .01}); H.r(.76, .68, .64, '#f4f6fa', 0, .97, -.02, {r: .22}).r(.58, .38, .1, skin, 0, .93, .275, {r: .09}).r(.68, .06, .1, '#f4a62a', 0, 1.17, .27, {r: .03}); arms('#eef1f6', '#f4a62a', .18); legs('#eef1f6', '#7d889c'); break;
    case 'vay': tee(c); B.r(.68, .22, .54, c, 0, .37, 0, {r: .07}).r(.7, .05, .56, '#ffffff', 0, .28, 0, {r: .02}).r(.3, .08, .04, '#ffffff', 0, .69, .18, {r: .03}); arms(c); legs('#fff', o.shoe || '#ffffff', 1); break;
    case 'aodai': tee(c, .54, .37); B.r(.4, .5, .05, c, 0, .24, .18, {r: .02}).r(.4, .5, .05, c, 0, .24, -.18, {r: .02}).r(.22, .08, .3, d, 0, .73, .02, {r: .03}); for (const [x, y] of [[-.12, .56], [.1, .48], [.02, .3], [-.08, .16]]) B.r(.09, .09, .03, '#e85a7a', x, y, y > .4 ? .19 : .21, {r: .03}); arms(c); legs(o.fem === 0 ? '#1f2a44' : '#ffffff', '#c4473a'); break;
    case 'hanphuc': tee(c, .58, .42); B.r(.72, .36, .54, lt, 0, .3, 0, {r: .08}).r(.62, .09, .46, '#d8352a', 0, .46, 0, {r: .03}).r(.1, .3, .04, '#ffffff', -.07, .62, .2, {r: .02, rz: .5}).r(.1, .3, .04, '#ffffff', .07, .62, .2, {r: .02, rz: -.5}).r(.08, .26, .04, '#f2c23c', .06, .32, .28, {r: .02}); for (const A of [al, ar]) A.r(.24, .3, .24, c, 0, -.14, 0, {r: .07}).r(.25, .05, .25, '#ffffff', 0, -.28, 0, {r: .02}).r(.12, .08, .13, skin, 0, -.32, .01, {r: .04}); legs(lt, '#3a2b2b'); break;
    case 'vest': tee(c, .56, .4); B.r(.18, .3, .04, '#ffffff', 0, .6, .19, {r: .02}).r(.07, .24, .04, o.tie || '#d8352a', 0, .58, .21, {r: .02}).r(.1, .28, .04, d, -.12, .6, .2, {r: .02, rz: .3}).r(.1, .28, .04, d, .12, .6, .2, {r: .02, rz: -.3}); if (o.skirt) B.r(.56, .24, .42, o.skirt, 0, .32, 0, {r: .06}); arms(c); legs(o.pants || shade(c, -.03), '#1a1a22', o.skirt); break;
    case 'bongda': tee(c); B.r(.55, .07, .39, '#ffffff', 0, .56, 0, {r: .02}).r(.14, .16, .03, '#ffd84a', 0, .56, .2, {r: .02}); arms(c); for (const L of [ll, lr]) L.r(.19, .16, .21, '#ffffff', 0, -.06, 0, {r: .05}).r(.14, .16, .15, skin, 0, -.14, 0, {r: .04}).r(.16, .1, .17, c, 0, -.21, 0, {r: .04}).r(.18, .11, .26, '#22252e', 0, -.285, .035, {r: .05}); break;
    case 'daubep': tee('#ffffff', .58, .42); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.r(.05, .05, .03, '#2c3140', s * .1, .6 - i * .09, .215, {r: .02}); B.r(.4, .1, .4, '#d8352a', 0, .72, .02, {r: .04}).r(.14, .12, .06, '#d8352a', .02, .66, .21, {r: .03, rz: .7}); if (o.apron !== 0) B.r(.5, .28, .05, '#e9e4d8', 0, .36, .2, {r: .03}); arms('#ffffff'); legs('#3a4256', '#1f222b'); break;
    /* đồng phục người trong phố */
    case 'tapde': tee(o.top || '#ffffff'); B.r(.44, .44, .05, c, 0, .46, .19, {r: .04}).r(.56, .06, .4, c, 0, .42, 0, {r: .02}).r(.2, .12, .03, lt, 0, .38, .22, {r: .02}).r(.05, .22, .04, c, .15, .68, .18, {r: .02}).r(.05, .22, .04, c, -.15, .68, .18, {r: .02}); if (o.skirt) B.r(.6, .2, .46, o.skirt, 0, .35, 0, {r: .06}); arms(o.top || '#ffffff'); legs(o.pants || '#3a4256', o.shoe || '#ffffff', o.skirt); break;
    case 'blouse': tee('#ffffff', .6, .43); B.r(.66, .34, .5, '#ffffff', 0, .33, 0, {r: .06}).r(.16, .32, .04, '#9cc7e8', 0, .6, .2, {r: .02}).r(.02, .5, .03, '#d5dbe4', 0, .4, .25, {r: .005}).r(.3, .04, .04, '#3a4256', 0, .7, .22, {r: .02}).r(.04, .2, .04, '#3a4256', .13, .6, .23, {r: .02}).r(.08, .08, .04, '#c9d0dc', .13, .5, .24, {r: .03}).r(.1, .06, .03, '#d8352a', -.16, .5, .24, {r: .01}); arms('#ffffff'); legs('#5d7ea8', '#ffffff'); break;
    case 'dongphuc': tee(c, .56, .4); B.r(.57, .06, .41, '#1a2030', 0, .4, 0, {r: .02}).r(.09, .07, .03, '#f2c23c', 0, .4, .21, {r: .01}).r(.1, .08, .03, '#f2c23c', -.14, .62, .2, {r: .02}); if (o.scarf) B.r(.36, .1, .4, o.scarf, 0, .72, .02, {r: .04}).r(.12, .2, .05, o.scarf, .1, .62, .2, {r: .03, rz: .25}); else B.r(.07, .24, .03, '#1a2030', 0, .6, .2, {r: .02}); if (o.vest) B.r(.6, .3, .44, o.vest, 0, .56, 0, {r: .08}).r(.61, .05, .45, '#f4f6fa', 0, .5, 0, {r: .02}).r(.61, .05, .45, '#f4f6fa', 0, .6, 0, {r: .02}); arms(c); legs(o.pants || '#1f2a44', '#14161d'); break;
    case 'taiji': tee('#fbf8f0', .58, .42); B.r(.62, .24, .46, '#fbf8f0', 0, .36, 0, {r: .06}).r(.24, .07, .32, '#fbf8f0', 0, .73, .02, {r: .03}); for (let i = 0; i < 4; i++) B.r(.16, .025, .03, '#3a4256', 0, .66 - i * .1, .215, {r: .01}); arms('#fbf8f0', skin, .18); legs('#fbf8f0', '#2a2d36'); break;
    case 'canhat': tee(c); B.r(.2, .42, .04, o.top || '#ffffff', 0, .52, .19, {r: .02}); arms(c); legs(o.pants || '#5b6478', o.shoe || '#8a5a3c'); break;
    case 'aobong': { const f = '#f1e6d2', k = o.scarf || '#e8b23a'; B.r(.66, .24, .5, c, 0, .62, 0, {r: .11}).r(.68, .24, .52, c, 0, .42, 0, {r: .11}).r(.7, .09, .54, f, 0, .3, 0, {r: .04}).r(.02, .36, .03, d, 0, .5, .26, {r: .01}); for (let i = 0; i < 3; i++) B.r(.06, .05, .04, '#5a3a24', .07, .62 - i * .11, .26, {r: .02}); B.r(.56, .13, .46, k, 0, .74, .02, {r: .06}).r(.14, .3, .07, k, -.13, .58, .27, {r: .03, rz: -.08}); for (const A of [al, ar]) A.r(.19, .28, .21, c, 0, -.1, 0, {r: .08}).r(.2, .06, .22, f, 0, -.23, 0, {r: .03}).r(.15, .13, .16, o.glove || '#3a4a6b', 0, -.31, .01, {r: .06}); legs(o.pants || '#3a4256', o.shoe || '#6b4630'); } break;
    default: /* hoodie */ tee(c, .58, .42); B.r(.6, .1, .44, d, 0, .34, 0, {r: .04}).r(.34, .14, .05, d, 0, .43, .2, {r: .04}).r(.5, .14, .3, d, 0, .72, -.08, {r: .06}).r(.025, .14, .03, '#ffffff', -.07, .64, .21, {r: .01}).r(.025, .14, .03, '#ffffff', .07, .64, .21, {r: .01}); arms(c); legs(o.pants || '#3a4a6b', o.shoe || '#ffffff');
  }
}
const HOOD = {ninja: 1, gautruc: 1, phihanh: 1};
function acc(P, o){
  const {head: H, torso: B, ar} = P;
  if (o.glass) for (const s of [-1, 1]) H.r(.2, .03, .03, o.glass, s * .14, 1.0, .31, {r: .01}).r(.2, .03, .03, o.glass, s * .14, .85, .31, {r: .01}).r(.03, .17, .03, o.glass, s * .235, .925, .31, {r: .01}).r(.03, .17, .03, o.glass, s * .05, .925, .31, {r: .01});
  if (o.beard) H.r(.34, .2, .1, o.beard, 0, .7, .27, {r: .05}).r(.22, .16, .08, o.beard, 0, .58, .27, {r: .04}).r(.3, .05, .06, o.beard, 0, .84, .29, {r: .02});
  if (o.mus) H.r(.26, .05, .05, o.mus, 0, .85, .29, {r: .02});
  if (o.earring) for (const s of [-1, 1]) H.r(.05, .09, .05, '#f2c23c', s * .35, .82, .05, {r: .02});
  if (o.hold === 'chao') ar.r(.06, .06, .3, '#5a3a24', 0, -.32, .2, {r: .02}).g('cyl', .4, .07, .4, '#2a2d36', 0, -.31, .5).g('cyl', .32, .03, .32, '#f2a63c', 0, -.26, .5).r(.08, .06, .08, '#d8352a', .05, -.23, .48, {r: .02}).r(.08, .06, .08, '#4caf3f', -.06, -.23, .53, {r: .02});
  if (o.hold === 'ly') ar.g('cyl', .15, .24, .15, '#f3e2c4', 0, -.24, .14).g('cyl', .16, .04, .16, '#ffffff', 0, -.11, .14).r(.02, .16, .02, '#e8553a', .03, -.04, .14, {r: .005});
  if (o.hold === 'sach') ar.r(.24, .3, .07, '#2f6fd0', .02, -.28, .12, {r: .02}).r(.22, .28, .05, '#ffffff', .03, -.28, .12, {r: .01});
  if (o.hold === 'cap') ar.r(.09, .3, .4, '#6b4129', 0, -.5, .02, {r: .03}).r(.03, .05, .14, '#3a2418', 0, -.34, .02, {r: .01});
  if (o.hold === 'bang') ar.r(.26, .34, .04, '#8a5a3c', .02, -.26, .13, {r: .02}).r(.22, .28, .03, '#ffffff', .02, -.27, .15, {r: .01});
  if (o.bag) B.r(.4, .38, .2, o.bag, 0, .56, -.28, {r: .07}).r(.24, .16, .07, shade(o.bag, -.08), 0, .5, -.4, {r: .03});
}
const eyeG = {}, mouthG = new Part().r(.1, .035, .03, '#8a3b34', 0, 0, 0, {r: .012}).build();
function eyes(f){ if (eyeG[f]) return eyeG[f]; const p = new Part(); for (const s of [-1, 1]){ p.r(.075, .115, .03, '#16181f', s * .14, 0, 0, {r: .02}).r(.025, .03, .02, '#ffffff', s * .14 + .015, .03, .014, {r: .005}); if (f) for (const [x, y, z] of [[.19, .05, -.75], [.165, .078, -.35]]) p.r(.016, .042, .02, '#16181f', s * x, y, -.002, {r: .005, rz: s * z}); } return eyeG[f] = p.build(); }

export function makeChar(o){
  const g = new T.Group(), P = {torso: new Part(), head: new Part(), al: new Part(), ar: new Part(), ll: new Part(), lr: new Part()}, skin = o.skin || SK, hood = HOOD[o.fit];
  if (!hood) P.head.r(.66, .58, .54, skin, 0, .95, 0, {r: .16});
  outfit(P, o);
  if (!hood) hair(P.head, o.hair, o.hc || '#2a1f1c');
  if (o.hat && o.hat !== 'khong') hat(P.head, o.hat, o.hatc || o.oc);
  if (o.blush !== 0) for (const s of [-1, 1]) P.head.r(.1, .055, .02, '#f2a08c', s * .225, .84, hood ? .312 : .272, {r: .008});
  acc(P, o);
  const pivot = (part, x, y, z = 0) => { const m = part.mesh(); const p = new T.Group(); p.position.set(x, y, z); p.add(m); return p; };
  const body = new T.Group(); g.add(body); const torso = P.torso.mesh(); body.add(torso);
  const head = new T.Group(); head.position.y = .7; const hm = P.head.mesh(); hm.position.y = -.7; head.add(hm); body.add(head);
  const ez = hood ? .318 : .278, ey = new T.Mesh(eyes(o.fem ? 1 : 0), chMat); ey.position.set(0, .925 - .7, ez); head.add(ey);
  const mo = new T.Mesh(mouthG, chMat); mo.position.set(0, .81 - .7, ez - .005); head.add(mo); if (o.beard) mo.position.y = .79 - .7;
  const ax = hood ? .39 : .345, al = pivot(P.al, ax, .66), ar = pivot(P.ar, -ax, .66), ll = pivot(P.ll, .135, .35), lr = pivot(P.lr, -.135, .35); body.add(al, ar); g.add(ll, lr);
  g.scale.setScalar(o.size || 1.28);
  return {g, body, head, ey, mo, al, ar, ll, lr, t: Math.random() * 9, w: 0, blink: 2 + Math.random() * 3, spd: 0, talk: 0, act: o.act || '', emote: '', et: 0, h: 1.75 * (o.size || 1.28) / 1.28, o};
}
export function disposeChar(ch){ ch.g.traverse(m => { if (m.isMesh && m.geometry !== mouthG && !Object.values(eyeG).includes(m.geometry)) m.geometry.dispose(); }); ch.g.removeFromParent(); }

/* chuyển động: đi, thở, chớp mắt, nói, vẫy, nhảy mừng, xào nấu, thái cực quyền */
export function animChar(c, dt, calm){
  c.t += dt; const t = c.t, k = Math.min(1, dt * 12), run = c.spd; let aL = 0, aR = 0, zL = .08, zR = -.08, by = 0, hx = 0, hz = 0, hy = 0;
  if (run > .15){ c.w += dt * (5 + run * 2.1); const s = Math.sin(c.w), a = Math.min(.85, .35 + run * .12); c.ll.rotation.x = s * a; c.lr.rotation.x = -s * a; aL = -s * a * .9; aR = s * a * .9; by = Math.abs(Math.cos(c.w)) * .05; hz = s * .03; }
  else { c.ll.rotation.x *= 1 - k; c.lr.rotation.x *= 1 - k; by = Math.sin(t * 2.1) * .008;
    if (c.act === 'xao'){ aR = -1.0 + Math.sin(t * 7) * .18; aL = -.5; hx = .1; }
    else if (c.act === 'quyen'){ aL = -1.2 + Math.sin(t * .8) * .7; aR = -1.2 + Math.cos(t * .8) * .7; zL = .5 + Math.sin(t * .8) * .3; zR = -.5 - Math.cos(t * .8) * .3; by = -.03 + Math.sin(t * .8) * .02; hy = Math.sin(t * .4) * .4; }
    else if (c.act === 'cam'){ aR = -.75; }
    else if (c.act === 'ngoi'){ c.ll.rotation.x = c.lr.rotation.x = -1.45; }
  }
  if (c.talk > 0){ c.talk -= dt; const q = Math.sin(t * 14) + Math.sin(t * 9.3); c.mo.scale.set(1 - .15 * Math.max(0, q), 1 + Math.max(0, q) * 1.5, 1); hx += Math.sin(t * 5) * .05; hz += Math.sin(t * 3.1) * .04; if (c.act !== 'xao') aL = -.55 + Math.sin(t * 4.2) * .35; }
  else c.mo.scale.set(1, 1, 1);
  if (c.emote){ c.et -= dt; if (c.emote === 'vay'){ aL = -2.7; zL = .35 + Math.sin(t * 11) * .35; } if (c.emote === 'mung'){ by += Math.abs(Math.sin(t * 8)) * .16; aL = aR = -2.6; zL = .3; zR = -.3; } if (c.emote === 'nghi'){ hz += .16; aR = -1.5; zR = .3; } if (c.et <= 0) c.emote = ''; }
  c.al.rotation.x += (aL - c.al.rotation.x) * k; c.ar.rotation.x += (aR - c.ar.rotation.x) * k; c.al.rotation.z += (zL - c.al.rotation.z) * k; c.ar.rotation.z += (zR - c.ar.rotation.z) * k;
  c.body.position.y = calm ? 0 : by; c.head.rotation.x += (hx - c.head.rotation.x) * k; c.head.rotation.z += (hz - c.head.rotation.z) * k; c.head.rotation.y += (hy - c.head.rotation.y) * k;
  c.blink -= dt; c.ey.scale.y = c.blink < .12 ? .12 : 1; if (c.blink <= 0) c.blink = 2.2 + Math.random() * 3.5;
}
export function emote(c, k, s = 1.6){ c.emote = k; c.et = s; }

/* ---------- con vật ---------- */
export function makePet(kind){
  const g = new T.Group(), dog = kind === 'cho', A = dog ? '#f2e3c6' : '#e9b04f', B = dog ? '#a8683a' : '#c98a2e', C = '#fbe8c4', b = new Part(), h = new Part(), tl = new Part(), l1 = new Part(), l2 = new Part();
  b.r(.3, .28, .52, A, 0, .32, 0, {r: .09}).r(.22, .06, .34, C, 0, .19, .02, {r: .02}); if (dog) b.r(.31, .16, .2, B, 0, .4, -.1, {r: .05}).r(.31, .07, .1, '#d8352a', 0, .4, .22, {r: .02}); else for (const z of [-.12, 0, .12]) b.r(.305, .1, .045, B, 0, .43, z, {r: .01});
  h.r(.32, .28, .28, A, 0, 0, .02, {r: .09}).r(.17, .11, .1, C, 0, -.06, .16, {r: .04}).r(.05, .035, .04, dog ? '#1a1a22' : '#e86a8a', 0, -.02, .215, {r: .012});
  for (const s of [-1, 1]){ h.r(.05, .07, .03, '#1a1a22', s * .085, .035, .165, {r: .015}); if (dog) h.r(.09, .2, .12, B, s * .17, .02, 0, {r: .04}); else h.g('cone', .14, .15, .09, A, s * .1, .18, 0).g('cone', .07, .08, .05, '#f3a6a0', s * .1, .17, .03); }
  tl.r(.07, .07, .3, dog ? B : A, 0, 0, -.13, {r: .03}).r(.075, .075, .1, C, 0, 0, -.3, {r: .03});
  for (const [P, a] of [[l1, 1], [l2, -1]]) P.r(.08, .2, .08, A, .09 * a, -.08, .16, {r: .03}).r(.08, .2, .08, A, -.09 * a, -.08, -.16, {r: .03});
  const bm = b.mesh(), hd = new T.Group(), hm = h.mesh(); hd.add(hm); hd.position.set(0, .5, .3); const tp = new T.Group(); tp.add(tl.mesh()); tp.position.set(0, .4, -.25); tp.rotation.x = .7; const a = new T.Group(), d = new T.Group(); a.add(l1.mesh()); d.add(l2.mesh()); a.position.y = d.position.y = .2;
  g.add(bm, hd, tp, a, d); g.scale.setScalar(1.12); return {g, hd, tp, a, d, w: 0, t: 0, spd: 0, h: .95};
}
export function animPet(p, dt){ p.t += dt; const m = p.spd > .2; if (m) p.w += dt * (7 + p.spd * 2); const s = m ? Math.sin(p.w) * .6 : 0; p.a.rotation.x = s; p.d.rotation.x = -s; p.tp.rotation.y = Math.sin(p.t * (m ? 6 : 2)) * .5; p.hd.rotation.x = m ? Math.sin(p.w * 2) * .05 : Math.sin(p.t * 1.3) * .05; p.hd.rotation.z = Math.sin(p.t * .7) * .06; }
export function makeCapy(o = {}){
  const g = new T.Group(), A = '#a8743f', B = '#8d5e30', C = '#c08c54', b = new Part(), h = new Part(), mo = new Part();
  b.r(.86, .74, 1.2, A, 0, .62, 0, {r: .26, s: 3}).r(.6, .3, .8, C, 0, .36, .08, {r: .12}); for (const s of [-1, 1]) for (const z of [.36, -.38]) b.r(.22, .3, .26, B, s * .27, .15, z, {r: .08});
  if (o.scarf !== 0) b.r(.7, .16, .4, '#4035b5', 0, .84, .5, {r: .07}).r(.16, .3, .08, '#4035b5', .2, .66, .68, {r: .04, rz: .15});
  h.r(.62, .54, .66, A, 0, 0, .1, {r: .18, s: 3}).r(.5, .36, .28, B, 0, -.04, .42, {r: .11}); for (const s of [-1, 1]) h.r(.13, .12, .08, B, s * .22, .27, -.08, {r: .05}).r(.075, .085, .04, '#1a1a22', s * .245, .1, .4, {r: .025}).r(.06, .04, .03, '#3a2418', s * .09, .05, .555, {r: .015}).r(.1, .05, .02, '#f2a08c', s * .22, -.06, .555, {r: .01});
  h.r(.26, .22, .26, '#f59a2a', 0, .37, .08, {r: .11, s: 3}).r(.1, .03, .06, '#4caf3f', .05, .49, .08, {r: .01, rz: .3}); mo.r(.12, .03, .03, '#5a2f1a', 0, 0, 0, {r: .012});
  const hd = new T.Group(); hd.position.set(0, 1.05, .52); hd.add(h.mesh()); const m = mo.mesh(); m.position.set(0, -.13, .56); hd.add(m); g.add(b.mesh(), hd); g.scale.setScalar(o.size || 1.05);
  return {g, hd, mo: m, t: 0, talk: 0, capy: 1, h: 1.75, spd: 0, emote: '', et: 0};
}
export function animCapy(c, dt){ c.t += dt; c.g.position.y = (c.by || 0); c.hd.rotation.z = Math.sin(c.t * .9) * .05; c.hd.rotation.x = Math.sin(c.t * 1.3) * .03; if (c.talk > 0){ c.talk -= dt; c.mo.scale.y = 1 + Math.max(0, Math.sin(c.t * 14)) * 2; c.hd.rotation.x += Math.sin(c.t * 6) * .06; } else c.mo.scale.y = 1; if (c.emote){ c.et -= dt; c.g.position.y = (c.by || 0) + Math.abs(Math.sin(c.t * 8)) * .14; if (c.et <= 0) c.emote = ''; } }

/* gộp hình tĩnh hoặc xe cộ dùng chung chất liệu nhân vật */
export function solid(fn){ const p = new Part(); fn(p); return p.mesh(); }

/* ---------- dân phố ---------- */
export const LOOKS = {
  wang: {fem: 1, fit: 'canhat', oc: '#7aa66a', top: '#fff8ea', pants: '#6b5a4a', hair: 'bui', hc: '#3a2a26', glass: '#6b3f2a', hold: 'sach', act: 'cam'},
  xiaoyu: {fem: 1, fit: 'tapde', oc: '#f08a5a', top: '#fff3d6', skirt: '#8a5a3c', hair: 'haibim', hc: '#6b3f2a', hat: 'luoitrai', hatc: '#f08a5a', hold: 'ly', act: 'cam'},
  li: {fem: 1, fit: 'tapde', oc: '#3f9a5a', top: '#f26a8a', pants: '#54466b', hair: 'bob', hc: '#2a2020', hat: 'rom', earring: 1},
  zhou: {fit: 'dongphuc', oc: '#6fa3d8', pants: '#1f2f55', vest: '#c8e23a', hat: 'canhsat', hair: 'ngan', hc: '#1f1a1a'},
  liu: {fit: 'canhat', oc: '#e8b32a', top: '#ffffff', pants: '#4a5266', hair: 'ngan', hc: '#5a5a62', hat: 'luoitrai', hatc: '#6b4a2f', mus: '#5a5a62', skin: '#eec3a2'},
  xiaoli: {fem: 1, fit: 'vay', oc: '#8f6fd6', hair: 'dai', hc: '#4a2a3a', hat: 'noi', hatc: '#e8553a', shoe: '#e8553a'},
  sun: {fit: 'taiji', hair: 'ong', hc: '#f1efe9', beard: '#f1efe9', skin: '#f1c8aa', act: 'quyen'},
  chen: {fit: 'daubep', hat: 'daubep', hair: 'ngan', hc: '#1f1a1a', mus: '#1f1a1a', skin: '#f3cba8', hold: 'chao', act: 'xao', size: 1.36},
  zhao: {fem: 1, fit: 'blouse', hair: 'duoi', hc: '#1f1a22', glass: '#3a4256', hold: 'bang', act: 'cam'},
  lin: {fit: 'vest', oc: '#7a2436', tie: '#f2c23c', pants: '#23262f', hair: 're', hc: '#2a1f1c'},
  zhang: {fem: 1, fit: 'dongphuc', oc: '#24478c', pants: '#1a2f5c', scarf: '#d8352a', hat: 'nhaga', hair: 'bui', hc: '#2a1f1c'},
  he: {fem: 1, fit: 'vest', oc: '#39405a', tie: '#8fd0c8', skirt: '#2b3148', hair: 'bob', hc: '#1c1a22', earring: 1, hold: 'bang', act: 'cam'},
  qian: {fit: 'vest', oc: '#8a7350', tie: '#2f4a3a', hair: 're', hc: '#5a4a42', glass: '#c9a227', hold: 'cap', size: 1.34, skin: '#f3cba8'},
  /* người ở phố cổ và Tây Hồ */
  dama: {fem: 1, fit: 'tapde', oc: '#d8748a', top: '#fff3d6', pants: '#5a4a52', hair: 'bui', hc: '#4a3a36', hat: 'daubep', earring: 1},
  bai: {fem: 1, fit: 'hanphuc', oc: '#eef3f7', hair: 'dai', hc: '#14121a', earring: 1},
  hanfu: {fem: 1, fit: 'hanphuc', oc: '#f08aa8', hair: 'haibim', hc: '#2a1c22', earring: 1},
  hu: {fit: 'hanphuc', oc: '#4a5a52', hair: 'ong', hc: '#c9c7c2', beard: '#c9c7c2', glass: '#6b4a2f', hold: 'sach', act: 'cam'},
  cha: {fit: 'taiji', hair: 'ngan', hc: '#5a5a62', mus: '#5a5a62', hat: 'noi', hatc: '#3a4256', skin: '#eec3a2'},
  chuan: {fit: 'canhat', oc: '#3f7f9a', top: '#f4efe2', pants: '#4a4038', hair: 'ngan', hc: '#2a2624', hat: 'nonla', mus: '#2a2624', skin: '#dfae88', size: 1.32},
  dao: {fem: 1, fit: 'hoodie', oc: '#f2a02e', pants: '#3a4a6b', hair: 'duoi', hc: '#2a1f1c', hat: 'luoitrai', hatc: '#2f8f8a', bag: '#e8553a', hold: 'bang', act: 'cam'},
  /* người ở làng tuyết */
  guo: {fit: 'aobong', oc: '#6a5a3c', scarf: '#8a4a34', hair: 'ngan', hc: '#6a6a70', mus: '#6a6a70', hat: 'mulong', hatc: '#6b4a34', skin: '#e8b48e', size: 1.36},
  xiaohu: {fit: 'aobong', oc: '#f2a02e', scarf: '#d8352a', hair: 'dung', hc: '#1f1a1a', hat: 'mulong', hatc: '#d8352a', glove: '#d8352a', size: .94},
  tang: {fem: 1, fit: 'aobong', oc: '#d8354a', scarf: '#fff3d6', pants: '#4a3a52', hair: 'haibim', hc: '#2a1a1c', glove: '#fff3d6'},
  bing: {fem: 1, fit: 'aobong', oc: '#4f9fd6', scarf: '#ffffff', pants: '#26304a', shoe: '#f4f6fa', hair: 'duoi', hc: '#1c1a22', hat: 'tainghe', glove: '#ffffff'},
  xueyi: {fem: 1, fit: 'aobong', oc: '#7a3a6a', scarf: '#e8b23a', pants: '#3a2f42', hair: 'bui', hc: '#4a4048', earring: 1, glove: '#7a3a6a'},
  yan: {fit: 'aobong', oc: '#3a4f6a', scarf: '#9a9aa2', hair: 'ong', hc: '#c9c7c2', beard: '#c9c7c2', glass: '#3a2c22', glove: '#6b4630', act: 'cam'},
  laoyu: {fit: 'aobong', oc: '#4a5a3c', scarf: '#6b4a34', hair: 'ong', hc: '#f1efe9', beard: '#f1efe9', hat: 'mulong', hatc: '#4a3a2e', skin: '#eec3a2', act: 'ngoi'},
  xiaola: {fem: 1, fit: 'tapde', oc: '#c8352a', top: '#fff3d6', pants: '#3a2f36', hair: 'bob', hc: '#1f1a1a', hat: 'noi', hatc: '#c8352a', hold: 'bang', act: 'cam'},
  lou: {fit: 'vest', oc: '#7a1f1a', tie: '#e9b93c', pants: '#22252e', hair: 'ngan', hc: '#1c1a1f'},
};
/* nhân vật trong giáo trình 新HSK教程, ngoại hình bám theo mô tả trong bài (Lý Văn cao, áo đen, tóc ngắn…) */
export const CAST = {
  刘明: {fit: 'canhat', oc: '#3f6a8f', top: '#f4f1ea', pants: '#3a4256', hair: 'ngan', hc: '#1f1a1a', glass: '#2c3140', vo: .9},
  王一雪: {fem: 1, fit: 'canhat', oc: '#2f8f8a', top: '#fff8ea', pants: '#4a4250', hair: 'bob', hc: '#2a1a1c', earring: 1, vo: 1},
  刘小雪: {fem: 1, fit: 'dongphuc', oc: '#f4f6fa', pants: '#2f4f9a', scarf: '#d8352a', hair: 'duoi', hc: '#2a1f1c', bag: '#e87a9a', size: 1.14, vo: 1.12},
  刘小明: {fit: 'hoodie', oc: '#f2b632', pants: '#3a4a6b', hair: 'dung', hc: '#1f1a1a', bag: '#2f6fd0', size: .98, vo: 1.2},
  白家月: {fem: 1, fit: 'hoodie', oc: '#f08a7a', pants: '#5b6478', hair: 'dai', hc: '#5a3a2a', hat: 'noi', hatc: '#fdf3e0', bag: '#8f6fd6', vo: 1.06},
  李文: {fit: 'hoodie', oc: '#2a2d36', pants: '#3a4256', hair: 'ngan', hc: '#16161c', bag: '#5aa77a', size: 1.4, vo: .94},
  杨同乐: {fit: 'vest', oc: '#4f6a4a', tie: '#f2c23c', pants: '#3a3a44', hair: 're', hc: '#2a1f1c', vo: .92},
  王一飞: {fem: 1, fit: 'vay', oc: '#8f7ad6', hair: 'bui', hc: '#3a2226', glass: '#6b4a8f', vo: 1.03},
  陈天中: {fit: 'bongda', oc: '#2f6fd0', hair: 'dung', hc: '#1c1a22', hat: 'tainghe', vo: .97},
  安妮: {fem: 1, fit: 'vay', oc: '#f2b632', hair: 'haibim', hc: '#d8a84a', skin: '#fbdcc8', shoe: '#e8553a', vo: 1.08},
  服务员: {fem: 1, fit: 'tapde', oc: '#a8322a', top: '#ffffff', skirt: '#2c2f3a', hair: 'bui', hc: '#1f1a1a', hold: 'bang', act: 'cam', vo: 1.05},
  售货员: {fit: 'tapde', oc: '#2f7a4a', top: '#f2c23c', pants: '#4a4038', hair: 'ngan', hc: '#2a1f1c', hat: 'rom', vo: .9},
  小李: {fit: 'dongphuc', oc: '#3a4a6b', pants: '#23262f', hair: 'ngan', hc: '#1f1a1a', hat: 'luoitrai', hatc: '#2f4f9a', vo: .92},
  李老师: {fit: 'vest', oc: '#7a5a3c', tie: '#2f5f9a', pants: '#4a4038', hair: 're', hc: '#4a4a52', glass: '#3a2418', hold: 'sach', act: 'cam', vo: .88},
  工作人员: {fem: 1, fit: 'dongphuc', oc: '#5aa77a', pants: '#3a4a3c', hair: 'duoi', hc: '#3a2a26', vo: 1.04},
  李叔叔: {fit: 'canhat', oc: '#8a3a3a', top: '#f6ead0', pants: '#3a3a44', hair: 're', hc: '#5a5a62', mus: '#5a5a62', vo: .86},
  张阿姨: {fem: 1, fit: 'tapde', oc: '#d85a7a', top: '#f6e3c0', pants: '#5a4a6b', hair: 'bui', hc: '#4a3a3a', earring: 1, vo: .97},
  刘爷爷: {fit: 'taiji', hair: 'ong', hc: '#f1efe9', beard: '#f1efe9', vo: .8}, 房东: {fem: 1, fit: 'canhat', oc: '#b8683a', top: '#fff3d6', pants: '#4a4250', hair: 'bob', hc: '#5a4a42', glass: '#8a3a2a', vo: .95},
  护士: {fem: 1, fit: 'blouse', hair: 'bui', hc: '#2a1f1c', vo: 1.06}, 同学: {fem: 1, fit: 'dongphuc', oc: '#f4f6fa', pants: '#2f4f9a', scarf: '#d8352a', hair: 'bob', hc: '#1c1a22', bag: '#f2b632', size: 1.14, vo: 1.1},
  同事: {fit: 'vest', oc: '#4a5a7a', tie: '#e8794a', hair: 'ngan', hc: '#2a1f1c', vo: .95}, 学生们: {fem: 1, fit: 'hoodie', oc: '#5aa7d6', hair: 'haibim', hc: '#2a1f1c', vo: 1.1}, 卖东西的: {fit: 'tapde', oc: '#2f7a4a', top: '#f2c23c', pants: '#4a4038', hair: 'ngan', hc: '#2a1f1c', hat: 'rom', vo: .9}
};
CAST.王老师 = CAST.老师 = {...LOOKS.wang, vo: 1}; CAST.路人 = {...CAST.同事, fit: 'hoodie', oc: '#c98a3a'}; CAST.邻居 = {...CAST.刘明, oc: '#8f5a3a', glass: 0};
const pick = a => a[Math.random() * a.length | 0];
export function randomLook(){
  const f = Math.random() < .5;
  return {fem: f ? 1 : 0, skin: pick(['#f7d3bd', '#f3cba8', '#e8b48e', '#fbdcc8']), hc: pick(['#2a1f1c', '#1c1a22', '#5a3a2a', '#7a4a2c', '#3a2a3a']), hair: f ? pick(['bob', 'dai', 'duoi', 'haibim', 'bui']) : pick(['ngan', 're', 'dung']),
    fit: f ? pick(['vay', 'hoodie', 'canhat', 'hanphuc', 'aodai']) : pick(['hoodie', 'canhat', 'vest', 'bongda', 'hanphuc']), oc: pick(['#3f8fd6', '#e8794a', '#5aa77a', '#d85a7a', '#8f7ad6', '#e2b23a', '#4aa7b0', '#c65a4a']), pants: pick(['#3a4a6b', '#4a4038', '#5b6478', '#2f3a34']), bag: Math.random() < .35 ? pick(['#e8553a', '#2f6fd0', '#f2b632', '#5aa77a']) : 0, hat: Math.random() < .28 ? pick(['luoitrai', 'noi', 'nonla', 'tainghe']) : 0, size: 1.2 + Math.random() * .14};
}
