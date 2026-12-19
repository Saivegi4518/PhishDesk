import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
const assets={}
for(const file of fs.readdirSync('web')){
 const bin=file.endsWith('woff2')
 assets['/'+file]=[bin?fs.readFileSync('web/'+file,'base64'):read('web/'+file),bin]
}
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+read('web/engine.js').replace(/if\(typeof module.*$/m,'')+'\n'+read('worker/api.js'))

fs.rmSync('public',{recursive:true,force:true})
fs.cpSync('web','public',{recursive:true})
for(const file of ['Offline.html','Present.html','Example.png','START-HERE.txt']){
 fs.copyFileSync(file,'public/'+file)
}
