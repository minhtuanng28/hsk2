// Local only. Never expose the provider keys through static files or API responses.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isIP} from 'node:net'
const env=process.env
const host='127.0.0.1:4317'
const base='https://minhtuanng28.github.io/'
const sites={academy:base+'hsk2/academy/',video:base+'tin-video/',lab:'http://'+host+'/'}
const chromium=await import('playwright').then(m=>m.chromium).catch(()=>null)
const executablePath=env.CHROMIUM_PATH||chromium?.executablePath()
const ready={
  sonar:!!env.PERPLEXITY_API_KEY, fire:!!env.FIRECRAWL_API_KEY,
  hog:!!env.POSTHOG_PERSONAL_KEY && /^\d+$/.test(env.POSTHOG_PROJECT_ID),
  apps:!!env.COMPOSIO_API_KEY, test:!!chromium && existsSync(executablePath)
}
class PublicError extends Error {}
async function request(url,key,body){
  const headers=body?{Authorization:'Bearer '+key,'Content-Type':'application/json'}:{'x-api-key':key}
  const r=await fetch(url,{method:body?'POST':'GET',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(50000)})
  if(!r.ok) throw new PublicError('API trả về HTTP '+r.status+(r.status===429?' · Kiểm tra hạn mức và thử lại sau.':' · Kiểm tra quyền và cấu hình.'))
  return r.json()
}
function publicPage(q){
  let u
  try {u=new URL(q)}catch{}
  if(!u||u.protocol!=='https:'||u.username||u.password||u.port||isIP(u.hostname)||!/^([\w-]+\.)+[a-z]{2,}$/i.test(u.hostname)||/\.(local|localhost|internal|lan)$/i.test(u.hostname))
    throw new PublicError('Chỉ nhập địa chỉ HTTPS của trang công khai.')
  return u.href
}
async function check(target){
  if(!Object.hasOwn(sites,target)) throw new PublicError('Trang không hợp lệ.')
  const browser=await chromium.launch({executablePath,timeout:10000})
  const rows=[]
  try {
    for(const width of [390,1440]){
      const page=await browser.newPage({viewport:{width,height:844},acceptDownloads:false})
      const errors=new Set()
      page.on('pageerror',e=>errors.add(e.message.slice(0,200)))
      page.on('response',r=>{if(r.status()>=400) errors.add(r.status()+' '+new URL(r.url()).pathname)})
      const start=Date.now()
      const response=await page.goto(sites[target],{waitUntil:'domcontentloaded',timeout:20000})
      const elapsed=Date.now()-start
      if(target==='lab'){
        const field=page.locator('#q')
        await field.fill('AI video',{timeout:3500})
        const url=await page.locator('#web').getAttribute('href',{timeout:2000})
        if(!url||new URL(url).searchParams.get('q')!=='AI video')errors.add('Lỗi chuyển câu hỏi sang Perplexity')
      }
      await page.waitForTimeout(1800)
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
      rows.push([width+' px · '+await page.title(),'HTTP '+response?.status()+' · DOM '+elapsed+' ms',
        'Tràn ngang: '+Math.max(0,overflow)+' px · Lỗi ghi nhận: '+errors.size,...[...errors].slice(0,8)].join('\n'))
      await page.close()
    }
    return {text:rows.join('\n\n'),links:[['Trang đã thử',sites[target]]]}
  }catch(e){
    throw new PublicError('Không mở được trang hoặc tương tác thất bại. '+(e.message.match(/net::ERR_[A-Z_]+/)?.[0]||e.name))
  }finally{await browser.close()}
}
async function run({tool,q,target}){
  if(!Object.hasOwn(ready,tool)||!ready[tool]) throw new PublicError('Chưa cấu hình công cụ này.')
  if(typeof q!=='string'||q.length>500||(tool==='sonar'&&!q.trim())) throw new PublicError('Đầu vào không hợp lệ.')
  switch(tool){
    case 'sonar': {
      const data=await request('https://api.perplexity.ai/chat/completions',env.PERPLEXITY_API_KEY,{
        model:'sonar',messages:[{role:'system',content:'Trả lời bằng tiếng Việt. Dẫn nguồn cho các nhận định và nêu điểm chưa chắc chắn.'},{role:'user',content:q}],max_tokens:1400})
      return {text:data.choices[0].message.content,links:(data.citations||[]).map((url,i)=>['['+(i+1)+'] '+url,url])}
    }
    case 'fire': {
      const url=publicPage(q)
      const {data}=await request('https://api.firecrawl.dev/v2/scrape',env.FIRECRAWL_API_KEY,{url,formats:['markdown','branding'],timeout:40000})
      return {text:['Nhận diện',JSON.stringify(data.branding||'Không tìm thấy',null,2).slice(0,5000),'Nội dung (tối đa 12.000 ký tự)',(data.markdown||'').slice(0,12000)].join('\n'),links:[['Trang gốc',url]]}
    }
    case 'hog': {
      const region=env.POSTHOG_REGION==='eu'?'eu':'us'
      const url='https://'+region+'.posthog.com/api/projects/'+env.POSTHOG_PROJECT_ID+'/query/'
      const {results}=await request(url,env.POSTHOG_PERSONAL_KEY,{query:{kind:'HogQLQuery',query:
        "SELECT event, count(), uniq(person_id) FROM events WHERE timestamp >= now() - INTERVAL 7 DAY GROUP BY event ORDER BY event IN ('$exception','$pageview') DESC, count() DESC LIMIT 25"}})
      return {text:'7 ngày · Sự kiện / Số lượt / Số người ước tính\n'+(results.map(row=>row.join(' / ')).join('\n')||'Chưa có dữ liệu.')}
    }
    case 'apps': {
      const {items}=await request('https://backend.composio.dev/api/v3/connected_accounts?limit=50',env.COMPOSIO_API_KEY)
      return {text:'Tối đa 50 kết nối\n'+(items.map(x=>(x.toolkit?.slug||'Ứng dụng')+' · '+x.status).join('\n')||'Chưa liên kết ứng dụng.')}
    }
    case 'test': return check(target)
  }
}
const files=new Map([['/','index.html'],['/app.js','app.js'],['/style.css','style.css']])
let busy=false
export const server=createServer(async(req,res)=>{
  const json=(data,status=200)=>{
    res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'})
    res.end(JSON.stringify(data))
  }
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' https://api.openalex.org; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  if(req.headers.host!==host) return json({},403)
  try{
    if(req.method==='GET'){
      if(req.url==='/status') return json(ready)
      const file=files.get(req.url)
      if(!file) return json({},404)
      const data=await readFile(new URL(file,import.meta.url))
      res.setHeader('Content-Type',({'index.html':'text/html','app.js':'text/javascript','style.css':'text/css'})[file]+'; charset=utf-8')
      return res.end(data)
    }
    if(req.method!=='POST'||req.url!=='/run'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json') return json({},403)
    if(busy)return json({error:'Đang có thử nghiệm khác. Vui lòng đợi.'},409)
    if(!(Number(req.headers['content-length'])<=8192))return json({},413)
    let body=''
    req.setEncoding('utf8')
    for await(const chunk of req) body+=chunk
    if(busy)return json({error:'Máy đang bận.'},409)
    busy=true
    try{json(await run(JSON.parse(body)))}finally{busy=false}
  }catch(e){
    json({error:e instanceof PublicError?e.message:'Không thể lấy kết quả. Kiểm tra mạng và cấu hình dịch vụ.'},400)
  }
})
if(process.argv[1]===fileURLToPath(import.meta.url)) server.listen(4317,'127.0.0.1',()=>console.log('R&D · http://'+host+'/'))
