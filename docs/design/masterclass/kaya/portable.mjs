// Bundle local resources for a direct, offline file:// preview, without npm downloads.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here=dirname(fileURLToPath(import.meta.url))
const read=(path,enc='utf8')=>readFileSync(resolve(here,path),enc)
const root='../../../../'
const data=(path,type)=>'data:'+type+';base64,'+read(root+path,'base64')
const files={}
const add=(path,type)=>{files[path]=data(path,type)}
for(const k of 'soleil lune nuage montagne foret sapin fleur champignon main coeur papillon livre maison etoile souris cloche ballon'.split(' '))add('assets/mots/mot-'+k+'.webp','image/webp')
for(const k of ['a','l','m'])add('assets/cards/son-'+k+'-160.webp','image/webp')
for(const k of ['idle-face','idle-34','aide','salut','fete','repos'])add('docs/design/propositions-accueil/img/kaya-'+k+'.png','image/png')
for(const k of ['ananas','lion','moto','lama'])add('audio/mots/'+k+'.mp3','audio/mpeg')
add('assets/kaya/kaya-production-v3.glb','model/gltf-binary')
const css=read('room.css').replace(/url\(\.\.\/\.\.\/\.\.\/\.\.\/(fonts\/[^)]+)\)/g,(_,path)=>'url('+data(path,'font/woff2')+')')
const modules=['three.core','three.module','BufferGeometryUtils','GLTFLoader'].map(k=>[k+'.js',read(root+'js/vendor/three/'+k+'.js')])
modules.push(['kaya-animation.js',read(root+'js/ui/kaya-animation.js')],['renderer.js',read('renderer.js')])
function createModules(modules){
 const urls=new Map()
 for(const [name,source] of modules){
  const js=source.replace(/(["'])(?:\.\.?\/)[^"'\n]*?([\w.-]+\.js)\1/g,(path,q,file)=>urls.has(file)?q+urls.get(file)+q:path)
  urls.set(name,URL.createObjectURL(new Blob([js],{type:'text/javascript'})))
 }
 window.kayaRenderer=urls.get('renderer.js')
 addEventListener('pagehide',event=>{if(!event.persisted)for(const url of urls.values())URL.revokeObjectURL(url)})
}
const credits=['js/vendor/three/LICENSE','fonts/licenses/Nunito-OFL.txt','fonts/licenses/Andika-OFL.txt','LICENSE'].map(k=>read(root+k)).join('\n')
const inline='window.kayaFiles='+JSON.stringify(files)+';\n('+createModules.toString()+')('+JSON.stringify(modules)+');\n'+read('kaya.js')
const out=read('index.html').replace('<link rel="stylesheet" href="room.css">',()=>'<style>'+css+'</style>')
 .replace('<script src="kaya.js"></script>',()=>'<script type="text/plain" id="credits">Kaya v3 · EDUCA · SAM 3D / Higgsfield · aperçu local privé, sans redistribution. Mots Lingua Libre, Poslovitch CC0.\n'+credits+'</script><script>'+inline.replace(/<\/script/gi,'<\\/script')+'</script>')
if(!process.argv[2])throw Error('Indiquer la destination de Kaya.html')
writeFileSync(process.argv[2],out)
