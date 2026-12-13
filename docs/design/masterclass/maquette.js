// Symboles existants de js/ui/icons.js, embarqués pour ouvrir le fichier sans serveur.
const PATHS = {
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.2 6.5a7.5 7.5 0 0 1 0 11"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r=".9"/><circle cx="15" cy="15" r=".9"/><circle cx="15" cy="9" r=".9"/><circle cx="9" cy="15" r=".9"/>',
  path: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17.2c5-1 2.5-6.5 8-9.4"/>',
  book: '<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
};
// Démonstration isolée. Aucun accès aux profils ou au moteur du jeu.
const scene = document.querySelector('main')
const message = document.querySelector('#message')
const names = {accueil:'Chez Kaya', profils:'Qui joue ?', lecon:'Quel mot entends-tu ?', reussite:'Une nouvelle carte', album:'Mon album', carte:'Ma carte', adulte:'Espace des grands'}
const people = [['Léa','renard'],['Noé','panda'],['Inès','lapin']]
const words = {a:'ananas',i:'île',l:'lion',o:'os',r:'robot',u:'usine',m:'moto'}
const letters = Object.keys(words)
const asset = '../../../assets/'
const icon = k => `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${PATHS[k]}</svg>`
const pic = (file,cls='',alt='') => `<img class="${cls}" alt="${alt}" src="${asset}${file}.webp">`
const toy = (k,cls=k) => pic('mots/mot-'+k,cls)
const kaya = pose => hiddenFor.has(who) ? "" : `<img class="kaya" alt="" src="../propositions-accueil/img/kaya-${pose}.png">`
const avatar = i => pic('avatars/avatar-'+people[i][1],'avatar',people[i][1])
const card = (l,large=false) => pic('cards/son-'+l+'-'+(large?640:160),'art',words[l])
const link = (to,txt,cls='',label='') => `<a class="${cls}" href="#${to}" ${label?'aria-label="'+label+'"':''}>${txt}</a>`
const back = (to='accueil') => link(to,icon('back'),'round','Retour · '+names[to])
const head = (title,to='accueil',end='') => `<header>${back(to)}<h1>${title}</h1>${end||'<span></span>'}</header>`
const hear = (file,label,content=icon('sound'),cls='round') => `<button class="${cls}" data-audio="${file}" aria-label="${label}">${content}</button>`
const adult = link('adulte',icon('gear'),'round','Espace des grands · démo')
let who=0, audio, last='', won=location.hash==='#reussite'||location.hash.startsWith('#carte'), helped=false
const spacedFor=new Set(), hiddenFor=new Set()
let heard=false, practice=false
const visited = new Set(won ? [0] : [])
function home(){
 const next='m', prev=won?'m':'u'
 const cubes = letters.slice(won?3:2,won?7:6)
 return `<header class="top">${link('profils',avatar(who)+people[who][0]+' '+icon('back'),'identity','Changer de profil · '+people[who][0])}<h1>Chez Kaya</h1>${adult}</header>
 <div class="room">
 ${link('lecon',`<span class="view">${toy('nuage')}${toy('foret')}${toy('arbre')}${toy('champignon')}<b class="block">${next}</b></span><strong><span aria-hidden="true">▶</span> ${won?"Rejouer":"Jouer"}</strong>`,'door')}
 ${link('album',`<span class="binding">${card(prev)}<b>${prev}</b></span><strong>${icon('book')} Mon album</strong>`,'window')}
 <div class="shelf"><div class="plank">${cubes.map(l=>hear('sons/'+l,'Écouter le son '+l,l,'block')).join('')}</div></div>
 <div class="nest" aria-hidden="true">${kaya(won?'idle-34':'salut')}</div>
 ${hear('sons/'+next,'On écoute « m » ?',icon('sound')+`<span>On écoute <b>« ${next} »</b> ?</span>`,'speech')}
 </div>
`
}
function profiles(){
 return head('Qui joue ?','accueil',adult)+`<div class="center"><div class="welcome">${kaya('idle-34')}<p>Touche ton animal.</p></div><div class="picks">${people.map(([name],i)=>link('accueil',avatar(i)+`<span>${name}</span><small>${icon('star')} ${i+1} <span aria-hidden="true">${'•'.repeat(i+1)}</span></small>`,'pick p'+i)).join('')}</div></div>`
}
function lesson(){
 return `<header>${back()}<div class="steps" role="img" aria-label="Dernier essai, 10 sur 10">${'<i></i>'.repeat(10)}</div><button id="hide" aria-label="${hiddenFor.has(who)?'Afficher':'Masquer'} Kaya">${kaya('idle-face')||'Kaya'}</button></header>
 <div class="center"><section class="sheet"><h1>Quel mot entends-tu ?</h1>
 ${hear('mots/lama','Écouter le mot',icon('sound')+'Écouter','gold listen')}
 <div class="answers"><button data-choice="0">lala</button><button data-choice="1">lama</button></div>
 <p id="feedback" role="status">Écoute, puis touche le mot.</p></section>
 <button id="hint" class="dark" aria-pressed="false">Voir les syllabes</button>
 <button id="silent" class="under">Sans son</button></div>`
}
function success(){
 if(practice)return head('Bien joué !')+`<div class="center"><div class="prize">${kaya('fete')}${toy('lama')}</div>
 <h2>Tu as retrouvé <b>« lama »</b> !</h2>
 ${link('accueil','Rentrer chez Kaya','gold')}${link('album',icon('book')+' Mon album','dark')}</div>`
 return head('Bien joué !')+`<div class="center"><div class="prize">${kaya('fete')}<span class="binding">${card('m')}<b>m</b></span></div>
 <h2>Tu as trouvé <b>« lama »</b> !</h2>
 ${link('carte-m',icon('book')+' Voir ma carte m','gold')}${link('accueil','Rentrer chez Kaya','dark')}</div>`
}
function album(){
 const shown=won?letters:letters.slice(0,6)
 return head('Mon album')+`<div class="center"><section class="book"><h2>Mes sons <span>${shown.length} cartes</span></h2>
 <div class="pockets">${shown.map(l=>link('carte-'+l,card(l)+`<b>${l}</b>`,'pocket','Ouvrir la carte '+l+' · '+words[l])).join('')}
 ${won?'<div class="waiting"><b>e</b>À venir</div>':link('lecon','<b>m</b>▶ Jouer','waiting')}
 </div></section><div class="aside">${kaya('idle-34')}<p>Touche une carte.</p></div></div>`
}
function opened(l){
 if(!words[l]) l='m'
 const slug=words[l].normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 return head('Ma carte','album')+`<div class="center spread"><article class="bigcard"><div class="frame">${card(l,true)}</div><b>${l}</b></article>
 <div class="actions"><h2>Le son <b>« ${l} »</b></h2>
 ${hear('sons/'+l,'Le son '+l,icon('sound')+' Le son','gold')}
 ${hear('mots/'+slug,'Écouter le mot '+words[l],icon('sound')+' '+words[l],'paper')}
 ${link('album',icon('book')+' Mon album','dark')}</div></div>`
}
function grown(){
 return head('Espace des grands')+`<div class="center"><section class="report"><div class="person">${avatar(who)}<div><h2>${people[who][0]}</h2>Exemple fictif · 10 réponses</div></div>
 <h3>Retrouver « m » dans un mot</h3><p>Sur les trois derniers essais, deux réponses justes sans aide et une après guidage.</p>
 <dl><dt>Sur l’ensemble de la séance</dt><dd>Réponses justes</dd>
 <dt>Sans aide enregistrée</dt><dd>4 sur 5</dd><dt>Après réécoute seule</dt><dd>2 sur 2</dd><dt>Avec guidage</dt><dd>1 sur 3</dd></dl>
 <div class="idea"><h3>À essayer ensemble</h3><p>Écrivez « ma » et « mi ». Laissez l’enfant les lire, puis inversez l’ordre.</p></div>
 <details><summary>Confort de lecture</summary><label><input type="checkbox" id="space" ${document.body.classList.contains('spaced')?'checked':''}> Espacer les lettres de l’exercice</label><p>Réglage temporaire de cette maquette.</p></details>
 </section></div>`
}
function stop(){if(audio){audio.pause();audio.onplaying=audio.onended=audio.onerror=null;audio=null}document.querySelector('.playing')?.classList.remove('playing')}
function draw(){
 stop();message.textContent=''
 const [key,l]=location.hash.slice(1).split('-'), k=Object.hasOwn(names,key)?key:'accueil'
 if((k==='reussite' && !practice) || (k==='carte' && (!l || l==='m'))) won=true
 if(k==='lecon'){helped=false;heard=false;practice=false}
 document.body.classList.toggle('spaced',spacedFor.has(who))
 document.body.classList.toggle('discreet',hiddenFor.has(who))
 scene.className=k
 scene.innerHTML=({accueil:home,profils:profiles,lecon:lesson,reussite:success,album,carte:opened,adulte:grown})[k](l)
 document.title=names[k]+' · Maquette EDUCA'
 window.scrollTo(0,0)
 const focus=k==='album'&&last.startsWith('carte-')?scene.querySelector('[href="#'+last+'"]'):null
 ;(focus||scene).focus({preventScroll:!focus})
 last=k==='carte'?'carte-'+(l||'m'):k
}
scene.addEventListener('click',e=>{
 const el=e.target.closest('button,a')
 if(!el)return
 if(el.matches('.pick')){who=people.findIndex((_,i)=>el.classList.contains('p'+i));won=visited.has(who)}
 if(el.dataset.audio){
  stop();message.textContent=''
  const sound=audio=new Audio('../../../audio/'+el.dataset.audio+'.mp3')
  el.classList.add('playing')
  sound.onplaying=()=>{if(audio===sound && el.matches('.listen')&&scene.contains(el)){
   heard=true
   document.querySelector('#feedback').textContent='Touche le mot que tu as entendu.'
  }}
  sound.onended=()=>el.classList.remove('playing')
  sound.play().catch(()=>{if(audio===sound&&scene.contains(el)){stop();message.textContent='Son indisponible.'}})
 }
 if(el.id==='hide'){
  const hidden=!hiddenFor.has(who)
  if(hidden)hiddenFor.add(who);else hiddenFor.delete(who)
  document.body.classList.toggle('discreet',hidden)
  el.innerHTML=hidden?'Kaya':kaya('idle-face')
  el.setAttribute('aria-label',hidden?'Afficher Kaya':'Masquer Kaya')
 }
 if(el.id==='silent'){
  stop();message.textContent=''
  heard=true;practice=true
  scene.querySelector('.listen').hidden=true;scene.querySelector('.sheet').classList.add('matching')
  el.hidden=true
  scene.querySelector('h1').innerHTML='Trouve <b>« lama »</b>.';document.querySelector('#feedback').textContent='Touche le même mot.'
  scene.querySelector('[data-choice]').focus()
 }
 if(el.id==='hint'){
  helped=!helped
  el.setAttribute('aria-pressed',String(helped))
  el.textContent=helped?'Réunir les syllabes':'Voir les syllabes'
  scene.querySelectorAll('[data-choice]').forEach((btn,i)=>{
   btn.textContent='la'+(helped?' · ':'')+(i?'ma':'la')
  })
 }
 if(el.dataset.choice && !heard){
  document.querySelector('#feedback').textContent='Écoute le mot d’abord.'
  document.querySelector('.listen').focus()
  return
 }
 if(el.dataset.choice==='0')document.querySelector('#feedback').textContent=scene.querySelector('.listen').hidden?'Regarde encore les lettres.':'Essaie encore. Tu peux réécouter.'
 if(el.dataset.choice==='1'){if(!practice)visited.add(who);location.hash='reussite'}
})
scene.addEventListener('change',e=>{if(e.target.id==='space'){if(e.target.checked)spacedFor.add(who);else spacedFor.delete(who);document.body.classList.toggle('spaced',e.target.checked)}})
window.addEventListener('hashchange',draw)
window.addEventListener('pagehide',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!scene.classList.contains('accueil'))scene.querySelector('header .round')?.click()})
draw()
