/* Cầu nối Tủ ba trăm ngăn <-> Học viện.
   - Cùng tài khoản Google (Firebase) và cùng tài liệu users/{uid} với app HSK, Học viện, Nhịp sống.
   - Tiến độ nằm ở trường `tu300` (chuỗi JSON). Không đọc, không ghi trường `s`.
   - Máy lưu trước (localStorage) nên đọc được khi mất mạng; có mạng thì gộp theo lần sửa mới nhất của từng ngăn.
   - Bài "Kể sâu hơn" dài nên chỉ lưu trên máy, không đẩy lên tài khoản.
   - AI: khóa Gemini của người dùng ở `en-ai`, dùng chung với app HSK.
   index.html gọi qua claude.use('db'|'sample') giống bản chạy trong Claude. */
(()=>{
const FBCFG={apiKey:"AIzaSyCzG2TNB2fwUSUDycsxQ8a2D1GaWzVHl28",authDomain:"hsk-app-f5201.firebaseapp.com",projectId:"hsk-app-f5201",storageBucket:"hsk-app-f5201.firebasestorage.app",messagingSenderId:"278418991443",appId:"1:278418991443:web:9cb95ad3a99e01b7ae59a6"};
const KEY='tu300-v1',isO=x=>x&&typeof x==='object'&&!Array.isArray(x),$=i=>document.getElementById(i);
const load=()=>{try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(isO(j)&&isO(j.read))return j}catch{}return{read:{},main:null}};
let L=load(),fb=null,ref=null,uns=null,tm=0,busy=false,again=false,bad=false;const subs=new Set();
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(L))}catch{
  // hết chỗ: bỏ các bài kể sâu, giữ tiến độ
  for(const k in L.read)delete L.read[k].deep;try{localStorage.setItem(KEY,JSON.stringify(L))}catch{say('Máy hết chỗ lưu, tiến độ chỉ giữ khi có mạng.')}}};
const emit=()=>subs.forEach(f=>f());
const slim=r=>{const{deep,...x}=r;return x};
/* gộp b vào a, bản nào sửa sau thì thắng */
function mix(a,b){let ch=false;for(const k in b?.read||{}){const r=b.read[k];if(isO(r)&&(+r.u||0)>(+a.read[k]?.u||0)){const d=r.deep||a.read[k]?.deep;a.read[k]=d?{...r,deep:d}:r;ch=true}}if(isO(b?.main)&&(+b.main.u||0)>(+a.main?.u||0)){a.main=b.main;ch=true}return ch}
const parse=dd=>{if(dd?.tu300==null)return{read:{},main:null};const j=JSON.parse(dd.tu300);if(!isO(j)||j.v!==1||!isO(j.read))throw{code:'tu300-state'};return j};
const later=(ms=700)=>{clearTimeout(tm);tm=setTimeout(push,ms)};
async function push(){if(!ref||bad)return;if(busy){again=true;return}busy=true;const R=ref;
  try{await fb.fs.runTransaction(fb.D,async tx=>{const sn=await tx.get(R),j=parse(sn.exists()?sn.data():{});
      const me={read:Object.fromEntries(Object.entries(L.read).map(([k,v])=>[k,slim(v)])),main:L.main};
      if(mix(j,me))tx.set(R,{tu300:JSON.stringify({v:1,read:j.read,main:j.main,at:Date.now()})},{merge:true})});if(R===ref)say('Đã đồng bộ với tài khoản Học viện.')}
  catch(e){if(e?.code==='tu300-state'){bad=true;say('Dữ liệu tủ trên tài khoản bị hỏng, chưa ghi đè. Tiến độ vẫn lưu trên máy này.')}else say('Chưa đồng bộ được, tiến độ đang lưu trên máy này.')}
  busy=false;if(again){again=false;later()}}
function onDoc(sn){let j;try{j=parse(sn.exists()?sn.data():{});bad=false}catch{bad=true;return say('Dữ liệu tủ trên tài khoản bị hỏng, chưa ghi đè. Tiến độ vẫn lưu trên máy này.')}
  if(mix(L,j)){keep();emit()}
  if(sn.metadata.fromCache)return;
  const newer=(+L.main?.u||0)>(+j.main?.u||0)||Object.keys(L.read).some(k=>(+L.read[k].u||0)>(+j.read[k]?.u||0));newer?later(200):say('Đã đồng bộ với tài khoản Học viện.')}
function onUser(u){uns?.();uns=null;ref=null;if($('bG'))$('bG').hidden=!!u;
  if(!u)return say('Chưa đăng nhập, tiến độ chỉ lưu trên máy này.');
  if(L.uid&&L.uid!==u.uid)L={read:{},main:null};L.uid=u.uid;keep();emit();ref=fb.fs.doc(fb.D,'users',u.uid);
  uns=fb.fs.onSnapshot(ref,{includeMetadataChanges:true},onDoc,()=>say('Mất kết nối tài khoản, tiến độ đang lưu trên máy này.'))}
const say=t=>{if($('dn'))$('dn').textContent=t};
async function start(){try{const b='https://www.gstatic.com/firebasejs/13.3.0/',[app,auth,fs]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js'),import(b+'firebase-firestore.js')]),a=app.initializeApp(FBCFG);fb={auth,fs,A:auth.getAuth(a),D:fs.getFirestore(a)};auth.onAuthStateChanged(fb.A,onUser)}
  catch{say('Đang ngoại tuyến, tiến độ lưu trên máy này.');addEventListener('online',()=>location.reload(),{once:true})}}
async function signIn(){if(!fb)return location.reload();const p=new fb.auth.GoogleAuthProvider();try{await fb.auth.signInWithPopup(fb.A,p)}catch(e){if(/popup-blocked|operation-not-supported/.test(e.code||''))return fb.auth.signInWithRedirect(fb.A,p);if(!/closed|cancelled/.test(e.code||''))say('Chưa đăng nhập được, thử lại nhé.')}}
/* thẻ khác trên cùng máy vừa ghi */
addEventListener('storage',e=>{if(e.key!==KEY)return;const j=load();if(j.uid===L.uid&&mix(L,j))emit()});
const sub=(f,make)=>{const g=()=>f(make());subs.add(g);g();return()=>subs.delete(g)};
const db={collection:()=>({onSnapshot:f=>sub(f,()=>({metadata:{fromCache:false},docs:Object.entries(L.read).map(([id,v])=>({id,data:()=>v}))}))}),
  doc:p=>({onSnapshot:f=>sub(f,()=>({metadata:{fromCache:false},exists:!!L.main,data:()=>L.main})),
    set:async v=>{const u=Math.max(Date.now(),(+(p==='state/main'?L.main:L.read[p.slice(5)])?.u||0)+1);if(p==='state/main')L.main={...v,u};else L.read[p.slice(5)]={...v,u};keep();later()}})};
/* ---- Gemini ---- */
const cfg=()=>{try{return JSON.parse(localStorage.getItem('en-ai')||'{}')||{}}catch{return{}}},fail=vi=>Object.assign(new Error(vi),{vi});
async function ask(q,web){const c=cfg(),ac=new AbortController(),t=setTimeout(()=>ac.abort(),60000);
  const go=m=>fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(m)+':generateContent',{method:'POST',signal:ac.signal,headers:{'Content-Type':'application/json','x-goog-api-key':c.key},body:JSON.stringify({contents:[{role:'user',parts:[{text:q}]}],generationConfig:{temperature:.5,maxOutputTokens:4096},...(web?{tools:[{google_search:{}}]}:{})})});
  try{let r=await go(c.model||'gemini-flash-latest');if(r.status===404&&c.model)r=await go('gemini-flash-latest');return{r,j:await r.json().catch(()=>({}))}}catch{throw fail('Không kết nối được tới AI. Kiểm tra mạng rồi thử lại.')}finally{clearTimeout(t)}}
async function sample(q,o={}){if(!cfg().key)throw fail('Cần khóa Gemini. Nhập một lần trong app Tiếng Trung, mục Nói với AI, rồi quay lại đây.');
  let x=await ask(q,o.webSearch),web=!!o.webSearch;
  // khóa miễn phí có thể hết lượt tra web hoặc model không hỗ trợ: kể không kèm nguồn và nói rõ
  if(web&&(x.r.status===400||x.r.status===429)&&!/API.?key/i.test(x.j.error?.message||'')){web=false;x=await ask(q+'\nLưu ý: lần này bạn KHÔNG tra web được. Mở đầu phần tiếng Việt bằng câu: "Chưa đối chiếu được với nguồn trên web." và nói rõ điều gì chưa chắc.',false)}
  if(!x.r.ok)throw fail(/API.?key/i.test(x.j.error?.message||'')?'Khóa Gemini không đúng. Đổi lại trong app Tiếng Trung, mục Nói với AI.':x.r.status===429?'Hết lượt dùng AI lúc này, thử lại sau ít phút.':'AI đang bận, thử lại sau nhé.');
  const c=x.j.candidates?.[0],text=(c?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join('').trim();if(!text)throw fail('AI chưa trả lời được, thử lại nhé.');
  const sources=(c.groundingMetadata?.groundingChunks||[]).map(g=>g.web).filter(w=>w?.uri).map(w=>({url:w.uri,title:w.title||w.uri}));return{text,truncated:c.finishReason==='MAX_TOKENS',sources}}
sample.limits=async()=>({webSearch:true});
self.claude={use:async n=>n==='db'?db:n==='sample'?sample:null};
addEventListener('DOMContentLoaded',()=>{if($('bG'))$('bG').onclick=signIn;start();
  if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})});
})();
