'use strict'
const $=id=>document.getElementById(id),modal=$('dialog')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const icon=(k,s=19)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`
const logo='<svg viewBox="0 0 36 40" fill="none" aria-hidden="true"><path d="M18 1Q27 6 35 7V17Q35 31 18 39Q1 31 1 17V7Q10 6 18 1" fill="#2657ec"/><path d="M18 1Q27 6 35 7V17Q35 31 18 39" fill="#1843d0"/><path d="M10 19l5.5 5.5L26 13.5" stroke="white" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const catInfo={'Internship':['BriefcaseBusiness','sky'],'Scholarship':['GraduationCap','violet'],'College fees':['Landmark','gold'],'Account security':['KeyRound','aqua'],'Giveaway':['Gift','red'],'Other':['MessagesSquare','slate']}
const statuses={'Under review':'gold','Scam':'red','Safe':'mint','Suspicious':'violet'}
const nav=[['home','LayoutDashboard','Overview'],['reports','Files','My reports'],['alerts','Megaphone','Alert board'],['trends','ChartNoAxesCombined','Trends'],['quiz','GraduationCap','Quiz']]
const chip=s=>`<span class="chip dot ${statuses[s]}">${s}</span>`
const box=(i,c,size=20)=>`<span class="iconbox ${c}">${icon(i,size)}</span>`
const catBox=c=>box(...catInfo[c])
const opt=(list,chosen)=>list.map(x=>`<option ${x===chosen?'selected':''}>${esc(x)}</option>`).join('')
const categories=PD.categories,day=864e5,storeKey='phishdesk-v1',pending='Under review'
const demo='Congratulations! You have been selected for a summer internship with a ₹25,000 stipend. Pay a refundable registration fee of ₹499 via UPI within 10 minutes to claim your slot. https://intern-pay.example/apply?utm_source=whatsapp'
const fixtures=[
 ['Summer internship offer',0,'Selected for a summer internship. Pay ₹499 now to confirm your spot. https://intern-pay.example/apply'],
 ['Merit scholarship grant',1,'Congratulations! Claim your scholarship by paying a processing fee today only. https://merit-grant.example/award'],
 ['Semester fee reminder',2,'Semester fee reminder. Please check the student portal for your receipt. https://campus.example/accounts'],
 ['Student email verification',3,'Verify your account immediately. Login with your password at https://verify-mail.example/edu'],
 ['Campus ambassador role',0,'You are shortlisted for our ambassador team! Pay a refundable deposit at https://campus-role.example/join'],
 ['Free laptop giveaway',4,'Claim your free gift within 10 minutes! Pay ₹299 to release your prize. https://laptop-prize.example/win'],
 ['Exam fee payment',2,'Final notice from the registrar. Pay ₹900 via UPI immediately at https://exam-pay.example/fee'],
 ['Library workshop',5,'Library workshop tomorrow at 10 am. See the department notice board.'],
 ['Research internship',0,'Apply for the research internship through your department next week. https://research.example/open'],
 ['Student ID renewal',3,'Your account will be suspended. Send your password and OTP to renew your ID. https://student-id.example/reset'],
 ['Hostel fee update',2,'Check hostel fee dates with the accounts department this week. https://campus.example/hostel'],
 ['Alumni mentoring invite',5,'Meet our alumni this Saturday in the seminar hall.'],
 ['Education grant notice',1,'Your student grant is approved. Send a processing fee now. https://grant-office.example/form'],
 ['Course voucher offer',4,'Claim a course voucher today only at https://courses.example/claim'],
 ['Placement registration',0,'Placement cell registration begins tomorrow in the main auditorium.'],
 ['Campus Wi-Fi update',3,'Update your login for your campus account. https://campus-wifi.example/change']
]
const advice={
 'Internship':'Check the offer with the placement cell before paying or sharing documents.',
 'Scholarship':'Verify scholarship notices through the college financial aid office.',
 'College fees':'Check your balance directly in the official student portal.',
 'Account security':'Keep passwords and one-time codes private. Contact campus IT directly.',
 'Giveaway':'Verify the organiser independently before claiming a reward.',
 'Other':'Check the request with a trusted campus office before responding.'
}
const alertsText=['A fake recruiter requests a registration fee to reserve an internship.','A fake scholarship notice asks for a processing fee to release funds.','','','A recruiter requests a deposit for an unverified campus role.','A fake giveaway asks students to pay a delivery fee for a laptop.','A fake exam portal redirects fee payments to a personal UPI account.','','','A fake ID renewal request asks students for passwords and OTPs.','','','A grant notice asks for payment before disbursal.']
const alertNames={1:'Fake merit scholarship',4:'Campus ambassador scam',5:'Free laptop giveaway',6:'Fake exam fee portal',9:'Student ID phishing',12:'Fraudulent education grant'}
function seed(){
 let now=Date.now()
 const data=[], verdicts=[pending,'Scam','Safe','Suspicious',pending,'Scam','Scam','Safe','Safe','Scam','Safe','Safe','Scam',pending,'Safe','Suspicious']
 const times=[12,43,110,187,250,341,520,930,1450,2000,2510,3010,3500,3650,4030,4310]
 const add=(i,age)=>{
  const [title,c,message]=fixtures[i],status=verdicts[i],time=now-age*60000
  data.push({id:'PD-'+(2846-data.length),title,message,category:categories[c],status,time,urls:PD.links(message),reviewed:status===pending?null:time+5*60000,notes:status==='Scam'?'Confirmed during demo review.':status==='Safe'?'Matched the official campus notice.':status==='Suspicious'?'The sender could not be verified.':'',publicTitle:alertNames[i],summary:alertsText[i],sample:true})
 }
 times.forEach((t,i)=>add(i,t))
 let n=0
 ;[4,5,9,4,6,2,5,3,1,4,2].forEach((count,d)=>{for(let j=0;j<count;j++)add([1,4,2,6,3,9,7,13,10,1,5,14,15,6,4,8,12,9][n++%18],(d+3)*1440+Math.round(1100*j/count))})
 return data
}
let memory=false
function load(){
 try{const data=localStorage.getItem(storeKey);if(data)return JSON.parse(data);const rows=seed();localStorage.setItem(storeKey,JSON.stringify(rows));return rows}
 catch{memory=true;return seed()}
}
let reports=sandbox?load():[],view='home',filter='All statuses',qIndex=0,score=0,answer=null,toastTimer
function save(data){
 if(!sandbox)return false
 if(!memory)try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{return false}
 reports=data;return true
}
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').className='visible';toastTimer=setTimeout(()=>$('toast').className='',3000)}
function when(time){
 let mins=Math.max(0,Math.floor((Date.now()-time)/60000))
 return mins<1?'Just now':mins<60?mins+' min ago':mins<1440?Math.floor(mins/60)+' hr ago':mins<2880?'Yesterday':Math.floor(mins/1440)+' days ago'
}
const date=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
function group(id){return PD.groups(reports).find(g=>g.items.some(i=>i.id===id))}
const alerts=()=>!sandbox?cloud.alerts:PD.groups(reports).filter(g=>g.confirmed).sort((a,b)=>b.confirmed.reviewed-a.confirmed.reviewed)
const get=id=>reports.find(r=>r.id===id)
const count=n=>n+' report'+(n===1?'':'s')
function show(title,content){
 viewingReport=''
 modal.innerHTML=`<div class="modalhead between"><h2 id="modalTitle">${esc(title)}</h2><button aria-label="Close" class="iconbtn" onclick="modal.close()">${icon('X',21)}</button></div><div class="pad stack">${content}</div>`
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
function go(next,status='All statuses'){
 if(modal.open)modal.close()
 view=next;filter=status
 if(location.hash!=='#'+view)history.pushState(null,'','#'+view)
 render();window.scrollTo(0,0)
}
function route(){let h=location.hash.slice(1);if(modal.open)modal.close();view=[...nav.map(n=>n[0]),'review','display'].includes(h)?h:'home';filter='All statuses';render()}
window.onpopstate=route
window.addEventListener('storage',e=>{if(sandbox&&e.key===storeKey&&e.newValue){reports=JSON.parse(e.newValue);render();if(modal.open)modal.close();toast('Reports updated in another tab.')}})
function render(){
 const live=view==='display'
 document.body.classList.toggle('display',live)
 if(live){paintWall(wallData());return}
 if(window.phishDeskTeam)sendWall()

 $('header').innerHTML=`<div class="wrap top between"><button class="brand" onclick="go('home')">${logo}PhishDesk</button><nav class="navlinks">${nav.map(([k,i,l])=>`<a href="#${k}" onclick="event.preventDefault();go('${k}')" class="navitem ${view===k?'active':''}" ${view===k?'aria-current="page"':''}>${icon(i,18)}${!sandbox&&cloud.reviewer&&k==='reports'?'Reports':l}</a>`).join('')}</nav><div class="flex actions"><button class="btn compact review ${view==='review'?'active':''}" onclick="go('review')">${icon('ShieldUser',17)}Reviewer</button><button class="profile" aria-label="Demo profile and settings" onclick="about()"><span class="avatar">S</span>${icon('ChevronDown',16)}</button></div></div>`
 liveHeader()
 if(!sandbox&&view==='reports'&&!cloud.signed){$('main').innerHTML=authPanel();return}
 if(!sandbox&&view==='review'&&!cloud.reviewer){$('main').innerHTML=cloud.signed?empty('Reviewer access required','Only the campus reviewer can see this queue.'):authPanel();return}
 $('main').innerHTML=(memory?'<p class="notice">Storage is unavailable. Reports will clear on refresh.</p>':'')+({home,reports:listPage,alerts:board,trends,quiz,review:reviewPage}[view]())
}
function series(rows,n){
 const now=sandbox?new Date():new Date(new Date(Date.now()+19800000).toISOString().slice(0,10)+"T12:00:00")
 const days=Array.from({length:n},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i-n+1))
 return days.map((d,i)=>({label:d.toLocaleDateString('en',{weekday:'short'}),n:total(rows.filter(r=>r.time>=d&&(!days[i+1]||r.time<days[i+1])))}))
}
function spark(rows,key){
 const arr=series(rows,14).map(x=>x.n),m=Math.max(...arr,1)
 const pts=arr.map((v,i)=>[i*10,39-v/m*33])
 let d='M'+pts[0].join(' ')
 for(let j=1;j<pts.length;j++){
  const [x,y]=pts[j],p=pts[j-1]
  d+=' C'+(x-5)+' '+p[1]+' '+(x-5)+' '+y+' '+x+' '+y
 }
 return `<svg class="spark" viewBox="0 0 130 48" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${key}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".24"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d}V48H0Z" fill="url(#g${key})"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>`
}
function stats(){
 return `<section class="stats" aria-label="Report totals">${[['Total reports','Files','sky','All statuses'],['Under review','Clock3','gold',pending],['Confirmed scams','ShieldAlert','red','Scam'],['Marked safe','ShieldCheck','mint','Safe']].map(([name,i,c,f])=>{
 const rows=chartRows().filter(r=>f==='All statuses'||r.status===f)
 return `<button class="stat ${c}" title="${name} · Daily activity over 14 days" onclick="${sandbox||cloud.reviewer?`go('reports','${f}')`:`go('trends')`}"><div class="statlabel">${box(i,c,19)}${name}</div><div class="number">${total(rows)}</div>${spark(rows,c)}</button>`
 }).join('')}</section>`
}
const wallBtn='<a class="btn" href="#display" target="_blank" rel="noopener">'+icon('Monitor',17)+'Live board</a>'
const reportBtn=`<button class="btn primary" onclick="start()">${icon('Plus',20)}New report</button>`
const trackBtn=`<button class="btn" onclick="track()">${icon('ScanSearch',19)}Track report</button>`
const empty=(txt,sub='')=>`<div class="empty">${icon('Inbox',32)}<h3>${txt}</h3>${sub}</div>`
function table(rows){
 return rows.length?`<div class="table"><div class="tr th"><span>Report</span><span>Status</span><span>Submitted</span></div>${rows.map(r=>`<button class="tr" onclick="detailsOf('${r.id}')"><div class="reportTitle">${catBox(r.category)}<div class="grow"><strong>${esc(r.title)}</strong><span class="meta">${r.id}<span class="mobile"> · ${when(r.time)}</span></span></div></div>${chip(r.status)}<span class="muted">${when(r.time)}</span><span class="subtle">${icon('ChevronRight',17)}</span></button>`).join('')}</div>`:empty('No matching reports','Try another search or submit a new report.')
}
function publicData(g){
 if(!sandbox)return {...g,time:when(g.at)}
 const r=g.confirmed
 return {id:r.id,c:r.category,title:r.publicTitle||r.category+' scam alert',desc:r.summary||advice[r.category],time:when(r.reviewed),n:g.items.length}
}
function alertRow(g){
 const a=publicData(g)
 return `<button class="alert" onclick="openAlert('${a.id}')">${box('TriangleAlert','red',19)}<div class="grow"><strong>${esc(a.title)}</strong><div class="desc">${esc(a.desc)}</div><div class="meta">${a.time}<span class="bullet">•</span>${count(a.n)}</div></div></button>`
}
function head(title,key,ico=''){return `<div class="panelhead between"><h2 class="flex">${ico}${title}</h2><button class="link" onclick="go('${key}')">View all</button></div>`}
function home(){if(!sandbox)return liveHome();return `<section class="hero"><div class="eyebrow flex">${icon('University',18)}NSRIT Campus</div><h1>Campus safety hub</h1><p>Report suspicious messages and protect your campus.</p><div class="flex">${reportBtn}${trackBtn}</div></section>
${stats()}<div class="columns"><section class="panel">${head('Recent reports','reports')}${table(reports.slice(0,6))}</section><aside><section class="panel">${head('Campus alerts','alerts','<span class="red">'+icon('Radio',21)+'</span>')}${alerts().slice(0,3).map(alertRow).join('')||empty('No confirmed scams')}</section><button class="panel quizpromo" onclick="go('quiz')">${box('Trophy','violet',22)}<div class="grow"><h3>Can you spot a scam?</h3><p class="small">Take the 5-question safety quiz</p></div>${icon('ChevronRight')}</button></aside></div>`}
function pagehead(title,sub,action=''){return `<div class="pagehead between"><div><h1>${title}</h1><p>${sub}</p></div><div class="flex">${action}</div></div>`}
function search(placeholder,func){return `<label class="searchbox">${icon('Search',18)}<input type="search" class="input" id="search" placeholder="${placeholder}" aria-label="${placeholder}" oninput="${func}()"></label>`}
function matches(r,q){return [r.id,r.title,r.category,r.message].join(' ').toLowerCase().includes(q.trim().toLowerCase())}
function filtered(q='',f=filter){return reports.filter(r=>(f==='All statuses'||r.status===f)&&matches(r,q))}
function listPage(){return pagehead(!sandbox&&cloud.reviewer?'Campus reports':'My reports',sandbox?'Check the status of each submission on this device.':cloud.reviewer?'All campus submissions visible to the reviewer.':'Track reports you submitted with this account.',trackBtn+reportBtn)+`<section class="panel"><div class="toolbar">${search('Search by ID, message or category','listFilter')}<select id="f" class="input" aria-label="Status filter" onchange="listFilter()">${opt(['All statuses',...Object.keys(statuses)],filter)}</select></div><div id="results">${table(filtered())}</div></section>`}
function listFilter(){filter=$('f').value;$('results').innerHTML=table(filtered($('search').value,filter))}


let draft={},busy=false
function start(){draft={message:'',category:'Auto-detect',screenshot:''};form()}
function form(){
 show('New report',`<div><div class="between"><label class="formlabel" for="message">Message or link</label><button class="link" onclick="sample()">${icon('Sparkles',15)}Try example</button></div><textarea class="input" rows="5" maxlength="5000" id="message" placeholder="Paste a suspicious message or URL here…" oninput="draft.message=this.value">${esc(draft.message)}</textarea><p class="meta" style="margin-top:6px">Remove personal details first. We never open submitted links.</p></div>
 <div><label class="formlabel" for="category">Category</label><select id="category" class="input" onchange="draft.category=this.value">${opt(['Auto-detect',...categories],draft.category)}</select></div>
 <div><div class="formlabel">Screenshot <span class="muted" style="font-weight:420">(optional)</span></div>${draft.screenshot?`<img class="snap" src="${draft.screenshot}" alt="Screenshot preview"><button class="link" onclick="draft.screenshot='';form()">Remove screenshot</button>`:`<label class="drop flex">${icon('ImagePlus',20)}Attach a screenshot<input aria-label="Attach a screenshot" type="file" accept="image/png,image/jpeg,image/webp" onchange="attach(this.files[0])"></label><p class="meta" style="margin-top:6px">PNG, JPG or WebP up to 5 MB. For reviewer evidence only.</p>`}</div>
 <p class="small bad" role="alert" id="err" hidden></p><button class="btn primary wide" id="analyze" onclick="analyze()">${icon('ScanSearch')}Analyze message</button>
 <div class="flex meta">${icon('LockKeyhole',15)}${sandbox?'Demo data stays in this browser. Use fictional details.':cloud.signed?'Submitted evidence goes to the reviewer. Use fictional data.':'Sign in before adding evidence. Guest drafts clear during sign-in. Use fictional data.'}</div>`)
}
function sample(){draft.message=demo;draft.category='Auto-detect';$('category').value=draft.category;$('message').value=demo;$('message').focus()}
function error(t){if($('err')){$('err').hidden=false;$('err').textContent=t}}
async function attach(file){
 if(!file)return
 const old=draft
 if(file.size>5242880||!['image/png','image/jpeg','image/webp'].includes(file.type))return error('Choose a PNG, JPG or WebP file under 5 MB.')
 const btn=$('analyze');btn.disabled=true
 try{
 const img=await createImageBitmap(file)
 const scale=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale))
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);img.close()
 if(modal.open&&old===draft&&btn===$('analyze')){draft.screenshot=c.toDataURL('image/jpeg',.78);form()}
 }catch{error('This image could not be read. Try another screenshot.')}finally{btn.disabled=false}
}
function analysisPanel(a){
 const color=a.score>=50?'red':a.score>=25?'gold':'mint'
 return `<div class="flex risk ${color}"><div class="gauge" style="--n:${a.score}%"><strong>${a.score}<small>/100</small></strong></div><div><h2>${a.level} risk</h2><p class="small">${a.warnings.length} warning sign${a.warnings.length===1?'':'s'} · Rule-based score</p><p class="meta">A score is a screening aid, not a verdict.</p></div></div>`
}
function warnings(a){
 return a.warnings.map(w=>`<div class="warning rowtext gold">${box('TriangleAlert','gold',17)}<div class="grow"><b>${w.title}</b><p>${w.why}</p></div><span class="points">+${w.points}</span></div>`).join('')||'<p class="small">No known warning signs matched. This does not guarantee safety. Verify the sender independently.</p>'
}
function model(a){
 return `<div class="ai"><b class="flex">${icon('BrainCircuit',18)}On-device AI · ${a.ai?a.ai.name:'No clear category'}</b><p>${a.ai?'Words behind this suggestion: '+esc(a.ai.terms.join(', '))+'. '+advice[a.ai.name]:'The local classifier needs more message text to suggest a topic.'}</p><details style="padding:0;border:none;margin-top:8px"><summary class="meta">How this works</summary>A small Naive Bayes model learns six topics from fictional English examples. Its prediction may be wrong. Only the rules set the score, capped at 100.</details></div>`
}
function analyze(){
 const t=draft.message.trim()
 if(!t)return error('Paste a message or link to continue.')
 const a=PD.analyze(t),cat=draft.category==='Auto-detect'?(a.ai?.name||'Other'):draft.category
 const g=PD.groups([{...draft,urls:a.urls,id:'draft',time:Date.now()+1},...reports]).find(g=>g.items.some(i=>i.id==='draft'))
 const n=g.items.length-1
 draft.finalCategory=cat
 show('Message analysis',`${analysisPanel(a)}${n?`<div class="notice"><b class="flex">${icon('UsersRound',18)}${count(n)} already linked</b><p>${g.confirmed?'A reviewer has already confirmed a scam in this group. ':''}Your report will join this case with its own tracking ID.</p></div>`:''}
 <div class="between"><button class="btn" onclick="form()">Edit</button>${sandbox||cloud.signed?`<button id="submitLive" class="btn primary" onclick="submitReport()">${icon('Send',17)}Submit report</button>`:`<button class="btn primary" onclick="account()">Sign in to submit</button>`}</div><p class="bad small" id="err" hidden role="alert"></p><hr>
 ${warnings(a)}${model(a)}
 <div><label for="finalcat" class="formlabel">Submit under</label><select class="input" id="finalcat" onchange="draft.finalCategory=this.value">${opt(categories,cat)}</select></div>
 ${a.urls.length?`<div class="small"><b>Detected links</b><div class="quote break">${a.urls.map(esc).join('<br>')}</div></div>`:''}`)
}
function submitReport(){
 if(!sandbox)return sendLive()
 if(busy||!draft.message)return
 busy=true
 const message=draft.message.trim(),category=draft.finalCategory,urls=PD.links(message)
 let id;do{id='PD-'+crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(7,'0')}while(get(id))
 const title=message===demo?'Summer internship offer':(urls.length&&message.split(/\s+/).length===1?'Link · '+new URL(urls[0]).hostname:message.slice(0,65)+(message.length>65?'…':''))
 const r={id,title,category,message,urls,status:pending,time:Date.now(),screenshot:draft.screenshot,notes:''}
 busy=false
 if(!save([r,...reports]))return error('Browser storage is full. Edit the report and remove the screenshot or free up browser space.')
 draft={};render()
 const n=group(id).items.length
 show('Report submitted',`<div class="success">${box('CircleCheck','mint',30)}<h2>Sent for review</h2><p class="small">Save this ID to check the reviewer’s decision.</p><button class="btn" onclick="copyText(this,'${id}')">${id} ${icon('Copy',16)}</button></div>${n>1?`<div class="notice flex">${icon('UsersRound')}${count(n)} grouped in one case. Each has its own ID.</div>`:''}<button class="btn primary" onclick="detailsOf('${id}')">Track report</button><button class="btn" onclick="go('review');inspect('${id}')">${icon('ShieldUser')}Review this case · Demo</button>`)
}
async function copyText(btn,t){
 try{await navigator.clipboard.writeText(t);btn.innerHTML=icon('Check',16)+' Copied';setTimeout(()=>{btn.innerHTML=esc(t)+icon('Copy',16)},1500)}
 catch{window.prompt('Copy this report ID',t)}
}
function track(){
 show('Track report',`<form class="stack" onsubmit="event.preventDefault();lookup()"><div><label for="code" class="formlabel">Report ID</label><input class="input" maxlength="32" id="code" placeholder="e.g. PD-2846" required></div><p id="err" class="small bad" hidden role="alert"></p><button class="btn primary">${icon('Search',18)}Check status</button></form><hr><h3>Recent reports</h3>${table(reports.slice(0,3))}`);$('code').focus()
}
function lookup(){let id=$('code').value.trim().toUpperCase();if(!id.startsWith('PD-'))id='PD-'+id;if(get(id))detailsOf(id);else error(sandbox?'No report found. Check the ID and browser.':'No matching report for this account.')}
function evidence(r){return `<div class="quote scroll">${esc(r.message)}</div>${r.screenshot?`<img class="snap" src="${r.screenshot}" alt="Submitted evidence">`:''}`}
function detailsOf(id){
 const r=get(id),g=group(id),a=PD.analyze(r.message)
 show('Report '+id,`<div class="between"><div class="reportTitle">${catBox(r.category)}<div><h3>${r.category}</h3><p class="meta">${date(r.time)}</p></div></div>${chip(r.status)}</div>
 <div class="steps"><div class="done">${icon('CircleCheck',22)}Submitted</div><div class="done">${icon('CircleCheck',22)}Analyzed</div><div class="${r.reviewed?'done':''}">${icon(r.reviewed?'CircleCheck':'Clock3',22)}${r.reviewed?'Reviewed':'Under review'}</div></div>
 ${r.reviewed?`<div class="notice"><b>Reviewer verdict · ${r.status}</b><p>${esc(r.notes||'Review complete.')}</p><p class="meta">${date(r.reviewed)}</p></div>`:''}
 ${g.items.length>1?`<p class="small flex">${icon('UsersRound')}${count(g.items.length)} in this case</p>`:''}
 ${g.confirmed?`<button class="btn" onclick="openAlert('${sandbox?id:g.confirmed.alert}')">View campus alert</button>`:''}
 ${evidence(r)}${analysisPanel(a)}
 <details><summary>Warning signs and AI suggestion</summary><div class="stack">${warnings(a)}${model(a)}</div></details>
 ${reviewAction(id)}`)
 viewingReport=id
}
function board(){return pagehead('Alert board','Only reviewer-confirmed scams appear here. Reports with shared links appear once.',wallBtn+reportBtn)+`<div class="toolbar panel" style="margin-bottom:18px">${search('Search campus alerts','boardFilter')}<select class="input" id="bf" aria-label="Category filter" onchange="boardFilter()">${opt(['All categories',...categories])}</select></div><div id="cards" class="tiles">${cards()}</div>`}
function cards(query='',cat='All categories'){
 return alerts().map(publicData).filter(a=>(cat==='All categories'||a.c===cat)&&[a.title,a.desc,a.c].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(a=>`<button class="alertcard panel" onclick="openAlert('${a.id}')"><div class="between">${catBox(a.c)}<span class="chip red">${icon('ShieldAlert',15)}Confirmed scam</span></div><h2>${esc(a.title)}</h2><p>${esc(a.desc)}</p><div class="between meta"><span>${count(a.n)}</span>${a.time}</div></button>`).join('')||empty('No matching campus alerts')
}
function boardFilter(){$('cards').innerHTML=cards($('search').value,$('bf').value)}
function openAlert(id){
 const g=sandbox?group(id):cloud.alerts.find(i=>i.id===id);if(!g)return toast('This alert has changed.');const a=publicData(g)
 const signs=sandbox?[...new Set(g.items.filter(r=>r.status==='Scam').flatMap(r=>PD.analyze(r.message).warnings.map(w=>w.title)))]:a.signs
 show('Campus alert',`<div class="between"><span class="chip red">${icon('ShieldAlert',16)}Confirmed scam</span><span class="meta">${a.time}</span></div><h2>${esc(a.title)}</h2><p>${esc(a.desc)}</p><div class="flex small">${catBox(a.c)}${a.c} · ${count(a.n)} grouped</div>${signs.length?`<h3>What to watch for</h3><div class="flex flexwrap">${signs.map(t=>`<span class="chip gold">${t}</span>`).join('')}</div>`:''}<div class="notice"><b>What to do</b><p>${advice[a.c]}</p></div><button class="btn primary" onclick="start()">${icon('Plus')}Report a similar message</button>`)
}


function reviewPage(){
 return pagehead('Reviewer queue',sandbox?'Demo reviewer · One case groups reports connected by a shared link.':'Shared queue · Review all matching reports before recording a verdict.',wallBtn)+`<div class="panel"><div class="toolbar">${search('Search by report ID, text or link','caseFilter')}<select id="rf" class="input" aria-label="Verdict filter" onchange="caseFilter()">${opt(['All cases',...Object.keys(statuses)])}</select></div><div id="queue">${cases()}</div></div>`
}
function cases(q='',s='All cases'){
 const groups=PD.groups(reports).filter(g=>(s==='All cases'||s===g.status)&&g.items.some(i=>matches(i,q))).sort((a,b)=>(b.status===pending)-(a.status===pending)||b.first.time-a.first.time)
 return groups.map(g=>{
 const r=g.first,n=g.items.length
 return `<button class="case" onclick="inspect('${r.id}')">${catBox(r.category)}<div class="grow"><div class="ellipsis"><strong>${esc(r.title)}</strong></div><p class="ellipsis">${esc(r.urls[0]||'Text only')}</p><div class="meta">${r.id} · ${when(r.time)} · ${r.category}</div></div><div class="right">${chip(g.status)}<div class="small ${n>1?'blue':'muted'}">${count(n)}</div></div><span class="subtle">${icon('ChevronRight')}</span></button>`
 }).join('')||empty('No cases found')
}
function caseFilter(){$('queue').innerHTML=cases($('search').value,$('rf').value)}
let decision=''
function inspect(id){
 if(!sandbox&&!cloud.reviewer)return account()
 const g=group(id),r=g.first,a=PD.analyze(r.message)
 decision=''
 reviewSnapshot=g.items.map(i=>[i.id,i.revision])
 const links=[...new Set(g.items.flatMap(i=>i.urls))]
 show('Review case',`<div class="between"><div class="reportTitle">${catBox(r.category)}<div><h3>${r.category}</h3><p class="meta">${r.id} · ${when(r.time)}</p></div></div>${chip(g.status)}</div>
 <div class="notice"><b class="flex">${icon('UsersRound',18)}${count(g.items.length)} in this case</b>${links.length?`<p class="break">${links.map(esc).join('<br>')}</p>`:''}${links.length>1?'<p>Multiple linked addresses. Check every report before applying a shared verdict.</p>':''}</div>
 ${evidence(r)}<details><summary>Analysis · ${a.score}/100 · ${a.level} risk</summary><div class="stack">${warnings(a)}${model(a)}</div></details>
 ${g.items.length>1?`<details><summary>Other reports (${g.items.length-1})</summary><div class="stack">${g.items.slice(1).map(i=>`<div><div class="between"><b>${i.id}</b>${chip(i.status)}</div><p class="meta">${date(i.time)} · ${i.category}</p>${evidence(i)}</div>`).join('')}</div></details>`:''}
 <div><span class="formlabel">Verdict for ${count(g.items.length)}</span><div class="flex">${[['Safe','ShieldCheck'],['Suspicious','CircleAlert'],['Scam','ShieldAlert']].map(([s,i])=>`<button aria-pressed="false" class="verdict ${statuses[s]}" id="v${s}" onclick="choose('${s}')">${icon(i,17)}${s}</button>`).join('')}</div></div>
 <div><label for="notes" class="formlabel">Reviewer notes · visible in report tracking</label><textarea style="min-height:70px" rows="2" id="notes" class="input" maxlength="500" placeholder="Explain your decision (optional)">${esc(r.notes)}</textarea></div>
 <div class="notice review-note" id="effect">Choose a verdict. Only confirmed scams appear on the alert board.</div>
 <button class="btn primary" id="apply" disabled onclick="applyVerdict('${r.id}')">Save verdict</button>`)
}
function choose(v){
 decision=v
 for(const s of ['Safe','Suspicious','Scam']){
 $('v'+s).classList.toggle('selected',s===v);$('v'+s).setAttribute('aria-pressed',s===v)
 }
 $('effect').textContent=v==='Scam'?'Publishes a category warning without the messages, screenshots, links or reviewer notes.':'Updates every report in this case and removes any existing alert for it.'
 $('apply').textContent=v==='Scam'?'Confirm scam & publish alert':'Save verdict'
 $('apply').disabled=false
}
function applyVerdict(id){
 if(!sandbox)return saveLiveDecision(id)
 const g=group(id),r=g.first,ids=new Set(g.items.map(i=>i.id)),status=decision,time=Date.now()
 if(!['Safe','Suspicious','Scam'].includes(status))return
 const safeTitles={'Internship':'Fake internship offer','Scholarship':'Fake scholarship offer','College fees':'Fraudulent fee request','Giveaway':'Fake giveaway','Account security':'Account phishing attempt','Other':'Suspicious campus message'}
 const text=PD.analyze(r.message).warnings.map(w=>w.title.toLowerCase()).slice(0,2)
 const summary=text.length?'Watch for '+text.join(' and ')+'. '+advice[r.category]:advice[r.category]
 const fields={status,reviewed:time,notes:$('notes').value.trim(),summary,publicTitle:safeTitles[r.category]}
 if(!save(reports.map(i=>ids.has(i.id)?{...i,...fields}:i)))return $('effect').textContent='Storage is full. Clear browser space before saving.'
 render()
 show('Review complete',`<div class="success">${box('CheckCheck','mint',28)}<h2>${status==='Scam'?'Campus alert published':'Verdict saved'}</h2><p>${count(ids.size)} updated · ${status}</p></div>${status==='Scam'?'<button class="btn primary" onclick="go(\'alerts\')">View alert board</button>':''}<button class="btn" onclick="detailsOf('${id}')">Track ${id}</button><button class="link" onclick="modal.close()">Back to reviewer queue</button>`)
}
function trends(){
 const metrics=chartRows(),days=series(metrics,7),max=Math.max(1,...days.map(d=>d.n)),groups=PD.groups(reports),dupes=groups.filter(g=>g.items.length>1).sort((a,b)=>b.items.length-a.items.length)
 return pagehead('Campus trends',sandbox?'Report volume, repeated links and reviewer decisions on this device.':'Campus-wide activity and category counts. The list below shows only reports you can access.')+stats()+`<div class="columns"><section class="panel pad trend"><div class="between"><h2>Reports over time</h2><span class="meta">Last 7 days</span></div><div class="bars">${days.map(d=>`<div class="bar"><b>${d.n}</b><div style="height:${85*d.n/max}%"></div><small>${d.label}</small></div>`).join('')}</div></section><section class="panel pad stack categories"><h2>Categories · all time</h2>${categories.map(c=>{const n=total(metrics.filter(r=>r.category===c));return `<div class="${catInfo[c][1]}"><div class="between small"><span>${c}</span><b>${n}</b></div><div class="progress"><div style="width:${n/(total(metrics)||1)*100}%"></div></div></div>`}).join('')}</section></div>
 <section class="panel" style="margin-top:20px"><div class="panelhead between"><h2>Repeated links</h2><span class="meta">${reports.length} reports · ${groups.length} cases</span></div>${dupes.slice(0,5).map(g=>`<button class="case" onclick="detailsOf('${g.first.id}')">${box('Link','sky')}<div class="grow ellipsis">${esc(new URL(g.first.urls[0]).hostname)}<div class="meta">${count(g.items.length)}</div></div>${chip(g.status)}${icon('ChevronRight',16)}</button>`).join('')||empty('No repeated links yet')}</section>`
}
const questions=[
 ['A recruiter asks for ₹499 to reserve your internship. What do you do?',['Pay before the deadline','Check with the college placement cell','Ask a friend to pay first'],1,'Verify the recruiter through a contact you already trust. A selection message alone proves nothing.'],
 ['A scholarship message asks for your bank OTP. What should you do?',['Keep it private and report the request','Send it once','Send only the last four digits'],0,'One-time codes can authorize account access or a transaction. Keep the entire code private.'],
 ['A forwarded message claims the exam fee deadline changed. Where should you check?',['The group chat','The payment link in the message','The official portal opened independently'],2,'Use a known campus address or contact the accounts office directly.'],
 ['A link has a padlock in your browser. Does that prove the sender is genuine?',['Yes, always','No, even a fake site can use encryption','Only if it has a college logo'],1,'An encrypted connection does not establish who sent the message. Logos are also easy to copy.'],
 ['A classmate shares a suspicious giveaway. How can you warn others safely?',['Forward the link to every group','Post their unedited screenshot','Report it privately and share the verified alert'],2,'A reviewed alert can warn others without exposing a classmate or spreading the link.']
]
function quiz(){
 const title=pagehead('Scam awareness quiz','Practice with five situations students encounter on campus.')
 if(qIndex===questions.length)return title+`<div class="panel quiz stack success">${box('Trophy','violet',30)}<h1>${score} / ${questions.length}</h1><h2>${score===5?'Perfect score!':'Practice complete'}</h2><p>Pause before paying, verify independently and report suspicious messages.</p><button class="btn primary" onclick="restart()">${icon('RotateCcw')}Try again</button></div>`
 const [question,choices,correct,why]=questions[qIndex],done=answer!==null
 return title+`<div class="panel quiz stack"><div class="between"><strong class="blue">Question ${qIndex+1} of 5</strong><span class="chip violet">${icon('Trophy',16)}${score} correct</span></div><div class="progress"><div style="width:${(qIndex+Number(done))*20}%"></div></div><h2>${question}</h2><div class="stack">${choices.map((c,i)=>`<button class="option ${done?(i===correct?'marked mint':i===answer?'marked red':''):''}" ${done?'disabled':''} onclick="pick(${i})"><span class="iconbox">${'ABC'[i]}</span>${c}</button>`).join('')}</div>${done?`<div class="notice" role="status"><b>${answer===correct?'Correct!':'Take another look'}</b><p>${why}</p></div><button class="btn primary" onclick="qIndex++;answer=null;render()">${qIndex===4?'See results':'Next question'}</button>`:''}</div>`
}
function restart(){qIndex=0;answer=null;score=0;render()}
function pick(i){if(answer!==null)return;answer=i;if(i===questions[qIndex][2])score++;render()}
function about(){
 if(!sandbox)return account()
 show('Demo settings',`<div class="reportTitle"><span class="avatar">S</span><div><h3>NSRIT · Practice account</h3><p class="meta">Student and reviewer demo</p></div></div><p class="small">This is a single-browser prototype with fictional starting reports. The student and reviewer views share local data. Anyone using this browser profile can see it. Only use fictional evidence.</p><div class="notice">For a quick demo, choose <b>New report</b>, then <b>Try example</b>. Submit, review the linked case and confirm a scam. Check the alert board and your report ID.</div><button class="btn primary" onclick="start();sample()">${icon('CirclePlay')}Load demo message</button><button class="btn" onclick="resetPrompt()">${icon('RotateCcw')}Reset or clear demo data</button>`)
}
function resetPrompt(){show('Reset this demo?',`<p>This removes the reports, screenshots and decisions in this browser. This cannot be undone.</p><button class="btn" onclick="resetData(true)">Restore fictional reports</button><button class="btn bad" onclick="resetData(false)">Delete all reports and start empty</button><button class="link" onclick="modal.close()">Cancel</button>`)}
function resetData(useSeed){if(!sandbox)return;if(save(useSeed?seed():[])){go('home');restart();toast('Demo data updated')}else error('Unable to reset browser storage.')}

// The companion display receives only a public summary. No URL, ID, notes or evidence.
function wallData(){
 if(!sandbox)return cloud.alerts
 return alerts().map(g=>{
  const {title,desc,n}=publicData(g)
  return {title,desc,n,at:g.confirmed.reviewed}
 })
}
let lastFeed='',lastPaint=''
async function sendWall(){
 const body=JSON.stringify(wallData())
 if(body===lastFeed)return
 try{
  const res=await fetch('/publish',{method:'POST',headers:{'Content-Type':'application/json','X-PhishDesk':'display'},body})
  if(!res.ok)throw new Error()
  lastFeed=body
 }catch{toast('The shared board is offline. Your local report is saved.')}
}
function paintWall(rows,offline=false){
 $('header').innerHTML=`<div class="wrap top between"><span class="brand">${logo}PhishDesk</span><span class="small">NSRIT Campus${sandbox?" · Demo":""}</span><span class="chip ${offline?'gold':'mint'} dot">${offline?'Reconnecting':'Live board'}</span></div>`
 const key=JSON.stringify(rows)+Math.floor(Date.now()/60000)
 if(lastPaint===key&&$('wall'))return
 lastPaint=key
 $('main').innerHTML=`<div id="wall"><h1>Campus scam alerts</h1><p style="margin-top:10px">Confirmed by a reviewer · ${sandbox?"Fictional demonstration data":"Shared campus board"}</p>
 <div class="wallgrid" aria-live="polite">${rows.map(row=>`<section class="wallcard"><div class="between"><span class="chip red">${icon('ShieldAlert',16)}Confirmed scam</span><span class="meta">${when(row.at)}</span></div><h2>${esc(row.title)}</h2><p>${esc(row.desc)}</p><div class="flex small">${icon('UsersRound',17)}${count(row.n)}</div></section>`).join('')||'<p>No confirmed scams yet.</p>'}</div></div>`
}
async function refreshWall(){
 if(window.phishDeskDisplay){
  try{
   const res=await fetch('/feed',{cache:'no-store'})
   if(!res.ok)throw new Error()
   const rows=await res.json();paintWall(rows);return
  }catch{paintWall([],true);return}
 }
 if(view==='display'){
  if(!memory)reports=load()
  paintWall(wallData())
 }
}
if(!sandbox){launchLive()}else if(window.phishDeskDisplay){
 document.body.classList.add('display')
 refreshWall();setInterval(refreshWall,2000)
}else{
 route();setInterval(refreshWall,3000)
 if(window.phishDeskTeam)setInterval(()=>{if(view!=='display'){lastFeed='';sendWall()}},30000)
}

