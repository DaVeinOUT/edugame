'use strict'
;(()=>{
// Pictogrammes de js/ui/icons.js
const symbols={
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11"/>',
}
const $=q=>document.querySelector(q)
const main=$('main'),host=$('#kaya'),actions=$('#actions'),dialog=$('dialog')
const packaged=window.kayaFiles
const src=path=>packaged?.[path]||'../../../../'+path
const art=name=>src(name.startsWith('card-')?'assets/cards/son-'+name.slice(5)+'-160.webp':
 ['idle-face','idle-34','aide','salut','fete','repos'].includes(name)?'docs/design/propositions-accueil/img/kaya-'+name+'.png':'assets/mots/mot-'+name+'.webp')
for(const el of document.querySelectorAll('[data-img]'))el.src=art(el.dataset.img)
for(const [id,k] of [['sound','sound'],['settings','gear'],['repeat','sound']]){
 $('#'+id).innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+symbols[k]+'</svg>'
}

const words={a:'ananas',l:'lion',m:'moto'}
const storeKey='demo-kaya:taniere:v1'
let data={},persistent=true,eraseFailed=false
try{
 const d=JSON.parse(localStorage.getItem(storeKey)||'{}')
 if(Object.hasOwn(words,d.card))data.card=d.card
 if(['pet','play'].includes(d.style))data.style=d.style
}catch{persistent=false}
function save(){
 try{
  if(data.card||data.style)localStorage.setItem(storeKey,JSON.stringify(data))
  else localStorage.removeItem(storeKey)
  persistent=true;eraseFailed=false
 }catch{persistent=false;eraseFailed=!data.card&&!data.style}
}
const names={pet:'câlin',play:'papillon'}
const media=matchMedia('(prefers-reduced-motion: reduce)')
let still=media.matches,level=3,mode='idle',since=0,until=0,idleAt=0,side=false,quiz=false
let view,frame=0,prev=0,clock=0,visible=true,destroyed=false
let sound=true,player,ac,fx,lastWord='',lastCall='',vocalStart=0,vocalDuration=0
let x=0,y=0,lookUntil=0,readingCount=0,correct=0,heard=false
const caption=$('#caption'),tip=$('#tip'),surprise=$('#surprise')
const sayText=s=>{caption.textContent=s}
const frozen=()=>still||dialog.open||document.hidden||!visible
const calls={hello:'petit appel',purr:'ronronnement',curious:'trille',sigh:'soupir',joy:'double trille',ear:'bruissement'}
function repeatButton(){
 const repeat=$('#repeat')
 repeat.hidden=!sound||(!quiz&&!lastWord&&(!lastCall||!$('#sounds').checked))
 repeat.setAttribute('aria-label',quiz?'Réécouter le mot':lastWord?'Réécouter « '+lastWord+' »':'Réécouter le '+calls[lastCall])
}
function hush(){
 if(player){player.onplaying=player.onended=player.onerror=null;player.pause();player=null}
 if(fx){fx.stop();fx=null}
 vocalDuration=0
}
// The human voice belongs to the reading material, never to the character.
function word(slug){
 if(!Object.values(words).includes(slug)&&slug!=='lama')return
 lastWord=slug;repeatButton()
 if(!sound||document.hidden)return
 const p=player=new Audio(src('audio/mots/'+slug+'.mp3'))
 p.onplaying=()=>{
  if(player===p&&quiz){heard=true;sayText('Touche le mot que tu as entendu.')}
 }
 p.onended=()=>{if(player===p)player=null}
 const failed=()=>{if(player===p){hush();sayText('Son indisponible. Tu peux réessayer.')}}
 p.onerror=failed;p.play().catch(failed)
}

// Short, nonverbal vocal gestures. A soft noisy onset, a voiced nasal
// resonance and a falling breath. No speech engine or microphone.
function callBuffer(context,kind){
 const length={hello:.52,purr:2.45,curious:.44,sigh:1.04,joy:.76,ear:.39}[kind]
 const rate=context.sampleRate
 const buffer=context.createBuffer(1,Math.floor(rate*length),rate)
 const out=buffer.getChannelData(0)
 const tau=2*Math.PI
 let low=0,mid=0,phase=0,flutter=0,chest=0
 const bell=(u,start,width)=>Math.exp(-((u-start)**2)/(width*width))
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=t/length
  const noise=2*Math.random()-1
  low+=.032*(noise-low)
  mid+=.18*(noise-mid)
  chest+=.017*(low-chest)
  const air=mid-low
  let v
  if(kind==='purr'){
   const cycle=tau*(.79*t+.032*Math.sin(tau*t))
   flutter+=tau*(24+1.9*Math.sin(cycle)+.55*Math.sin(tau*5*t)+3*chest)/rate
   const pulse=.5+.5*Math.sin(flutter+.55*Math.sin(flutter))
   const rumble=.052*Math.sin(3*flutter)+.058*Math.sin(4*flutter+.3)+.023*Math.sin(6*flutter)
   v=(.43+.57*Math.sin(cycle/2+.5)**2)*(.54+.46*pulse)*(rumble+.42*chest+.087*air*pulse)
  }else if(kind==='sigh'||kind==='ear'){
   const env=kind==='sigh'?bell(u,.38,.31):bell(u,.22,.11)+.53*bell(u,.63,.14)
   phase+=tau*(208-96*u)/rate
   v=env*(.042*air+.13*chest+.062*low+(kind==='sigh' ? .031*Math.sin(phase) : 0))
  }else{
   const second=kind==='joy'&&u>.46
   const a=kind==='joy'?(second?(u-.46)/.54:u/.46):u
   const f0=kind==='curious'?235+195*bell(a,.72,.24):
    196+(second?74:0)+146*bell(a,.61,.21)-52*a
   const roll=bell(a,.24,.25)
   flutter+=tau*(24+11*a)/rate
   phase+=tau*(f0+8*Math.sin(33*t)+roll*19*Math.sin(flutter)+10*low)/rate
   const open=bell(a,.58,.2)
   const throat=.111*Math.sin(phase)+(.034+.048*open)*Math.sin(2*phase+.3)+.026*Math.sin(3*phase)+.014*open*Math.sin(4*phase)
   const trill=1-.47*roll*(1+Math.sin(flutter))
   const env=bell(a,.46,.39)*Math.sin(Math.PI*a)**.47
   v=(throat*trill+.045*air+.082*low)*env+.17*chest*roll
  }
  out[i]=v*Math.min(1,t/.038,(length-t)/.085)
 }
 return buffer
}
function call(kind){
 lastCall=kind;repeatButton()
 if(!sound||!$('#sounds').checked||quiz||document.hidden||!window.AudioContext)return
 try{
  ac??=new AudioContext()
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  const source=fx=ac.createBufferSource()
  source.buffer=callBuffer(ac,kind)
  source.connect(ac.destination)
  source.onended=()=>{source.disconnect();if(fx===source){fx=null;vocalDuration=0}}
  vocalStart=ac.currentTime
  vocalDuration=['hello','joy','curious'].includes(kind)?source.buffer.duration:0
  source.start()
 }catch{/* Visual feedback and recorded words remain available. */}
}
const tools={
 wave:['main','Coucou'],pet:['coeur','Câlin'],play:['papillon','Papillon'],sleep:['lune','Sieste'],
 wake:['soleil','Réveil'],read:['livre','On lit ?'],return:['maison','Je reviens'],joy:['etoile','Bravo'],
 side:['souris','Profil'],ear:['cloche','Oreilles'],watch:['ballon','Regard'],rest:['nuage','Respirer']
}
const hints={
 1:'Déplace ton doigt autour de Kaya ou essaie les quatre gestes.',
 2:'Touche Kaya pour le caresser. Réveille-le en le touchant à nouveau.',
 3:'Choisis ta carte sur l’étagère, puis touche « Je reviens ».'
}
function controls(){
 repeatButton()
 const ids=level===1?['watch','ear','rest','side']:['wave','pet','play',mode==='sleep'?'wake':'sleep',...(level===3?['read','return']:['joy','side'])]
 const current=document.activeElement, focus=current?.dataset.action
 if(actions.dataset.set!==ids.join()){
  actions.dataset.set=ids.join()
  actions.innerHTML=ids.map(k=>'<button data-action="'+k+'"><img alt="" src="'+art(tools[k][0])+'">'+tools[k][1]+'</button>').join('')
  if(focus)actions.querySelector('[data-action="'+(focus==='wake'?'sleep':focus==='sleep'?'wake':focus)+'"]')?.focus({preventScroll:true})
 }
 for(const btn of actions.children)btn.setAttribute('aria-pressed',String(btn.dataset.action==='side'?side:(btn.dataset.action==='rest'?'breath':btn.dataset.action)===mode))
 host.setAttribute('aria-label',mode==='sleep'?'Réveiller Kaya':level===1?'Attirer le regard de Kaya':'Caresser Kaya')
 main.classList.toggle('night',mode==='sleep')
 main.classList.toggle('read',quiz)
 host.disabled=quiz
 actions.hidden=quiz
 $('#reading').hidden=!quiz
 tip.textContent=quiz?'Kaya attend ta réponse en silence.':hints[level]
 if(level===3&&!quiz&&data.card)tip.textContent='Essaie un câlin ou le papillon, puis « Je reviens ».'
 if(still&&!quiz)tip.textContent='Gestes réduits · Réglages pour changer de mode.'
 $('#shelfTitle').textContent=level===3?'Ma carte préférée':'Mes cartes'
 $('#cards').setAttribute('aria-label',level===3?'Choisir ma carte préférée':'Écouter les cartes')
 for(const el of $('#cards').children){
  el.disabled=quiz
  if(level===3)el.setAttribute('aria-pressed',String(el.dataset.card===data.card))
  else el.removeAttribute('aria-pressed')
 }
}
function pose(){
 const t=clock-since, gaze=clock<lookUntil&&(!still||mode==='watch')
 const s={time:clock,breathing:mode==='breath',still,quiz,side,pet:mode==='pet',rest:mode==='sleep',play:mode==='play',ear:mode==='ear'&&t<.65,
  gazeX:gaze?x:0,gazeY:gaze?y:0,
  clip:({wave:'greeting',joy:'celebrating',sleep:'resting',encourage:'encouraging',ear:'attentive',card:'helping',pet:'idle'})[mode]||'idle'}
 if(vocalDuration&&fx&&ac.state==='running'){
  const pos=(ac.currentTime-vocalStart)/vocalDuration
  if(pos>=0&&pos<=1)s.mouth=.72*Math.sin(Math.PI*pos*(lastCall==='joy'?2:1))**2
 }
 // A single quiet glance towards the shelf, only in free play.
 if(level===3&&data.card&&mode==='idle'&&!still&&!quiz&&!player&&!fx&&!gaze){
  const u=(clock-idleAt-13)/3
  if(u>0&&u<1){
   const glance=Math.sin(Math.PI*u)**2
   s.gazeX=-glance*.82;s.gazeY=-glance*.53
  }
 }
 if(quiz){s.clip=mode==='encourage'?'encouraging':'idle';s.gazeX=s.gazeY=0;s.side=false}
 const obj=surprise.firstChild
 if(obj){
  const u=still ? .2 : Math.min(t/5.6,1)
  let dx=.68,dy=-.15
  if(mode==='play'||mode==='watch'){
   dx=.76*Math.cos(u*2*Math.PI)
   dy=-.15+.36*Math.sin(u*4*Math.PI)
   s.gazeX=dx*1.28;s.gazeY=dy
  }
  if(mode==='card'){s.gazeX=-.85;s.gazeY=.48}
  if(mode==='pet'){dx=.58;dy=-.16-(still?0:.145*t)}
  if(obj.classList.contains('gift')){dx=-.86;dy=.62}
  obj.style.left=(50+dx*45)+'%';obj.style.top=(48+dy*38)+'%'
  obj.style.rotate=(still?0:Math.sin(t*5)*7)+'deg'
 }
 return s
}
function draw(dt=0){
 if(document.hidden||!visible||destroyed)return
 const s=pose()
 if(view){
  try{view.paint(s,dt);return}catch{fallback()}
 }
 const key=({encourage:'aide',wave:'salut',sleep:'repos',pet:'repos',joy:'fete',card:'aide',play:'aide',watch:'aide',ear:'aide'})[mode]||(side?'idle-34':'idle-face')
 const el=$('#fallback')
 if(el.dataset.img!==key){el.dataset.img=key;el.src=art(key)}
}
let stillTimer
function endGesture(){
 mode='idle';until=0;surprise.replaceChildren();idleAt=clock;controls()
}
function holdPose(){
 clearTimeout(stillTimer)
 if(still&&until&&!dialog.open&&!document.hidden&&visible){
  stillTimer=setTimeout(()=>{endGesture();draw()},Math.max(200,(until-clock)*1000))
 }
}
function tick(now){
 frame=0
 if(still||dialog.open||!visible||document.hidden||destroyed)return
 if(now-prev>=1000/32){
  const dt=prev?Math.min(.08,(now-prev)/1000):0
  prev=now;clock+=dt
  if(until&&clock>=until)endGesture()
  if(!quiz&&mode==='idle'&&level>1&&!player&&!fx&&clock-idleAt>48){
   change('sleep','Une petite sieste…',0)
  }
  draw(dt)
 }
 frame=requestAnimationFrame(tick)
}
function run(){
 cancelAnimationFrame(frame);frame=0;prev=0;holdPose()
 if(destroyed)return
 if(frozen()){if(document.hidden||dialog.open||!visible)hush();draw();return}
 frame=requestAnimationFrame(tick)
}
function change(next,text,duration=3,item=''){
 hush();lastWord=lastCall='';lookUntil=0;mode=next;since=idleAt=clock
 until=duration?clock+duration:0
 surprise.replaceChildren()
 if(item){
  const pic=new Image();pic.alt='';pic.src=art(item)
  if(item.startsWith('card-'))pic.className='gift'
  surprise.append(pic)
 }
 sayText(text);controls();holdPose();draw()
}
function favorite(letter){
 if(level===3){data.card=letter;save()}
 change('card',level===3?'Je garde ta carte '+words[letter]+' !':'Voici la carte '+words[letter]+' !',4,'card-'+letter)
 word(words[letter])
}
function act(k){
 if(k==='side'){side=!side;change('idle',side?'Regarde ma queue !':'Me revoilà !',0);return}
 if(k==='watch'){change('watch','Je suis le ballon des yeux.',5.6,'ballon');return}
 if(k==='ear'){change('ear','Tiens… un petit bruit !',2.4);call('ear');return}
 if(k==='rest'){change('breath','On respire doucement.',6.8);return}
 if(k==='sleep'){change('sleep','Je ferme les yeux…',0);call('sigh');return}
 if(k==='read'){reading();return}
 if(k==='return'){
  side=false
  const wordName=words[data.card]
  const phrase=wordName?'Te revoilà ! Ta carte '+wordName+' !':'Te revoilà !'
  const item=wordName?'card-'+data.card:data.style==='play'?'papillon':data.style==='pet'?'coeur':''
  change(data.style==='pet'?'pet':data.style==='play'?'joy':'wave',phrase,3.8,item)
  call(data.style==='pet'?'purr':data.style==='play'?'joy':'hello')
  tip.textContent=data.style==='pet'?'Kaya se souvient du câlin.':data.style==='play'?'Kaya se souvient de votre jeu.':wordName?'Kaya a gardé ta carte préférée.':hints[3]
  return
 }
 if(k==='pet'||k==='play'){
  if(level===3){data.style=k;save()}
  if(k==='pet'){change('pet','Rrrr… encore un câlin !',2.6,'coeur');call('purr')}
  else{change('play','Oh ! Un papillon !',5.6,'papillon');call('curious')}
  return
 }
 if(k==='joy'){change('joy','On a réussi !',3.1,'etoile');call('joy');return}
 change('wave',k==='wake'?'Quel bon dodo !':'Coucou, toi !',3.1)
 call('hello')
}
function reading(){
 quiz=true;heard=false;side=false
 correct=++readingCount%2
 $('#answers').innerHTML=(correct?['lala','lama']:['lama','lala']).map((txt,i)=>'<button data-i="'+i+'">'+txt+'</button>').join('')
 change('idle',sound?'Écoute, puis choisis.':'Active le son pour écouter.',0)
 $('#hear').focus({preventScroll:true})
}
function listen(){
 if(!sound){sayText('Active le son pour écouter.');return}
 change('idle','Écoute, puis choisis.',0);word('lama')
}
function finishReading(){
 quiz=false
 change('idle','On se retrouve ici.',0)
 $('[data-action="read"]').focus({preventScroll:true})
}
$('#answers').onclick=e=>{
 const btn=e.target.closest('button')
 if(!btn||!quiz)return
 if(!sound||!heard){sayText(sound?'Écoute le mot d’abord.':'Active le son pour écouter.');$('#hear').focus();return}
 if(Number(btn.dataset.i)!==correct){
  change('encourage','Prends ton temps. Réécoute.',2.5);$('#hear').focus()
  return
 }
 quiz=false
 change('joy','Tu as trouvé « lama » !',3.2,'etoile')
 call('joy')
 $('[data-action="read"]').focus({preventScroll:true})
}
$('#leave').onclick=finishReading
$('#hear').onclick=listen
$('#repeat').onclick=()=>{
 if(quiz){listen();return}
 hush()
 if(lastWord)word(lastWord)
 else if(lastCall)call(lastCall)
}
$('#sound').onclick=e=>{
 sound=!sound;hush()
 e.currentTarget.setAttribute('aria-pressed',String(sound))
 if(quiz){
  if(sound){sayText('Écoute, puis choisis.');$('#hear').focus({preventScroll:true})}
  else{heard=false;sayText('Le son est coupé.')}
 }
 repeatButton()
 draw()
}
for(const btn of document.querySelectorAll('.levels button'))btn.onclick=()=>{
 level=Number(btn.dataset.level);quiz=side=false;main.dataset.level=level
 for(const b of document.querySelectorAll('.levels button'))b.setAttribute('aria-pressed',String(b===btn))
 if(level===1)change('idle','Bouge ton doigt, je te regarde.',0)
 if(level===2)change('wave','Touche ma tête !',3)
 if(level===3)change('wave',data.card?'J’ai gardé ta carte '+words[data.card]+' !':'Choisis une carte pour nous !',3)
}
for(const [letter,name] of Object.entries(words)){
 const b=document.createElement('button')
 b.dataset.card=letter;b.setAttribute('aria-label','Carte '+name)
 b.innerHTML='<img alt="" src="'+art('card-'+letter)+'">'
 b.onclick=()=>favorite(letter)
 $('#cards').append(b)
}
actions.onclick=e=>{const b=e.target.closest('button');if(b)act(b.dataset.action)}
let stroke=null
host.addEventListener('pointerdown',e=>{stroke={x:e.clientX,y:e.clientY,fired:false}})
host.addEventListener('pointercancel',()=>{stroke=null})
host.addEventListener('pointermove',e=>{
 if(!stroke||stroke.fired||!e.buttons||quiz||mode==='sleep'||level===1)return
 if(Math.hypot(e.clientX-stroke.x,e.clientY-stroke.y)>18){stroke.fired=true;act('pet')}
})
host.onclick=e=>{
 if(!stroke?.fired||e.detail===0)act(mode==='sleep'?'wake':level===1?'watch':'pet')
 stroke=null
}
$('.stage').addEventListener('pointermove',e=>{
 if(quiz||mode!=='idle'||still||dialog.open)return
 const r=host.getBoundingClientRect()
 const clamp=n=>Math.min(1,Math.max(-1,n))
 x=clamp(2*(e.clientX-r.left)/r.width-1)
 y=clamp(2*(e.clientY-r.top)/r.height-.75)
 lookUntil=clock+1.6;idleAt=clock
})
function info(){
 $('#details').textContent=(view?'Kaya en 3D. ':'Poses fixes de secours. ')+'Une voix humaine lit uniquement les mots des cartes et de l’exercice.'
 if(eraseFailed){$('#memory').textContent='Effacement impossible sur cet appareil. Les préférences précédentes peuvent revenir au rechargement.';return}
 $('#memory').textContent=(persistent?'Mémoire de la démo sur cet appareil':'Mémoire temporaire')+' · '+[words[data.card],names[data.style]].filter(Boolean).join(' et ').replace(/^$/,'aucune préférence')
}
$('#sounds').onchange=repeatButton
$('#settings').onclick=()=>{dialog.showModal();info();run()}
dialog.onclose=()=>{controls();run()}
$('#clear').onclick=()=>{data={};save();if(!quiz)change('idle','On recommence ensemble.',0);info()}
$('#still').checked=still
function motion(value){still=value;main.classList.toggle('still',still);$('#still').checked=still;controls();run()}
$('#still').onchange=e=>motion(e.target.checked)
media.addEventListener('change',e=>motion(e.matches))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&quiz)finishReading()})
document.addEventListener('visibilitychange',run)
const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;run()})
observer.observe(host)
const resize=new ResizeObserver(()=>{view?.resize();draw()})
resize.observe(host)
function fallback(){
 view?.destroy();view=null
 $('#fallback').hidden=false
 $('#render').textContent='Poses fixes · 3D indisponible'
}
window.addEventListener('pagehide',e=>{
 hush();clearTimeout(stillTimer);cancelAnimationFrame(frame)
 if(!e.persisted){destroyed=true;observer.disconnect();resize.disconnect();view?.destroy();ac?.close()}
})
window.addEventListener('pageshow',run)
change(data.style==='pet'?'pet':data.style==='play'?'joy':'wave',data.card?'Te revoilà ! Ta carte '+words[data.card]+' !':'Coucou ! Touche ma tête.',3.1,data.card?'card-'+data.card:'')
motion(still)
async function load(){
 const path='assets/kaya/kaya-production-v3.glb'
 const [{makeView},buffer]=await Promise.all([
  import(window.kayaRenderer||'./renderer.js'),
  packaged?Uint8Array.from(atob(packaged[path].split(',')[1]),c=>c.charCodeAt(0)).buffer:
   fetch(src(path),{signal:AbortSignal.timeout(10000)}).then(r=>{if(!r.ok)throw Error('Modèle absent');return r.arrayBuffer()})
 ])
 const scene=await makeView(host,buffer,()=>{fallback();draw()})
 if(destroyed){scene.destroy();return}
 view=scene;$('#fallback').hidden=true;$('#render').textContent=''
 draw()
}
load().catch(error=>{console.warn('Kaya',error);fallback();draw()})
})()
