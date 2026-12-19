// Development on the loopback interface only. This file never ships to the public Worker.
import './build.mjs'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
const app=(await import('./dist/server/index.js')).default
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_reports.sql','utf8'))
const storage=new Map()
const env={PHISHDESK_REVIEWER:'reviewer@example.test',
 DB:{
  prepare(sql){
   const q=db.prepare(sql);let args=[]
   return {bind(...a){args=a;return this},all(){return {results:q.all(...args)}},first(){return q.get(...args)},run(){return {meta:q.run(...args)}}}
  },batch(stmts){return stmts.map(s=>s.all())}
 },
 BUCKET:{put(k,v){storage.set(k,v)},get(k){return {body:storage.get(k)}},delete(k){storage.delete(k)}}}
const port=Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||4173
const server=createServer(async(req,res)=>{
 try{
  const origin='http://'+req.headers.host
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host)){res.writeHead(403);return res.end()}
  const path=new URL(req.url,origin).pathname
  const role=req.headers.cookie?.match(/(?:^|; )pdtest=(alice|bob|reviewer)(?:;|$)/)?.[1]
  const chooser=`<div style="padding:8px;background:#e1edff;text-align:center;font:14px system-ui;color:#17315f">Local test only · ${role||'Guest'} &nbsp; | &nbsp; Switch test user &nbsp; ${['alice','bob','reviewer','guest'].map(s=>`<a style="margin:0 7px" href="/test-user/${s}">${s}</a>`).join('')}</div>`
  if(path.startsWith('/test-user/')||path==='/signout-with-chatgpt'){
   const next=path.split('/').pop()
   res.writeHead(303,{'Location':'/','Set-Cookie':'pdtest='+(['alice','bob','reviewer'].includes(next)?next:'guest')+'; SameSite=Strict; HttpOnly; Path=/'})
   return res.end()
  }
  if(path==='/signin-with-chatgpt'){
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
   return res.end(chooser)
  }
  const headers=new Headers()
  for(const key of ['origin','content-type','x-phishdesk','content-length'])if(req.headers[key])headers.set(key,req.headers[key])
  if(role){headers.set('oai-authenticated-user-id',role);headers.set('oai-authenticated-user-email',role+'@example.test')}
  const chunks=[]
  for await(const c of req)chunks.push(c)
  const response=await app.fetch(new Request(origin+req.url,{method:req.method,headers,body:chunks.length?Buffer.concat(chunks):undefined}),env)
  res.writeHead(response.status,Object.fromEntries(response.headers))
  if(response.headers.get('Content-Type')?.includes('text/html'))res.end((await response.text()).replace('<body>','<body>'+chooser))
  else res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(500);res.end('Local test failed.')}
})
server.listen(port,'127.0.0.1',()=>console.log('Local test only at http://127.0.0.1:'+port+'/'))

