import {readFile,writeFile,readdir} from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

// Produce a double-clickable copy from the same tested production build.
const root=fileURLToPath(new URL('../dist/',import.meta.url))
const types={'.svg':'image/svg+xml','.webp':'image/webp','.avif':'image/avif','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.ogg':'audio/ogg','.m4a':'audio/mp4','.wav':'audio/wav'}
const packed={}
async function collect(directory) {
  for(const item of await readdir(directory,{withFileTypes:true})) {
    const full=path.join(directory,item.name)
    if(item.isDirectory()) {await collect(full);continue}
    const type=types[path.extname(full).toLowerCase()]
    if(type) packed[path.relative(root,full).split(path.sep).join('/')] = 'data:'+type+';base64,'+(await readFile(full)).toString('base64')
  }
}
await collect(root)
let html=await readFile(path.join(root,'index.html'),'utf8')
const script=html.match(/<script\b[^>]*src="([^"]+)"[^>]*><\/script>/)[1]
const stylesheet=html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)[1]
const js=await readFile(path.join(root,script),'utf8')
const css=(await readFile(path.join(root,stylesheet),'utf8')).replace(/url\((['"]?)([^)'"]+)\1\)/g,(all,_quote,ref)=>{
  const relative=path.posix.normalize(path.posix.join(path.posix.dirname(stylesheet),ref)).replace(/^\//,'')
  return packed[relative]?'url("'+packed[relative]+'")':all
})
html=html.replace(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/,'')
  .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/,()=>'<style>'+css+'</style>')
  .replace(/(<link rel="icon" href=")\.\/([^"]+)(")/,(_,a,file,b)=>a+packed[file]+b)
  .replace('</body>',()=>'<script type="application/json" id="invitation-assets">'+JSON.stringify(packed).replaceAll('<','\\u003c')+'</script><script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
await writeFile(path.join(root,'invitation.html'),html)
console.log('Created dist/invitation.html')
