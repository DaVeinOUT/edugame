import { chromium } from 'playwright-core'
import { quiet } from '../../../../tests/e2e/quiet.mjs'
import { startServer } from '../../../../tests/e2e/server.mjs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../../../../',import.meta.url))
const browser=quiet(await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
  args:['--mute-audio','--enable-unsafe-swiftshader']}))
const {server,url}=await startServer(root)
const demo=url+'docs/design/masterclass/kaya/'
const portable=process.argv[2]&&pathToFileURL(resolve(process.argv[2])).href
const errors=[]
async function open(target,extra={}){
 const ctx=await browser.newContext({viewport:{width:375,height:812},serviceWorkers:'block',...extra})
 const p=await ctx.newPage()
 p.setDefaultTimeout(9000)
 p.on('pageerror',err=>errors.push(err.message))
 p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))errors.push('Externe '+r.url())})
 if(target===portable)await ctx.setOffline(true)
 await p.goto(target)
 return p
}
async function audit(p){
 const issues=await p.evaluate(async()=>{
  const results=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
  return results.violations.map(v=>[v.id,v.nodes.map(n=>n.target)])
 })
 assert.deepEqual(issues,[])
}
try{
 const source=await open(demo)
 await source.waitForSelector('canvas[data-triangles]')
 assert.equal(await source.locator('canvas').count(),1)
 await source.context().close()
 const p=await open(portable||demo)
 await p.addInitScript(()=>{
  window.voices=[]
  window.calls=0
  if(window.speechSynthesis)window.speechSynthesis.speak=()=>window.voices.push('synthèse')
  const play=HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play=function(){
   window.lastSound=this
   const words=['ananas','moto','lion','lama']
   const word=words.find(w=>{
    const file='audio/mots/'+w+'.mp3'
    return this.src.endsWith('/'+file)||this.src===window.kayaFiles?.[file]
   })
   window.voices.push(word||'autre audio')
   return play.call(this)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   const buffer=this.buffer.getChannelData(0)
   if(buffer.some(x=>Math.abs(x)>.01)&&buffer.every(x=>Number.isFinite(x)&&Math.abs(x)<1))window.calls++
   return start.apply(this,args)
  }
 })
 await p.reload()
 await p.waitForSelector('canvas[data-triangles]')
 const pose=()=>p.getAttribute('canvas','data-pose')
 const tap=sel=>p.click(sel)
 const clip=state=>p.waitForSelector('canvas[data-clip="'+state+'"]')
 const action=k=>tap('[data-action="'+k+'"]')
 const level=n=>tap('button[data-level="'+n+'"]')
 await p.addScriptTag({path:root+'node_modules/axe-core/axe.min.js'})
 await audit(p)
 for(const [width,height] of [[320,720],[375,812],[621,850],[768,1024],[1024,768],[1440,900]]){
  await p.setViewportSize({width,height})
  const issues=await p.evaluate(()=>{
   const errors=[]
   if(document.documentElement.scrollWidth>innerWidth)errors.push('largeur')
   for(const el of document.querySelectorAll('button:not(:disabled)')){
    if(!el.offsetWidth)continue
    const r=el.getBoundingClientRect()
    if(Math.min(r.width,r.height)<55.9)errors.push(el.outerHTML.slice(0,60))
    if(r.bottom<innerHeight&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))errors.push('centre masqué '+el.innerText)
   }
   return errors
  })
  assert.deepEqual(issues,[],width+' '+JSON.stringify(issues))
 }
 console.log('Six largeurs · cibles vérifiées')
 await p.setViewportSize({width:375,height:812})
 await level(1)
 await action('side')
 await p.waitForFunction(()=>Number(document.querySelector('canvas').dataset.pose.split(' ')[3])<-.88)
 await action('ear')
 await p.waitForFunction(()=>Number(document.querySelector('canvas').dataset.pose.split(' ')[1])>.9)
 await level(2)
 await tap('#kaya')
 await p.waitForFunction(()=>Number(document.querySelector('canvas').dataset.pose.split(' ')[2])>.8)
 await action('play')
 await p.waitForFunction(()=>Number(document.querySelector('canvas').dataset.pose.split(' ')[2])<.1)
 assert.deepEqual(await p.evaluate(()=>window.voices),[])
 assert.equal(await p.evaluate(()=>window.kayaFiles?.lines),undefined)
 assert.ok(await p.evaluate(()=>window.calls>=3))
 const n=await p.evaluate(()=>window.calls)
 await tap('#repeat')
 assert.equal(await p.evaluate(()=>window.calls),n+1)
 await tap('#settings')
 await tap('#sounds')
 await p.keyboard.press('Escape')
 await action('wave')
 assert.equal(await p.evaluate(()=>window.calls),n+1)
 assert.equal(await p.isVisible('#repeat'),false)
 await tap('[data-card="l"]')
 await p.waitForFunction(()=>window.lastSound?.currentTime>0)
 await tap('#repeat')
 assert.deepEqual(await p.evaluate(()=>window.voices),['lion','lion'])
 await tap('#settings')
 await tap('#sounds')
 await p.keyboard.press('Escape')
 await action('sleep');await clip('resting')
 await tap('#kaya');await clip('greeting')
 console.log('Profil, oreilles, paupières, réveil, sons indépendants des mots et réécoute vérifiés')
 await level(3)
 await tap('[data-card="m"]')
 await action('pet');await action('return')
 assert.match(await p.innerText('#caption'),/moto/)
 assert.deepEqual(await p.evaluate(()=>window.voices),['lion','lion','moto'])
 assert.match(await p.innerText('#tip'),/câlin/)
 await p.reload()
 await p.waitForSelector('canvas')
 assert.equal(await p.getAttribute('[data-card="m"]','aria-pressed'),'true')
 await action('return')
 assert.match(await p.innerText('#tip'),/câlin/)
 await p.addScriptTag({path:root+'node_modules/axe-core/axe.min.js'})
 for(const order of [1,0]){
  await action('read')
  await clip('idle')
  const before=await p.evaluate(()=>window.voices.length)
  await tap('#sound')
  await tap('#sound')
  assert.equal(await p.evaluate(()=>window.voices.length),before)
  assert.equal(await p.evaluate(()=>document.activeElement.id),'hear')
  assert.equal(await p.textContent('[data-i="'+order+'"]'),'lama')
  await tap('[data-i="'+order+'"]')
  assert.match(await p.innerText('#caption'),/abord/)
  await tap('#hear')
  await p.waitForFunction(()=>document.querySelector('#caption').textContent.includes('entendu'))
  await tap('[data-i="'+(1-order)+'"]')
  assert.match(await p.innerText('#caption'),/temps/)
  if(order)await audit(p)
  await p.focus('[data-i="'+order+'"]');await p.keyboard.press('Enter')
  await clip('celebrating')
 }
 assert.deepEqual(await p.evaluate(()=>window.voices),['lama','lama'])
 console.log('Aucune phrase, ni synthèse ni lecture automatique du mot aux retrouvailles')
 await tap('#settings')
 await audit(p)
 await tap('#clear')
 assert.equal(await p.evaluate(()=>localStorage.getItem('demo-kaya:taniere:v1')),null)
 await p.keyboard.press('Escape')
 await p.emulateMedia({reducedMotion:'reduce'})
 await action('pet')
 const paused=await pose()
 await p.waitForTimeout(330)
 assert.equal(await pose(),paused)
 await p.waitForSelector('#surprise img',{state:'detached'})
 assert.notEqual(await pose(),paused)
 await action('sleep');await clip('resting')
 await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await p.waitForSelector('#fallback:visible')
 await tap('#kaya')
 assert.match(await p.getAttribute('#fallback','src').then(s=>s.slice(0,40)),/png|propositions/)
 console.log('Mémoire, lecture permutée, clavier, mouvement réduit et perte WebGL vérifiés')
 await p.context().close()
 const q=await open('about:blank')
 await q.route('**/*.glb',r=>r.abort())
 await q.addInitScript(()=>{Storage.prototype.removeItem=()=>{throw Error('refus simulé')}})
 await q.goto(demo)
 await q.waitForFunction(()=>document.querySelector('#render').textContent.includes('indisponible'))
 await q.click('[data-card="l"]');await q.click('#settings');await q.click('#clear')
 assert.match(await q.innerText('#memory'),/impossible/)
 await q.keyboard.press('Escape')
 await q.click('[data-action="read"]');await q.click('#leave')
 assert.deepEqual(errors,[])
 console.log('Modèle absent et refus d’effacement vérifiés · aucune requête distante observée')
}finally{await browser.close();server.close()}
