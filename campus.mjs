import fs from "node:fs"
let seed=82
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
function tree(x,y,s,c,a){
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0L-1 -90L4 0" fill="${c}"/><g fill="${c}"><ellipse cy="-65" rx="34" ry="42"/>${many(24,i=>`<circle cx="${Math.sin(i)*29}" cy="${-66+Math.cos(i)*35}" r="${8+rand()*10}"/>`)}</g><path d="M0 -14L-2 -92M0 -52l-21 -24M0 -39l23 -28M0 -66l14 -20" fill="none" stroke="${a}" stroke-width="2.2" stroke-linecap="round"/></g>`
}
function wing(x,y,n){
return `<g transform="translate(${x} ${y})"><path fill="#a0c4ff" d="M0 0h${n*23+10}v124H0z"/><path fill="#5b8dec" d="M-5 0l17 -17h${n*23-14}l17 17z"/><path fill="#e6f2ff" d="M-4 0h${n*23+18}v5H-4z"/>${many(n,i=>`<g transform="translate(${i*23+9} 12)"><path d="M0 76V54a6 6 0 0 1 12 0v22M0 32V6a6 6 0 0 1 12 0v26" fill="#4977d5" stroke="#d5ecff" stroke-width="2"/><path stroke="#a2ccff" d="M6 0v32M0 12h12M6 48v28M0 60h12"/></g>`)}<path stroke="#d9efff" stroke-width="4" d="M0 52h${n*23+10}"/></g>`
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="860" height="290" viewBox="0 0 860 290">
<defs>
<linearGradient id="face" x2=".88" y2="1"><stop stop-color="#76caff"/><stop offset=".35" stop-color="#3380ff"/><stop offset=".8" stop-color="#124cec"/><stop offset="1" stop-color="#102aa6"/></linearGradient>
<linearGradient id="edge" x2=".2" y2="1"><stop stop-color="white"/><stop offset=".48" stop-color="#9bdcff"/><stop offset="1" stop-color="#4987ff"/></linearGradient>
<linearGradient id="deep" x2="0" y2="1"><stop stop-color="#80ceff"/><stop offset=".3" stop-color="#296af3"/><stop offset=".8" stop-color="#0b32c3"/><stop offset="1" stop-color="#5a8cf7"/></linearGradient>
<linearGradient id="shine" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".6"/><stop offset=".8" stop-color="#99edff" stop-opacity=".02"/></linearGradient>
<linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".34" stop-color="white"/></linearGradient>
<mask id="mask"><rect width="860" height="290" fill="url(#fade)"/></mask>
<filter id="shadow" x="-60%" y="-60%" width="230%" height="240%"><feDropShadow dx="1" dy="14" stdDeviation="13" flood-color="#074ad8" flood-opacity=".35"/></filter>
<path id="shield" d="M0 -96C6 -96 31 -77 73 -68Q85 -66 85 -53V-16C85 39 55 77 6 102Q0 105 -6 102C-55 77 -85 39 -85 -16V-53Q-85 -66 -73 -68C-31 -77 -6 -96 0 -96Z"/>
<path id="star" d="M0 -14Q1 -1 12 0Q1 1 0 14Q-1 1 -12 0Q-1 -1 0 -14" fill="white"/>
<path id="cloud" d="M0 0q3 -11 20 -10q12 -31 44 -20q21 -48 69 -34q24 8 32 33q28 -5 38 17q25 -4 40 14z" fill="#fff"/>
</defs>
<g mask="url(#mask)">
<g opacity=".72"><use href="#cloud" transform="translate(54 156) scale(.79)"/><use href="#cloud" transform="translate(434 136) scale(.65)"/><use href="#cloud" transform="translate(705 86) scale(.86)"/></g>
<g fill="#a4cbff" opacity=".56">${many(49,i=>`<rect x="${i*19}" y="${165+rand()*64}" height="148" width="${rand()*27+13}"/>`)}</g>
<g stroke="#5489e3" stroke-width="2" fill="none" stroke-linecap="round"><path d="M509 60q6 -1 10 6q2 -8 10 -10M482 83q4 -1 7 4q4 -7 9 -6M760 101q4 -1 7 4q2 -6 8 -7M201 99q5 0 8 5q3 -7 11 -7"/></g>
${many(23,i=>tree(i*40,281,.5+rand()*.45,'#8cbbfa','#a9ccff'))}
${wing(440,198,8)}${wing(694,198,7)}${wing(528,176,5)}${wing(678,176,4)}
<g transform="translate(652 0)">
<path d="M-30 146V88h60v58" fill="#92bbfc"/><path d="M-32 91L0 51l32 40Z" fill="#4276da"/><path d="M0 59V13" stroke="#396dd2" stroke-width="2"/><path d="M1 14q16 -7 33 1v14q-14 -7 -33 -1Z" fill="#2964e0"/>
<path stroke="#deedff" stroke-width="5" d="M-34 91h68M-26 93v48M26 93v48"/>
<circle cy="111" r="13" fill="#edf8ff" stroke="#4d81e1" stroke-width="3"/><path stroke="#386ad2" stroke-width="2" d="M0 102v10l7 3"/>
<path d="M-71 166h142v107H-71z" fill="#4271d3"/>
<path d="M-90 170L0 125l90 45Z" stroke="#e4f1ff" stroke-width="5" fill="#6199f6"/>
<path d="M-58 164L0 135l58 29Z" fill="#c1dcff"/><circle cy="152" r="7" fill="#6f9deb"/>
${many(5,i=>`<path d="M${-62+i*27} 258v-46a8 8 0 0 1 16 0v46" fill="#294fae"/>`)}
${many(6,i=>`<g transform="translate(${-74+i*27} 176)"><path fill="#daecff" d="M0 0h14v5H0zm2 7h10v69H2zm-2 71h14v6H0z"/><path d="M9 7v69" stroke="#abcfff" stroke-width="3"/></g>`)}
<path stroke="#e4f2ff" stroke-width="5" d="M-87 173H87M-83 263H83M-92 271H92M-99 279H99"/>
</g>
${tree(523,278,1.01,'#4a83e5','#2862cb')}${tree(790,280,1.04,'#518cf0','#3268ce')}${tree(856,284,1.43,'#376cd7','#224fb1')}
${many(15,i=>tree(i*37,304,.36+rand()*.5,'#70a5f7','#5992ed'))}
<path fill="#548bf0" d="M0 290Q400 227 652 287Q790 251 860 269V290Z"/>
${many(49,i=>`<circle cx="${i*18}" cy="${265+rand()*23+(i>30&&i<42?45:0)}" r="${8+rand()*21}" fill="${i%3===0?'#376edf':'#427de8'}"/>`)}
<path fill="#275acd" d="M0 290Q370 253 563 290M715 290Q782 270 860 274V290Z"/>
</g>
<g transform="translate(360 139) rotate(-10)">
<circle r="125" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="5 7"/>
<circle r="111" fill="#ffffff" fill-opacity=".17" stroke="white" stroke-opacity=".66"/>
<ellipse rx="160" ry="58" fill="none" stroke="white" stroke-width="1.7" transform="rotate(-15)"/>
<g filter="url(#shadow)"><use href="#shield" x="10" y="4" fill="url(#deep)" stroke="#467aff" stroke-width="2"/>
<use href="#shield" fill="url(#face)" stroke="url(#edge)" stroke-width="5"/>
<use href="#shield" transform="scale(.88)" fill="url(#face)" stroke="#acdeff" stroke-opacity=".74" stroke-width="1.8"/>
<path d="M0 -83V89Q-75 49 -74 -15L-74 -56Q-35 -64 0 -83" fill="url(#shine)" opacity=".52"/>
<path d="M-33 0L-8 25 39 -23" fill="none" stroke="#123dbb" stroke-width="18" opacity=".6" stroke-linecap="round" stroke-linejoin="round" transform="translate(2 5)"/>
<path d="M-33 0L-8 25 39 -23" fill="none" stroke="white" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></g>
<circle cx="-137" cy="13" r="6" fill="#6a9fff" stroke="white" stroke-width="2"/><circle cx="121" cy="-68" r="5" fill="white"/>
<use href="#star" x="-101" y="-79"/><use href="#star" x="112" y="40"/><use href="#star" transform="translate(-90 65) scale(.65)"/>
</g></svg>`
fs.writeFileSync("web/campus.svg",svg)
