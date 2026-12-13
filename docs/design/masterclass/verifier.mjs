// Exécuter depuis la racine du dépôt. --captures renouvelle uniquement les vues proposées.
import {chromium} from 'playwright-core'
import {startServer} from '../../../tests/e2e/server.mjs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'

const names = ['accueil','profils','lecon','adulte','album','carte','reussite']
const {server,url} = await startServer()
const dir = fileURLToPath(new URL('.',import.meta.url))
const base = url+'docs/design/masterclass/index.html'
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--mute-audio']})
try {
 for(const [width,height] of [[375,812],[768,1024],[1440,900],[320,720],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  for(const name of names){
   await page.goto(base+'?scene='+name+'#'+name)
   await page.waitForSelector('main.'+name)
   await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'})
   const result=await page.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(img=>img.decode()))
    const controls=[...document.querySelectorAll('button,a,summary')].map(e=>e.getBoundingClientRect())
    const issues=[]
    if(document.documentElement.scrollWidth>innerWidth)issues.push('largeur')
    if(document.getAnimations().length)issues.push('animation')
    controls.forEach((b,i)=>{
     if(Math.min(b.width,b.height)<55.99)issues.push('taille '+i)
     for(const a of controls.slice(i+1)){
      if(Math.min(b.right,a.right)>Math.max(b.left,a.left)+1 &&
         Math.min(b.bottom,a.bottom)>Math.max(b.top,a.top)+1)issues.push('contact '+i)
     }
    })
    const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']
    const audit=await window.axe.run(document,{runOnly:{type:'tag',values:tags}})
    return issues.concat(audit.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]))
   })
   assert.deepEqual(result,[],width+' '+name+' '+JSON.stringify(result))
   if(process.argv.includes('--captures')&&[375,768,1440].includes(width)){
    await page.screenshot({path:dir+'apres/'+name+'-'+width+'.jpg',quality:90})
   }
  }
  assert.deepEqual(errors,[])
  console.log(width+' px · 7 vues vérifiées')
  await page.close()
 }
 const page=await browser.newPage({viewport:{width:375,height:812}})
 page.setDefaultTimeout(5000)
 await page.goto('file://'+dir+'index.html')
 const tap=selector=>page.click(selector)
 const enter=async selector=>{await page.focus(selector);await page.keyboard.press('Enter')}
 const escape=async name=>{await page.keyboard.press('Escape');await page.waitForSelector('main.'+name)}
 await enter('.identity');await enter('.p1');await enter('.door')
 await enter('[data-choice="1"]')
 assert.equal(await page.innerText('#feedback'),'Écoute le mot d’abord.')
 await enter('.listen')
 await page.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('entendu'))
 await enter('#hint')
 assert.equal(await page.innerText('[data-choice="1"]'),'la · ma')
 await enter('[data-choice="0"]')
 assert.match(await page.innerText('#feedback'),/encore/)
 await enter('#hide');await enter('[data-choice="1"]')
 await page.waitForSelector('.reussite')
 assert.equal(await page.locator('.kaya').count(),0)
 await enter('.gold')
 await tap('.actions .gold')
 await page.waitForFunction(()=>audio?.currentTime>0)
 await escape('album')
 assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('href')),'#carte-m')
 await escape('accueil')
 await tap('.top .round');await tap('summary');await tap('#space')
 await escape('accueil');await tap('.identity');await tap('.p0');await tap('.door')
 assert.equal(await page.locator('body.spaced').count(),0)
 await page.waitForSelector('#hide img')
 await tap('#silent');await tap('[data-choice="1"]')
 await page.waitForSelector('.reussite')
 assert.equal(await page.locator('[href="#carte-m"]').count(),0)
 console.log('Parcours local, clavier, audio, aides, profil et mode sans son vérifiés')
} finally {await browser.close();server.close()}

function lum(hex){
 const [r,g,b]=hex.match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 return .2126*r+.7152*g+.0722*b
}
for(const pair of ['371c14 fff6e3','371c14 ffbf48','fff6e3 622f20','fff6e3 974327','fff6e3 26584c','fff6e3 482115','371c14 ffffff','371c14 f4dfbb','371c14 f3e5c9','26584c ffffff','fff6e3 a74c2d']){
 const [a,b]=pair.split(' ').map(lum)
 const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 console.log(pair,ratio.toFixed(2))
 assert.ok(ratio>=4.5)
}
