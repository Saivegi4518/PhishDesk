
const common={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'}
const json=(body,status=200)=>Response.json(body,{status,headers:common})
const fail=(status,message)=>json({error:message},status)
const types={html:'text/html; charset=utf-8',css:'text/css',txt:'text/plain',svg:'image/svg+xml',woff2:'font/woff2',js:'text/javascript; charset=utf-8'}
const titles={'Internship':'Fake internship offer','Scholarship':'Fraudulent scholarship','College fees':'Fake fee request','Account security':'Account phishing attempt','Giveaway':'Fake giveaway','Other':'Campus scam warning'}
const reminders={'Internship':'Confirm offers directly with the placement cell.','Scholarship':'Contact the financial aid office before applying.','College fees':'Use the official college fee portal.','Account security':'Keep passwords and one-time codes private.','Giveaway':'Check the organiser independently.','Other':'Check with a trusted campus office.'}
const makeId=()=>crypto.randomUUID().replaceAll('-','').toUpperCase()
function identity(request,env){
 const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email')?.toLowerCase().trim()
 if(!id||!email)return {id:null,reviewer:false}
 return {id,reviewer:email===env.PHISHDESK_REVIEWER?.toLowerCase().trim()}
}
function mapReport(r){
 return {id:r.id,title:r.message.slice(0,65)+(r.message.length>65?'…':''),category:r.category,message:r.message,time:r.created,urls:JSON.parse(r.urls),status:r.verdict,notes:r.notes,reviewed:r.reviewed,revision:r.revision,alert:r.alert,screenshot:r.image?'/api/evidence/'+r.id:''}
}
async function snapshot(db,user){
 // Only a signed-in owner or reviewer can retrieve private report content.
 const stmts=[
 db.prepare("SELECT count(*) AS n,coalesce(sum(revision),0) AS version FROM reports"),
 db.prepare("SELECT alert,category,reviewed,message FROM reports WHERE verdict='Scam' AND alert IS NOT NULL ORDER BY reviewed DESC,created DESC"),
 db.prepare("SELECT category,verdict,CAST((created + 19800000) / 86400000 AS INTEGER) AS day,count(*) AS n FROM reports GROUP BY category,verdict,day")
 ]
 if(user.id)stmts.push(user.reviewer?db.prepare("SELECT * FROM reports ORDER BY created DESC,id DESC"):db.prepare("SELECT * FROM reports WHERE owner=? ORDER BY created DESC,id DESC").bind(user.id))
 const [v,c,metrics,privateRows]=await db.batch(stmts)
 const cards=new Map()
 for(const row of c.results){
  if(cards.has(row.alert)){cards.get(row.alert).n++;continue}
  const signs=PD.analyze(row.message).warnings.map(w=>w.title)
  const prefix=signs.length?'Watch for '+signs.slice(0,2).join(' and ').toLowerCase()+'. ':''
  cards.set(row.alert,{id:row.alert,c:row.category,title:titles[row.category],n:1,at:row.reviewed,signs,desc:prefix+reminders[row.category]})
 }
 return {viewer:user.id,signed:!!user.id,reviewer:user.reviewer,revision:v.results[0].n+'-'+v.results[0].version,alerts:[...cards.values()],metrics:metrics.results,reports:privateRows?privateRows.results.map(mapReport):[]}
}
async function createReport(data,db,bucket,user){
 const message=typeof data.message==='string'?data.message.trim():''
 if(!message||message.length>5000||!PD.categories.includes(data.category))return fail(400,'Choose a valid category and enter up to 5,000 characters.')
 const urls=PD.links(message)
 if(urls.length>20)return fail(400,'Please submit a maximum of 20 links in each report.')
 const recent=await db.prepare('SELECT count(*) AS n FROM reports WHERE owner=? AND created>?').bind(user.id,Date.now()-60000).first()
 if(recent.n>=15)return fail(429,'Please wait a minute before submitting another report.')
 const id='PD-'+makeId().slice(0,14)
 let image=0
 if(data.screenshot){
  if(typeof data.screenshot!=='string'||!data.screenshot.startsWith('data:image/jpeg;base64,')||data.screenshot.length>2000000)return fail(400,'Please attach a smaller image.')
  let bytes
  try{bytes=Uint8Array.from(atob(data.screenshot.slice(23)),s=>s.charCodeAt(0))}catch{return fail(400,'Unreadable image.')}
  if(bytes.length<24||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)return fail(400,'Invalid screenshot.')
  await bucket.put('evidence/'+id,bytes,{httpMetadata:{contentType:'image/jpeg'}})
  image=1
 }
 try{
  await db.prepare('INSERT INTO reports (id,owner,message,category,urls,created,image) VALUES(?,?,?,?,?,?,?)').bind(id,user.id,message,data.category,JSON.stringify(urls),Date.now(),image).run()
 }catch(e){if(image)await bucket.delete('evidence/'+id);throw e}
 return json({id},201)
}
async function decide(data,db){
 if(!['Safe','Suspicious','Scam'].includes(data.status)||!Array.isArray(data.expected)||typeof data.notes!=='string'||data.notes.length>500)return fail(400,'Check the verdict and notes.')
 const rs=await db.prepare('SELECT id,urls,created,revision FROM reports ORDER BY created DESC,id DESC').all()
 const g=PD.groups(rs.results.map(r=>({...r,time:r.created,urls:JSON.parse(r.urls)}))).find(g=>g.items.some(i=>i.id===data.id))
 if(!g)return fail(404,'Case not found.')
 const stale=()=>fail(409,'This case changed. Close it and review the latest reports before deciding.')
 const expected=g.items.map(i=>[i.id,i.revision])
 if(JSON.stringify(expected)!==JSON.stringify(data.expected))return stale()
 // All rows change in one statement. A stale concurrent decision changes none.
 const updated=await db.prepare(`UPDATE reports SET verdict=?,notes=?,reviewed=?,alert=?,revision=revision+1
 WHERE id IN (SELECT json_extract(value,'$[0]') FROM json_each(?))
 AND (SELECT count(*) FROM reports r JOIN json_each(?) j ON r.id=json_extract(j.value,'$[0]') AND r.revision=json_extract(j.value,'$[1]'))=?
 AND (SELECT count(*) FROM reports)=?`).bind(data.status,data.notes.trim(),Date.now(),data.status==='Scam'?'A-'+makeId().slice(0,16):null,JSON.stringify(expected),JSON.stringify(expected),expected.length,rs.results.length).run()
 if(updated.meta.changes!==expected.length)return stale()
 return json({ok:true})
}
async function handle(req,env){
 const url=new URL(req.url),path=url.pathname
 const user=identity(req,env)
 if(!path.startsWith('/api/')){
  const file=['/','/demo','/demo/'].includes(path)?'/index.html':path
  if(!Object.hasOwn(assets,file))return fail(404,'Page not found.')
  const [data,binary]=assets[file]
  const headers={...common,'Content-Type':types[file.split('.').pop()]}
  if(file!=='/index.html')headers['Cache-Control']='public, max-age=0, must-revalidate'
  return new Response(binary?Uint8Array.from(atob(data),c=>c.charCodeAt(0)):data,{headers})
 }
 const db=env.DB
 if(req.method==='GET'&&path==='/api/state')return json(await snapshot(db,user))
 if(req.method==='GET'&&path==='/api/version'){
  const row=await db.prepare('SELECT count(*) AS n,coalesce(sum(revision),0) AS version FROM reports').first()
  return json({revision:row.n+'-'+row.version,signed:!!user.id,reviewer:user.reviewer,viewer:user.id})
 }
 if(!user.id)return fail(401,'Sign in with ChatGPT to continue.')
 if(req.method==='GET'&&/^\/api\/evidence\/PD-[A-F0-9]{14}$/.test(path)){
  const id=path.split('/').at(-1)
  const item=await db.prepare('SELECT owner FROM reports WHERE id=? AND image=1').bind(id).first()
  if(!item||(!user.reviewer&&item.owner!==user.id))return fail(404,'Evidence not found.')
  const obj=await env.BUCKET.get('evidence/'+id)
  if(!obj)return fail(404,'Evidence not found.')
  return new Response(obj.body,{headers:{...common,'Content-Type':'image/jpeg','Content-Security-Policy':"default-src 'none'; sandbox"}})
 }
 if(req.method!=='POST')return fail(405,'Unsupported request.')
 if(req.headers.get('origin')!==url.origin||req.headers.get('x-phishdesk')!=='app'||req.headers.get('content-type')!=='application/json')return fail(403,'Use the PhishDesk site to make changes.')
 if(path==='/api/decision'&&!user.reviewer)return fail(403,'Only the campus reviewer can issue a verdict.')
 if(Number(req.headers.get('content-length'))>2100000)return fail(413,'The screenshot is too large.')
 let data
 try{const body=await req.text();if(body.length>2100000)return fail(413,'Please reduce the image size.');data=JSON.parse(body)}catch{return fail(400,'Unreadable request.')}
 if(!data||typeof data!=='object')return fail(400,'Invalid request.')
 if(path==='/api/reports')return createReport(data,db,env.BUCKET,user)
 if(path==='/api/decision')return decide(data,db)
 return fail(404,'Unknown action.')
}
export default {async fetch(request,env){
 try{return await handle(request,env)}
 catch(e){console.error('PhishDesk request error',e.name,e.message?.slice(0,140));return fail(503,'Campus service is temporarily unavailable. Please retry.')}
}}

