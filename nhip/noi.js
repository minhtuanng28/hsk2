/* Cầu nối Nhịp sống <-> Học viện.
   - Cùng tài khoản Google (Firebase) và cùng tài liệu users/{uid} với app HSK, Học viện, Sức khoẻ, Việc hôm nay.
   - Dữ liệu riêng của Nhịp sống nằm ở trường `nhip` (chuỗi JSON). Trường `s` chỉ bị ghi khi tick việc của Học viện.
   - Đọc thêm: giấc ngủ + buổi tập (acad.health), lượt ôn HSK (days/cards), phút học (acad.sessions),
     việc hôm nay (acad.today), thẻ kế hoạch và lịch đăng (acad.plan). */
self.HV=(()=>{
const FBCFG={apiKey:"AIzaSyCzG2TNB2fwUSUDycsxQ8a2D1GaWzVHl28",authDomain:"hsk-app-f5201.firebaseapp.com",projectId:"hsk-app-f5201",storageBucket:"hsk-app-f5201.firebasestorage.app",messagingSenderId:"278418991443",appId:"1:278418991443:web:9cb95ad3a99e01b7ae59a6"};
const LSA='tuan-academy-v1',isO=x=>x&&typeof x==='object'&&!Array.isArray(x),deep=(a,b)=>{const o={...(isO(a)?a:{})};for(const k in b)o[k]=isO(b[k])?deep(o[k],b[k]):b[k];return o};
const vi=t=>isO(t)?t.vi||t.en||'':String(t??''),arr=x=>Array.isArray(x)?x:[];
let fb=null,user=null,ref=null,uns=null,H=null,rawS=null,Z=null,A=null,Q=[],qt=0,run=false,err='';
/* ---- kho riêng: gom nhiều thay đổi vào một giao dịch ---- */
const op=(id,t,v)=>new Promise((res,rej)=>{Q.push({id,t,v,res,rej});clearTimeout(qt);qt=setTimeout(commit,60)});
async function commit(){if(run||!Q.length)return;run=true;const L=Q;Q=[];
 try{if(!ref)throw{code:'signed-out'};await fb.fs.runTransaction(fb.D,async tx=>{const sn=await tx.get(ref),j=JSON.parse((sn.exists()&&sn.data().nhip)||'{"v":1,"S":{}}');if(!j||j.v!==1||!isO(j.S))throw{code:'nhip-state'};
  for(const o of L)o.t==='d'?delete j.S[o.id]:j.S[o.id]=o.t==='s'?o.v:deep(j.S[o.id],o.v);
  tx.set(ref,{nhip:JSON.stringify({v:1,S:j.S,at:Date.now()})},{merge:true})});L.forEach(o=>o.res())}
 catch(e){L.forEach(o=>o.rej(e))}
 run=false;if(Q.length)commit()}
const col={doc:id=>({set:v=>op(id,'s',v),update:v=>op(id,'u',v),delete:()=>op(id,'d')})};
/* ---- ghi ngược vào Học viện, giống cách app Việc hôm nay đang làm ---- */
async function acad(f){if(!ref)return false;let out=null;
 await fb.fs.runTransaction(fb.D,async tx=>{const sn=await tx.get(ref),dd=sn.exists()?sn.data():{},st=dd.s?JSON.parse(dd.s):null;if(!st||st.v!==1||!st.acad||st.acad.v!==1)throw{code:'acad-state'};
  f(st.acad);st.acad.updatedAt=Math.max(Date.now(),(st.acad.updatedAt||0)+1);st.updated=Math.max(Date.now(),(st.updated||0)+1);out=st.acad;
  tx.set(ref,{s:JSON.stringify(st),v:1,updated:fb.fs.serverTimestamp()},{merge:true})});
 try{localStorage.setItem(LSA,JSON.stringify(out))}catch{}return true}
function onDoc(sn){const dd=sn.exists()?sn.data():{};if(dd.s!==rawS){rawS=dd.s;Z=A=null;try{const st=JSON.parse(dd.s||'null');if(st&&st.v===1){Z=st;A=st.acad&&st.acad.v===1?st.acad:null}}catch{}}
 let N={};try{const j=JSON.parse(dd.nhip||'null');if(j&&isO(j.S))N=j.S}catch{return H.state('Dữ liệu trên tài khoản bị hỏng, chưa ghi đè')}
 H.snap({metadata:{fromCache:sn.metadata.fromCache},docs:Object.entries(N).map(([id,v])=>({id,data:()=>v}))})}
async function start(h){H=h;try{const b='https://www.gstatic.com/firebasejs/13.3.0/',[app,auth,fs]=await Promise.all([import(b+'firebase-app.js'),import(b+'firebase-auth.js'),import(b+'firebase-firestore.js')]),a=app.initializeApp(FBCFG);fb={auth,fs,A:auth.getAuth(a),D:fs.getFirestore(a)};
 auth.onAuthStateChanged(fb.A,u=>{uns?.();uns=null;user=u;rawS=Z=A=null;ref=u?fs.doc(fb.D,'users',u.uid):null;if(!u)return H.state('Chưa đăng nhập');H.uid(u.uid);uns=fs.onSnapshot(ref,{includeMetadataChanges:true},onDoc,e=>H.state('Mất kết nối ('+(e.code||'lỗi')+')'))})}
 catch(e){err='offline';H.state('Đang ngoại tuyến')}}
async function signIn(){if(!fb)return location.reload();const p=new fb.auth.GoogleAuthProvider();try{await fb.auth.signInWithPopup(fb.A,p)}catch(e){if(/popup-blocked|operation-not-supported/.test(e.code||''))return fb.auth.signInWithRedirect(fb.A,p);if(!/closed|cancelled/.test(e.code||''))throw e}}
/* ---- số liệu theo ngày ---- */
const hk=d=>d.split('-').map(Number).join('-'),hday=d=>A?.health?.days?.[d],p2=n=>String(n).padStart(2,'0'),ds=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),noon=s=>new Date(s+'T12:00:00');
const TPL={1:['run','Chạy nền',['30 phút','30 phút','35 phút','25 phút','35 phút','40 phút','40 phút','30 phút']],3:['swim','Bơi kỹ thuật',['10×50m','8×75m','6×100m','400m thả lỏng','5×150m','4×200m','3×300m','500m thả lỏng']],5:['run','Chạy chất lượng',['8 lượt 1 phút nhanh','6 lượt 2 phút nhanh','5 lượt 3 phút vùng 4','3 km nhẹ','3 lượt 6 phút tempo','2 lượt 10 phút tempo','tempo 20 phút','kiểm tra 5 km']],0:['swim','Bơi dài',['400m','500m','600m','500m nhẹ','800m','1.000m','1.200m','kiểm tra 1.500m']]};
const isEx=(e,t)=>(t==='run'?/run|chạy|treadmill/i:/swim|bơi/i).test(e?.t||'')&&(e.min||0)>=10;
function train(d){const s=A?.health?.tplan?.start;if(!s)return null;const n=Math.round((noon(d)-noon(s))/864e5),w=Math.floor(n/7),t=TPL[noon(d).getDay()];if(w<0||w>7||!t)return null;return{w:w+1,type:t[0],n:`${t[1]}: ${t[2][w]}`,done:arr(hday(d)?.ex).some(e=>isEx(e,t[0]))||!!A.health.tplan.manual?.[d]}}
const ses=(d,re)=>arr(A?.sessions).reduce((n,s)=>n+(s.d===d&&(!re||re.test(s.r))?+s.m||0:0),0);
function auto(d){const h=hday(d),x=arr(h?.ex).reduce((n,e)=>n+(+e.min||0),0);return{sl:h?.sleepMin?Math.round(h.sleepMin/6)/10:null,mv:h?Math.max(x,+h.azm||0)||null:null,steps:h?.steps??null,fo:ses(d)}}
const AU=[['','Không'],['hsk','Khi ôn từ trong app HSK'],['ex','Khi đồng hồ ghi buổi bơi hoặc chạy'],['sleep','Khi ngủ đủ mục tiêu'],['me','Khi học trong Học viện'],['zh','Khi học tiếng Trung trong Học viện']];
function hit(k,d){if(k==='hsk')return(Z?.days?.[hk(d)]||0)>0;if(k==='ex')return arr(hday(d)?.ex).some(e=>isEx(e,'run')||isEx(e,'swim'));if(k==='sleep')return(hday(d)?.sleepMin||0)>=(A?.health?.cfg?.goalSleep||480)*.95;if(k==='me')return ses(d,/^me/)>0;if(k==='zh')return ses(d,/^zh$/)>0;return false}
function items(d,T,tg){if(!A)return[];const o=[],g=train(d);if(g)o.push({id:'hv-gx',hv:'gx',n:g.n,sub:'Giáo án tuần '+g.w+' trên 8',t:tg,m:60,done:g.done});
 if(d===T){const td=A.today||{},cur=td.d===T;for(const i of arr(td.items)){if(!cur&&(i.done||i.rec))continue;const m=/^(\d\d):(\d\d)$/.exec(i.at||'');o.push({id:'hv-td-'+i.id,hv:'td',k:i.id,n:i.t,sub:'Việc hôm nay',t:m?m[1]*60+ +m[2]:null,m:30,done:!!i.done})}}
 for(const c of arr(A.plan?.cards))if(c.due===d)o.push({id:'hv-cd-'+c.id,hv:'cd',k:c.id,n:vi(c.t),sub:'Bảng kế hoạch'+(c.p?' · '+c.p:''),t:null,m:30,done:c.col==='done'});
 for(const p of arr(A.plan?.posts))if(p.d===d)o.push({id:'hv-ps-'+p.id,hv:'ps',k:p.id,n:'Đăng: '+vi(p.t),sub:'Lịch content'+(p.c?' · '+p.c:''),t:null,m:30,done:p.s==='live'});
 return o}
const tick=(e,d)=>acad(a=>{if(e.hv==='gx'){const p=a.health.tplan;p.manual=p.manual||{};e.done?delete p.manual[d]:p.manual[d]=true}else if(e.hv==='td'){const i=arr(a.today?.items).find(i=>i.id===e.k);if(i){i.done=!e.done;i.doneAt=i.done?Date.now():0}}else if(e.hv==='cd'){const c=arr(a.plan?.cards).find(c=>c.id===e.k);if(c)c.col=e.done?'todo':'done'}else if(e.hv==='ps'){const p=arr(a.plan?.posts).find(p=>p.id===e.k);if(p)p.s=e.done?'review':'live'}});
function info(T){if(!Z)return null;const now=Date.now(),D=864e5;let due=0,words=0;for(const c of Object.values(Z.cards||{})){words++;if(c&&c[3]<=now+108e5)due++}
 let st=0,t=noon(T).getTime(),k=()=>{const x=ds(new Date(t));return Z.days?.[hk(x)]||Z.fz?.[hk(x)]};if(!k())t-=D;while(k()&&st<3000){st++;t-=D}
 const c=A?.health?.coach,w=A?.health?.weekly;return{due,words,streak:st,today:Z.days?.[hk(T)]||0,steps:hday(T)?.steps,coach:c&&c.date===T?{title:c.title,body:c.body}:null,weekly:w&&now-(w.at||0)<4*D?w:null}}
/* ---- nạp lần đầu: lịch cố định của Học viện + việc đang có trên tài khoản ---- */
function seed(T){const o={},ev=(k,n,t,m,rep,x={})=>o['ev-'+k]={k:'ev',n,d:null,t,m,rep,from:T,until:null,done:false,...x},all=[0,1,2,3,4,5,6],les=k=>arr(A?.classes?.[k]?.lessons),step=(k,L)=>L.map((l,i)=>({i:k+i,n:vi(l.t).slice(0,120),x:!!l.done}));
 ev('sang','Tập hoặc thiền',450,30,all);ev('lam','Giờ làm ở Indochine',495,555,[1,2,3,4,5]);ev('on1','Ôn HSK 10 phút',570,15,all,{au:'hsk'});ev('build','Build dự án của giai đoạn',540,180,[6]);ev('review','Review tuần, viết case study',600,90,[0]);
 ev('sau','Học sâu: khoá chính và bài tập',1170,110,[1,3],{au:'me'});ev('pod','Podcast, đọc về AI marketing',1170,30,[2]);ev('wf','Thực hành nhỏ: chạy lại workflow',1170,30,[4]);ev('nk','Học tiếp và nhật ký tuần',1170,90,[5],{au:'me'});ev('trung','Lớp tiếng Trung',1215,90,[2,4,6]);ev('sangtao','Sáng tạo nội dung',1380,120,all);
 const hb=(k,n,f,au,i)=>o['hb-'+k]={k:'hb',n,f,au,s:au?ds(new Date(noon(T).getTime()-30*864e5)):T,o:i};hb('hsk','Ôn từ tiếng Trung',7,'hsk',1);hb('van','Bơi hoặc chạy bộ',4,'ex',2);hb('ngu','Ngủ đủ giờ',7,'sleep',3);hb('hoc','Học Marketing Engineering',3,'me',4);hb('sang','Tập hoặc thiền buổi sáng',7,'',5);
 const mp=(k,n,i,ks)=>o['mp-'+k]={k:'mp',n,o:i,ks};mp('zh','Tiếng Trung',1,step('zh',les('zh')));mp('me','Marketing AI',2,['me1','me2','me3','me4'].flatMap(c=>step(c,les(c).filter(l=>!l.done).slice(0,2))));mp('mkt','Việc MKT',3,step('w',arr(A?.work?.tasks).filter(t=>!t.done).slice(0,8)));
 mp('sk','Sức khỏe',4,step('s',[{t:'Xong giáo án bơi và chạy 8 tuần'},{t:'Đo cân và vòng eo hằng tháng'}]));mp('st','Sáng tạo',5,step('c',[{t:'Giữ nhịp ra video mỗi tuần'}]));mp('tc','Tài chính',6,step('t',[{t:'Xem lại thu chi mỗi tháng'}]));
 o['gl-tu']={k:'gl',n:'Từ đã học trong app HSK',a:7,v:0,g:1894,un:'từ',au:'words',o:1};o.cfg={k:'cfg',name:'Tuấn',mapc:'Trọng tâm 2027'};return o}
const LINKS=[['Học viện 3D','../academy/'],['Tiếng Trung','../'],['Tiếng Anh','../en.html'],['Thị trấn Hán ngữ','../the-gioi/'],['Sức khỏe','../health/'],['Ngân hàng','../finance/'],['Phòng MKT','../academy/?room=work'],['CRM','../academy/?room=crm'],['Tin → Video','/tin-video/'],['Việc hôm nay','../note/'],['Tủ ba trăm ngăn','../tu/']];
return{start,signIn,signOut:()=>fb?.auth.signOut(fb.A),col,auto,hit,items,tick,info,seed,LINKS,AU,has:d=>!!hday(d),get user(){return user},get ready(){return!!A},get off(){return!!err}}})();
