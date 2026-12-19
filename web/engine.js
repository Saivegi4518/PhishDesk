// Explanations and a separate, small text classifier run entirely on-device.
const PD=(()=>{
const rules=[
[30,'Upfront payment','A fee or deposit is requested before you receive anything. Check the payment instructions independently.',/\b(registration (?:fee|charges?)|processing (?:fee|charge)|refundable|deposit|pay(?:ment)? (?:now|rs|inr|\d)|advance fee|activation fee|verification fee)\b|(?:pay|send|transfer|fee|deposit|of)\s*(?:rs\.?|inr|₹|\$)\s*\d/i],
[40,'Sensitive information','The sender mentions a one-time code, PIN or password. Keep these private.',/\b(?:otp|otps|password|cvv|pin|one[- ]time (?:code|password)|bank credentials|verification code|card number|passcode)\b/i],
[15,'Time pressure','A short deadline may discourage you from checking the sender.',/\b(?:urgently?|immediately|today only|right now|last chance|final (?:notice|warning)|hurry|within \d+|expires? (?:in|today)|limited (?:time|slots)|act now|before midnight|by (?:today|tonight)|blocked|suspended)\b/i],
[20,'Unverified reward','An unexpected offer or guaranteed benefit needs independent verification.',/\b(?:guaranteed|won|winner|congratulations|prize|cashback|free gift|lottery|selected|shortlisted|no interview|claim (?:your|now)|assured|instant approval)\b/i],
[20,'Private payment channel','The message suggests a personal transfer. Check the official campus payment portal.',/\b(?:upi|personal account|gift cards?|scan (?:the |this )?qr|crypto|gpay|paytm|phonepe)\b/i],
[15,'Claim of authority','A sender can claim to speak for a college or bank. Look up its contact details independently.',/\b(?:official (?:notice|team|portal)|placement (?:cell|officer)|registrar|dean|admin office|accounts department|bank manager)\b/i],
[15,'Account access','A sign-in or account update request may lead to a lookalike page.',/\b(?:log ?in|sign ?in|verify your|update your|kyc|re-?activate|unlock your|reset your)\b/i]
]
function normalize(s){
 try{
  const t=s.trim()
  if(!t||t.length>2000||/\s/.test(t))return ''
  const u=new URL(/^https?:\/\//i.test(t)?t:'https://'+t)
  if(!/^(https?:)$/.test(u.protocol)||!u.hostname.includes('.')||!u.hostname.match(/^[a-z\d.-]+$/i))return ''
  u.hash=''
  for(const k of [...u.searchParams.keys()])if(/^(utm_.*|fbclid|gclid|msclkid)$/i.test(k))u.searchParams.delete(k)
  u.searchParams.sort()
  return u.href
 }catch{return ''}
}
function links(text){
 const matches=text.match(/(?:https?:\/\/[^\s<>"']+|(?<![@\w.-])(?:[a-z\d-]+\.)+(?:[a-z]{2,24})(?::\d+)?(?:[/?#][^\s<>"']*)?)/gi)||[]
 return [...new Set(matches.map(x=>normalize(x.replace(/[.,!;:?)\]}]+$/,''))).filter(Boolean))]
}
const samples={
'Internship':['congratulations selected internship offer stipend no interview','hiring work from home recruiter job internship pay registration fee','placement cell company summer training job offer letter','recruitment online internship shortlisted monthly salary security deposit','paid internship application hiring joining kit'],
'Scholarship':['scholarship merit student grant application approved','claim your scholarship funds financial aid documents','scholarship award beneficiary processing fee','government student grant scholarship amount claim verification','education scholarship tuition waiver support bursary'],
'College fees':['exam fees college tuition portal receipt pay dues','college fee payment registrar semester late fee','accounts department hostel fee payment pending','pending tuition fees registration exam payment','pay college semester term fees online'],
'Account security':['otp verify password pin account login','share otp code bank kyc suspended','login email verify account password reset','check bank account update card password cvv','passcode verify your identity security code'],
'Giveaway':['won prize lucky draw winner coupon','congratulations win free gift claim cashback','lucky winner free phone contest won','reward lottery giveaway prize draw','gift voucher click claim prizes'],
'Other':['class tomorrow seminar lecture hall meeting schedule','library department books campus timetable students','workshop event lecture class attendance updated','meeting room lab postponed tomorrow faculty notice','reminder timetable regular class exam dates']
}
const tokens=t=>t.toLowerCase().match(/[a-z]{3,}/g)||[]
const vocab=new Set(),models=Object.entries(samples).map(([name,lines])=>{
 const bag=new Map(),words=tokens(lines.join(' '))
 words.forEach(w=>{vocab.add(w);bag.set(w,(bag.get(w)||0)+1)})
 return {name,bag,size:words.length}
})
function classify(t){
 const words=tokens(t).filter(w=>vocab.has(w))
 if(!words.length)return null
 const results=models.map(m=>({...m,log:words.reduce((v,w)=>v+Math.log(((m.bag.get(w)||0)+1)/(m.size+vocab.size)),0)})).sort((a,b)=>b.log-a.log)
 const best=results[0], terms=[...new Set(words.filter(w=>best.bag.has(w)))].slice(0,4)
 return terms.length?{name:best.name,terms}:null
}
function analyze(t){
 const urls=links(t),warnings=rules.filter(r=>r[3].test(t)&&!(r[0]===40&&/\b(?:never|do not|don't) (?:share|send|reveal) (?:your |an? )?(otp|password|pin|code)\b/i.test(t)))
 const any=fn=>urls.some(s=>fn(new URL(s)))
 if(any(u=>/^(?:www\.)?(bit\.ly|tinyurl\.com|t\.co|is\.gd|rb\.gy|cutt\.ly|shorturl\.at|short\.example)$/.test(u.hostname)))warnings.push([20,'Shortened link','The destination is hidden behind a redirect.'])
 if(any(u=>u.protocol==='http:'))warnings.push([10,'Unencrypted link','This address uses HTTP. Do not submit sensitive information.'])
 if(any(u=>u.username||u.password||/^\d+\.\d+\.\d+\.\d+$|xn--|(?:secure|verify|claim|login|reward|payment|update|pay)[.-]|[.-](?:secure|verify|claim|login|reward|payment|update|pay)[.-]/.test(u.hostname)))warnings.push([20,'Unusual address','The link uses a numeric address, encoded name, embedded user details or a misleading keyword. Check the actual host.'])
 const score=Math.min(100,warnings.reduce((n,r)=>n+r[0],0))
 return {urls,score,warnings:warnings.map(([points,title,why])=>({points,title,why})),level:score>=75?'Critical':score>=50?'High':score>=25?'Medium':'Low',ai:classify(t.replace(/https?:\/\/\S+/gi,''))}
}
function groups(reports){
 const out=[],byUrl=new Map()
 for(const r of [...reports].sort((a,b)=>b.time-a.time)){
   const matches=[...new Set(r.urls.map(u=>byUrl.get(u)).filter(Boolean))]
   let g=matches[0]
   if(!g){g={items:[]};out.push(g)}
   for(const other of matches.slice(1)){
    g.items.push(...other.items);out.splice(out.indexOf(other),1)
    for(const item of other.items)for(const u of item.urls)byUrl.set(u,g)
   }
   g.items.push(r)
   r.urls.forEach(u=>byUrl.set(u,g))
 }
 return out.map(g=>{
   g.items.sort((a,b)=>b.time-a.time)
   g.first=g.items[0];g.confirmed=g.items.find(i=>i.status==='Scam')
   g.status=g.items.some(i=>i.status==='Under review')?'Under review':g.first.status
   return g
 })
}
return {normalize,links,analyze,groups,categories:Object.keys(samples)}
})()
if(typeof module!=='undefined')module.exports=PD
