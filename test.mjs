
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import app from './dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_reports.sql','utf8'))
const store=new Map()
const env={PHISHDESK_REVIEWER:'review@example.test',
 DB:{
 prepare(sql){
  const q=db.prepare(sql)
  let args=[]
  return {
   bind(...input){args=input;return this},
   all(){return {results:q.all(...args)}},
   first(){return q.get(...args)},
   run(){return {meta:q.run(...args)}}}
 },batch(stmts){return stmts.map(q=>q.all())}},
 BUCKET:{put(k,v){store.set(k,v)},get(k){return {body:store.get(k)}},delete(k){store.delete(k)}}}
const origin='https://phishdesk.example'
async function req(path,user,data,extra={}){
 const headers={origin,'x-phishdesk':'app','content-type':'application/json',...extra}
 if(user){headers['oai-authenticated-user-id']=user;headers['oai-authenticated-user-email']=user+'@example.test'}
 const res=await app.fetch(new Request(origin+path,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined}),env)
 const value=res.headers.get('Content-Type')?.includes('json')?await res.json():await res.text()
 return {code:res.status,value}
}
const state=async user=>(await req('/api/state',user)).value
const report={message:'SecretA Pay ₹500 within 5 minutes. https://check.example/work?utm_source=group',category:'Internship',status:'Scam',owner:'review'}
const mockJpeg='data:image/jpeg;base64,'+Buffer.from([255,216,255,...new Array(23).fill(0),255,217]).toString('base64')
let id,id2
test('Public views and assets',async()=>{
 for(const path of ['/','/demo','/style.css','/app.js','/engine.js','/cloud.js','/icons.js','/campus.svg','/Inter.woff2'])assert.equal((await req(path)).code,200)
 assert.equal((await req('/worker/api.js')).code,404)
})
test('Reject anonymous writes, invalid attachments and foreign origins',async()=>{
 assert.equal((await req('/api/reports',null,report)).code,401)
 assert.equal((await req('/api/reports','a',report,{origin:'https://other.example'})).code,403)
 assert.equal((await req('/api/reports','a',{...report,screenshot:'not an image'})).code,400)
 assert.equal((await req('/api/reports','a',{...report,message:''})).code,400)
})
test('Separate signed-in accounts can submit matching reports without granting themselves a verdict',async()=>{
 const a=await req('/api/reports','a',{...report,screenshot:mockJpeg})
 assert.equal(a.code,201);id=a.value.id
 const b=await req('/api/reports','b',{...report,message:'SecretB https://CHECK.example/work#campaign'})
 assert.equal(b.code,201);id2=b.value.id;assert.notEqual(id,id2)
 for(const who of ['a','b']){
  let s=await state(who)
  assert.equal(s.reports.length,1);assert.equal(s.reports[0].status,'Under review');assert.equal(s.reviewer,false)
  assert.equal((await req('/api/decision',who,{id,status:'Scam'})).code,403)
 }
 assert.equal((await state('review')).reports.length,2)
 assert.equal((await state()).reports.length,0)
 assert.equal((await state()).alerts.length,0)
})
test('Screenshots are private to the owner and assigned reviewer',async()=>{
 for(const [u,c] of [[null,401],['a',200],['b',404],['review',200]])assert.equal((await req('/api/evidence/'+id,u)).code,c)
})
const decide=async (status,expected)=>req('/api/decision','review',{id,status,expected,notes:'private notes'})
async function cases(){return (await state('review')).reports.map(r=>[r.id,r.revision])}
test('Reviewer confirms a group atomically and anonymous viewers get one redacted warning',async()=>{
 const before=await cases()
 assert.equal((await decide('Scam',before.slice(0,1))).code,409)
 assert.equal((await decide('Scam',before)).code,200)
 assert.equal((await decide('Safe',before)).code,409)
 let pub=await state()
 assert.equal(pub.alerts.length,1);assert.equal(pub.alerts[0].n,2)
 assert.doesNotMatch(JSON.stringify(pub),/SecretA|SecretB|private notes|check\.example|PD-|screenshot/)
 for(const who of ['a','b'])assert.equal((await state(who)).reports[0].status,'Scam')
})
test('Revising to Suspicious removes the alert, and Safe is reflected for both accounts',async()=>{
 for(const verdict of ['Suspicious','Safe']){
  const old=(await req('/api/version')).value
  assert.equal((await decide(verdict,await cases())).code,200)
  assert.notEqual((await req('/api/version')).value.revision,old.revision)
  assert.equal((await state()).alerts.length,0)
  assert.equal((await state('b')).reports[0].status,verdict)
 }
})

