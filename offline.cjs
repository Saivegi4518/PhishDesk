const fs=require('node:fs')
const read=f=>fs.readFileSync('web/'+f,'utf8')
const uri=(f,m)=>'data:'+m+';base64,'+fs.readFileSync('web/'+f).toString('base64')
const style=read('style.css').replace('Inter.woff2',uri('Inter.woff2','font/woff2')).replace('campus.svg',uri('campus.svg','image/svg+xml'))
let html=read('index.html').replace('<link rel="stylesheet" href="/style.css">',()=>'<style>'+style+'</style>').replace(/<script src="\/([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+read(f)+'\n</script>').replace('<a href="/">Open live site','<a href="https://phishdesk-nsrit-campus.tealtoast512.chatgpt.site/">Open live site')
html+='<!--'+[read('Icons-license.txt'),read('Inter-license.txt')].join('\n').replaceAll('--','—')+'-->'
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
if(scripts.length!==4)throw Error('Scripts missing')
new Function(scripts.map(s=>s[1]).join('\n;\n'))
fs.writeFileSync('Offline.html',html)
