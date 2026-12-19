'use strict'
// Live records are never cached in localStorage. Only /demo uses the fictional dataset.
const sandbox=location.pathname.replace(/\/$/,'')==='/demo'||location.protocol==='file:'
let cloud={alerts:[],metrics:[],reports:[],signed:false,reviewer:false,revision:null}
let currentPoll=false,liveSaving=false,versionSerial=0,viewingReport='',lastFailed=false
async function request(path,data){
 const options={cache:'no-store',credentials:'same-origin'}
 if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json','X-PhishDesk':'app'},body:JSON.stringify(data)})
 const res=await fetch('/api/'+path,options)
 if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Connection interrupted. Please reload and sign in again.')
 const body=await res.json()
 if(!res.ok)throw Error(body.error||'Service unavailable. Please retry.')
 return body
}
const signIn=()=>`<a class="btn primary" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent('/'+location.hash)}">${icon('UserRound',17)}Sign in with ChatGPT</a>`
function account(){
 show(cloud.signed?'My account':'Campus access',`<div class="notice"><b>${cloud.reviewer?'Campus reviewer':cloud.signed?'Student account':'Public visitor'}</b><p>${cloud.reviewer?'You can see and review campus submissions. Notes are visible to the students in the case.':cloud.signed?'Your reports are shared with the campus reviewer. Sign in with the same account on any device to track them.':'Read alerts, take the quiz or check a message without signing in. Sign in to submit and track a report.'}</p></div><p class="small">This student project is for hackathon testing. Use fictional data only. The practice workspace is separate from the shared campus database.</p>${cloud.signed?'<a class="btn" target="_top" href="/signout-with-chatgpt?return_to=%2F">Sign out</a>':signIn()}<a class="btn" href="/demo">${icon('CirclePlay')}Open practice demo</a>`)
}
function authPanel(){
 return `<section class="panel pad stack" style="max-width:570px;margin:30px auto">${box('LockKeyhole','sky')}<h2>Sign in to see your reports</h2><p>Use your ChatGPT account to submit evidence and see your reviewer’s decision on any device.</p>${signIn()}<a class="btn" href="/demo">Try with fictional data</a></section>`
}
function liveHeader(){
 const actions=document.querySelector('.actions')
 if(sandbox){
  document.querySelector('.avatar').textContent='D'
  $('mode').innerHTML=`<div class="wrap between"><span>Practice mode · Fictional data on this browser</span><a href="/">Open live site</a></div>`
  return
 }
 $('mode').innerHTML=lastFailed?'<div class="wrap">Connection lost. Retrying automatically…</div>':''
 actions.innerHTML=`${cloud.reviewer?`<button class="btn compact review ${view==='review'?'active':''}" onclick="go('review')">${icon('ShieldUser',17)}Reviewer</button>`:'<a class="btn compact" href="/demo">Try demo</a>'}${cloud.signed?`<button class="avatar" aria-label="My account" onclick="account()">${icon('UserRound',18)}</button>`:`<a class="btn primary compact" href="/signin-with-chatgpt?return_to=%2F" target="_top">Sign in</a>`}`
 $('foot').innerHTML=`<span>PhishDesk · NSRIT student project · Use fictional evidence</span><div class="flex"><a href="/demo">Practice mode</a><button onclick="account()">Account</button></div>`
}
function liveHome(){
 const reportsPane=cloud.signed&&reports.length?head(cloud.reviewer?'Recent submissions':'My recent reports','reports')+table(reports.slice(0,6)):
 `<div class="pad stack"><div class="between"><h2>How reporting works</h2>${icon('ShieldCheck',23)}</div>${[
 ['ScanSearch','sky','Check the message','Paste a message or link to see warning signs. This check runs on your device.'],
 ['Files','violet','Submit a report','Sign in to send it for review. Matching links are grouped into a single case.'],
 ['Megaphone','mint','Warn the campus','Only a reviewer can publish an alert. Your original text and screenshots stay off the board.']
 ].map(([i,c,t,d])=>`<div class="rowtext">${box(i,c)}<div><h3>${t}</h3><p class="small" style="margin-top:5px">${d}</p></div></div>`).join('')}<hr><div class="between flexwrap"><div><b>Judging PhishDesk?</b><p class="small">Try both roles with fictional evidence.</p></div><a href="/demo" class="btn">${icon('CirclePlay')}Try full demo</a></div></div>`
 return `<section class="hero"><div class="eyebrow flex">${icon('University',18)}NSRIT Campus</div><h1>Campus safety hub</h1><p>Report suspicious messages and protect your campus.</p><div class="flex">${reportBtn}${cloud.signed?trackBtn:`<a class="btn" href="/demo">${icon('CirclePlay',18)}Try full demo</a>`}</div></section>
 ${cloud.metrics.length?stats():'<div style="height:22px"></div>'}
 <div class="columns"><section class="panel">${reportsPane}</section><aside><section class="panel">${head('Campus alerts','alerts','<span class="red">'+icon('Radio',21)+'</span>')}${cloud.alerts.slice(0,3).map(alertRow).join('')||empty('No confirmed scams','Verified warnings will appear here.')}</section><button class="panel quizpromo" onclick="go('quiz')">${box('Trophy','violet',22)}<div class="grow"><h3>Can you spot a scam?</h3><p class="small">Take the 5-question safety quiz</p></div>${icon('ChevronRight')}</button></aside></div>`
}
function syncWidget(){
 const query=$('search')?.value,sel=$('bf')?.value||$('rf')?.value,focus=document.activeElement?.id
 render()
 if($('search')&&query!==undefined){
  $('search').value=query
  if($('bf')){$('bf').value=sel;boardFilter()}
  else if($('rf')){$('rf').value=sel;caseFilter()}
  else listFilter()
  if(focus==='search')$('search').focus()
 }
 if(modal.open&&viewingReport&&get(viewingReport))detailsOf(viewingReport)
}
async function updateLive(initial=false){
 if(currentPoll||liveSaving)return
 currentPoll=true
 const seq=++versionSerial
 try{
  const v=initial?null:await request('version')
  if(seq!==versionSerial)return
  if(!v||lastFailed||v.revision!==cloud.revision||v.viewer!==cloud.viewer||v.signed!==cloud.signed||v.reviewer!==cloud.reviewer){
   const next=await request('state')
   if(seq!==versionSerial)return
   if(cloud.viewer!==next.viewer||cloud.signed!==next.signed||cloud.reviewer!==next.reviewer){modal.close();viewingReport='';draft={}}
   cloud=next;reports=next.reports;lastFailed=false
   if(initial)route();else syncWidget()
  }else if(view==='display')paintWall(cloud.alerts)
 }catch(e){
  if(seq!==versionSerial)return
  lastFailed=true
  if(view==='display')paintWall(cloud.alerts,true)
  else if(cloud.revision===null){
   $('main').innerHTML=`<section class="panel pad stack"><h2>Campus connection unavailable</h2><p>${esc(e.message)}</p><button class="btn primary" onclick="updateLive(true)">Retry</button><a href="/demo" class="btn">Open practice demo</a></section>`
  }else liveHeader()
 }finally{currentPoll=false}
}
async function changeLive(path,data){
 liveSaving=true;versionSerial++
 try{
  const result=await request(path,data)
  try{cloud=await request('state');reports=cloud.reports;lastFailed=false;render()}catch{lastFailed=true}
  return result
 }finally{liveSaving=false}
}
async function sendLive(){
 if(liveSaving)return
 if(!cloud.signed)return account()
 const btn=$('submitLive')
 if(btn){btn.disabled=true;btn.textContent='Submitting…'}
 try{
  const {id}=await changeLive('reports',{message:draft.message.trim(),category:draft.finalCategory,screenshot:draft.screenshot})
  draft={}
  const n=group(id)?.items.length||1
  show('Report submitted',`<div class="success">${box('CircleCheck','mint',30)}<h2>Sent for review</h2><p class="small">Save this ID to check the decision on any device with your account.</p><button class="btn" onclick="copyText(this,'${id}')">${id} ${icon('Copy',16)}</button></div>${n>1?`<div class="notice">${count(n)} linked in your view.</div>`:''}${get(id)?`<button class="btn primary" onclick="detailsOf('${id}')">Track report</button>${reviewAction(id)}`:'<p>Saved. Refresh to view the new report.</p>'}`)
 }catch(e){error(e.message);if(btn){btn.disabled=false;btn.textContent='Submit report'}}
}
function reviewAction(id){
 return sandbox||cloud.reviewer?`<button class="btn" onclick="go('review');inspect('${id}')">${icon('ShieldUser')}Review this case${sandbox?' · Demo':''}</button>`:''
}
let reviewSnapshot
async function saveLiveDecision(id){
 if(liveSaving||!cloud.reviewer)return
 const status=decision,btn=$('apply'),expected=reviewSnapshot
 btn.disabled=true;btn.textContent='Saving…'
 try{
  await changeLive('decision',{id,status,expected,notes:$('notes').value.trim()})
  show('Review complete',`<div class="success">${box('CheckCheck','mint',28)}<h2>${status==='Scam'?'Campus alert published':'Verdict saved'}</h2><p>${count(expected.length)} updated · ${status}</p></div>${status==='Scam'?`<button class="btn primary" onclick="go('alerts')">View alert board</button>`:''}<button class="btn" onclick="go('review')">Back to reviewer queue</button>`)
 }catch(e){if($('effect'))$('effect').textContent=e.message;btn.disabled=false;btn.textContent='Retry'}
}
function chartRows(){
 if(sandbox)return reports
 return cloud.metrics.map(m=>({time:new Date(new Date(m.day*86400000).toISOString().slice(0,10)+"T12:00:00").getTime(),status:m.verdict,category:m.category,weight:m.n}))
}
const total=rows=>rows.reduce((sum,r)=>sum+(r.weight||1),0)
function launchLive(){
 $('main').innerHTML='<div class="panel pad">Connecting to campus…</div>'
 updateLive(true)
 setInterval(()=>{if(!document.hidden)updateLive(cloud.revision===null)},4000)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateLive(cloud.revision===null)})
}

