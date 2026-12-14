import {test} from 'node:test'
import assert from 'node:assert/strict'
import {request} from 'node:http'

test('R&D local API',async t=>{
  Object.assign(process.env,{PERPLEXITY_API_KEY:'fake',FIRECRAWL_API_KEY:'fake',POSTHOG_PERSONAL_KEY:'fake',POSTHOG_PROJECT_ID:'123',COMPOSIO_API_KEY:'fake'})
  const {server}=await import('./server.mjs')
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const host='127.0.0.1:4317'
  function call(path,body,headers={}){
    return new Promise((resolve,reject)=>{
      const req=request({hostname:'127.0.0.1',port:server.address().port,path,method:body?'POST':'GET',
        headers:{host,origin:'http://'+host,'content-type':'application/json',...headers}},res=>{
          let data=''
          res.on('data',c=>data+=c)
          res.on('end',()=>resolve([res.statusCode,data]))
        })
      req.on('error',reject)
      req.end(JSON.stringify(body))
    })
  }
  const payload={tool:'sonar',q:'AI'}
  assert.equal((await call('/.env'))[0],404)
  assert.equal((await call('/status',null,{host:'example.org'}))[0],403)
  assert.equal((await call('/run',payload,{origin:'https://example.org'}))[0],403)
  assert.equal((await call('/run',{tool:'fire',q:'https://127.0.0.1/'}))[0],400)
  assert.equal((await call('/run',{tool:'test',target:'other',q:''}))[0],400)
  assert.equal((await call('/run',{...payload,q:'a'.repeat(9000)}))[0],413)
  for(const [tool,domain,result,expected] of [
    ['sonar','api.perplexity.ai',{choices:[{message:{content:'Answer'}}],citations:['https://example.org']},'Answer'],
    ['fire','api.firecrawl.dev',{data:{branding:{color:'teal'},markdown:'Content'}},'teal'],
    ['hog','us.posthog.com',{results:[['page',10,3]]},'page / 10 / 3'],
    ['apps','backend.composio.dev',{items:[{toolkit:{slug:'mail'},status:'ACTIVE',secret:'private'}]},'mail · ACTIVE']
  ]){
    t.mock.method(globalThis,'fetch',async url=>{
      assert.equal(new URL(url).hostname,domain)
      return Response.json(result)
    })
    const [code,data]=await call('/run',{tool,q:'https://example.org'})
    assert.equal(code,200)
    assert.ok(data.includes(expected))
    assert.doesNotMatch(data,/private|fake/)
    t.mock.restoreAll()
  }
})
