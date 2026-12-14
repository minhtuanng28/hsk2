const $ = id => document.getElementById(id)
const tools = {
  papers: ['OpenAlex','Tìm bài nghiên cứu','Tra cứu tối đa 5 bài trên OpenAlex. Thử từ khóa tiếng Anh để có thêm kết quả.','Từ khóa','AI video editing'],
  sonar: ['Perplexity','Nghiên cứu web','Sonar tổng hợp câu trả lời tiếng Việt kèm nguồn. Bạn cũng có thể mở câu hỏi trên web Perplexity.','Câu hỏi','Xu hướng video ngắn tuần này?'],
  fire: ['Firecrawl','Phân tích thương hiệu','Đọc một trang công khai và lấy màu sắc, kiểu chữ cùng nội dung. Chỉ dùng URL bạn được phép thu thập.','URL công khai, không chứa mã truy cập','https://example.org/'],
  hog: ['PostHog','Sức khỏe sản phẩm','Đếm sự kiện, lượt xem và ngoại lệ đã ghi nhận trong 7 ngày qua. Cần dự án đã thu thập dữ liệu.'],
  test: ['Playwright','Kiểm thử giao diện','Mở trang bằng Chromium ở hai kích thước, kiểm tra lỗi JavaScript, HTTP và tràn ngang.'],
  apps: ['Composio','Kiểm kê kết nối','Đọc tên ứng dụng và trạng thái tài khoản đã liên kết trong dự án Composio. Không thực hiện hành động thay bạn.']
}
const local = location.origin === 'http://127.0.0.1:4317'
const config = local ? await fetch('/status').then(r=>r.json()).catch(()=>({})) : {}
const key = 'rd-notebook-v1'
let tool, result, controller
function read(){
  try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] }
}
function write(rows){
  try { localStorage.setItem(key,JSON.stringify(rows)); historyList(); return true }
  catch { $('message').textContent='Không thể lưu trong trình duyệt. Hãy tải tệp .md.'; return false }
}
function historyList(){
  $('history').replaceChildren()
  for(const item of read()){
    const row=document.createElement('div')
    row.className='row'
    for(const [text,fn] of [
      [item.date+' · '+item.name,()=>{select(item.tool); $('q').value=item.q; $('target').value=item.target; web(); show(item); $('output').scrollIntoView()}],
      ['Xóa',()=>{if(confirm('Xóa bản này khỏi sổ?')) write(read().filter(x=>x.id!==item.id))}]
    ]){
      const b=document.createElement('button')
      b.textContent=text; b.className='light'; b.onclick=fn; row.append(b)
    }
    $('history').append(row)
  }
}
function web(){
  $('web').href='https://www.perplexity.ai/search?q='+encodeURIComponent($('q').value.trim())
}
function select(id){
  controller?.abort()
  tool=id
  const [,title,hint,label,example]=tools[id]
  for(const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed',b.dataset.id===id)
  $('title').textContent=title
  $('hint').textContent=hint
  $('prompt').textContent=label||''
  $('q').hidden=$('q').disabled=!label
  $('q').placeholder=example||''
  $('q').type=id==='fire'?'url':'text'
  $('q').value=''
  $('web').hidden=!['papers','sonar'].includes(id)
  web()
  $('target').hidden=id!=='test'
  $('output').hidden=true
  $('message').textContent=''
  const ready=id==='papers'||config[id]
  $('status').textContent=id==='papers'?'Từ khóa được gửi đến OpenAlex, không cần nhập khóa.':
    !local?'Dùng API hoặc Chromium trong bản chạy trên máy. Xem “Cài kết nối” để thiết lập.':
    !ready?'Thiếu cấu hình. Xem “Cài kết nối”, sau đó khởi động lại máy chủ.':
    id==='test'?'Chạy trên máy bằng Chromium.':'Đã có cấu hình. Dịch vụ có thể tính phí khi chạy.'
  $('run').disabled=false
  $('run').textContent=ready?'Chạy thử →':local?'Xem hướng dẫn ↗':'Mở bản trên máy ↗'
}
for(const [id,[name]] of Object.entries(tools)){
  const b=document.createElement('button')
  b.textContent=name; b.dataset.id=id; b.onclick=()=>select(id)
  document.querySelector('nav').append(b)
}
function show(item){
  result=item
  $('output').hidden=false
  $('name').textContent=item.name
  document.querySelector('pre').textContent=item.text
  $('note').value=item.note
  $('links').replaceChildren()
  for(const [title,url] of item.links){
    if(!/^https?:\/\//i.test(url)) continue
    const a=document.createElement('a')
    a.href=url; a.textContent=title+' ↗'; a.target='_blank'; a.rel='noopener noreferrer'
    $('links').append(a)
  }
  $('video').hidden=!['papers','sonar'].includes(item.tool)
  $('video').href='https://minhtuanng28.github.io/tin-video/?topic='+encodeURIComponent($('video').hidden?'':item.q)
}
async function papers(q,signal){
  const r=await fetch('https://api.openalex.org/works?per_page=5&search='+encodeURIComponent(q),{signal})
  if(!r.ok) throw Error('OpenAlex HTTP '+r.status+' · Thử lại sau hoặc mở Perplexity.')
  const rows=(await r.json()).results
  return {text:rows.map((x,i)=>(i+1)+'. '+x.title+' ('+x.publication_year+') · '+x.cited_by_count+' trích dẫn').join('\n\n')||'Không có kết quả. Hãy đổi từ khóa.',
    links:rows.map((x,i)=>['Nguồn '+(i+1),x.doi||x.id])}
}
$('q').oninput=web
$('run').formNoValidate=true
document.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  if(tool!=='papers'&&!config[tool]){
    window.open(local?document.querySelector('header a').href:'http://127.0.0.1:4317/','_blank','noopener')
    return
  }
  const q=$('q').value.trim(),target=$('target').value
  if(!$('q').disabled&&(!q||!$('q').reportValidity())){ $('message').textContent='Nhập thông tin hợp lệ.'; return }
  controller?.abort()
  const active=controller=new AbortController()
  const signal=AbortSignal.any([active.signal,AbortSignal.timeout(75000)])
  $('message').textContent='Đang chạy…'
  $('run').disabled=true
  try{
    let data
    if(tool==='papers') data=await papers(q,signal)
    else {
      const r=await fetch('/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tool,q,target}),signal})
      data=await r.json()
      if(!r.ok) throw Error(data.error)
    }
    if(active.signal.aborted)return
    show({tool,q,target,name:tools[tool][0]+' · '+(q||(tool==='test'?target:tools[tool][1])),
      date:new Date().toLocaleString('vi-VN'),id:crypto.randomUUID(),note:'',links:[],...data})
    $('message').textContent=''
  }catch(err){if(!active.signal.aborted)$('message').textContent='Chưa chạy được. '+err.message}
  finally{if(!active.signal.aborted)$('run').disabled=false}
}
$('save').onclick=()=>{
  result.note=$('note').value
  if(write([result,...read().filter(x=>x.id!==result.id)].slice(0,20))) $('message').textContent='Đã lưu trong trình duyệt.'
}
$('download').onclick=()=>{
  const a=document.createElement('a')
  const md=['# '+result.name,result.date,result.text,...result.links.map(x=>x.join(' · ')),'## Ghi chú',$('note').value].join('\n\n')
  a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown'}))
  a.download='rd-'+result.id+'.md'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
select('papers')
historyList()
