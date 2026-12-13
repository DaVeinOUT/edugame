/* ============================================================
   SCREENS/HUB.JS — L'accueil
   La tanière de Kaya (DESIGN.md). La porte est le seul gros bouton
   « Jouer » : Kaya choisit la bonne séance (le son du jour, ou des
   révisions quand beaucoup de choses sont à revoir). La fenêtre
   montre l'album, l'étagère les sons déjà appris (on les touche
   pour les entendre), le sol Kaya et les autres activités.
   ============================================================ */

import { h } from '../ui/dom.js';
import { kayaEl, companionEvent } from '../ui/kaya.js';
import { createKayaSounds } from '../services/kaya-sounds.js';
import { toast } from '../ui/fx.js';
import { display } from '../core/elo.js';
import { isDue } from '../core/srs.js';
import { phonicsDone, nextModule, openLevels, moduleRecord, dueReviews, hasReviewable } from '../core/levels.js';
import { captionOf } from '../services/voice.js';
import { icon } from '../ui/icons.js';
import { CARD_ART } from '../data/card-art.js';
import { avatarPic } from '../ui/pictures.js';

const greeted = new Set();   // une salutation par enfant et par ouverture de l'app
let warnedStorage = false;
const REST_SAY = 'On a bien travaillé aujourd\'hui ! Kaya se repose. À demain !';

/** Ce que propose le bouton « Jouer ». L : niveaux des grands (core/levels.js). */
export function nextActivity(profile, cur, now = Date.now(), L = null) {
  // Chemin des sons fini (ou déjà su d'après le positionnement) : on monte de niveau en niveau.
  if (L?.levels.length && phonicsDone(profile, cur)) {
    // Beaucoup de choses à revoir après un module : on révise d'abord (répétition espacée).
    if (profile.path.lastKind === 'module' && dueReviews(L, profile, now) >= 8) {
      return { mode: 'review', label: 'Révisions', parts: ['On révise un peu ce que tu as appris dans les niveaux ? Touche le gros bouton !'] };
    }
    const m = nextModule(L, profile, cur, display(profile.elo));
    if (m?.isControle) {
      const { grade } = L.level(m.level);
      const started = L.modulesOf(m.level).some(x => moduleRecord(profile, x.id));
      return { mode: 'module', module: m.id, label: `Contrôle ${grade}`,
               parts: [started
                 ? `Tu as fini les modules du niveau ${grade}. Prêt pour le contrôle ? Touche le gros bouton !`
                 : `Pour commencer le niveau ${grade}, un petit contrôle : si tu le réussis, tu montes tout de suite ! Touche le gros bouton !`] };
    }
    if (m) return { mode: 'module', module: m.id, label: m.title, parts: [`Aujourd'hui : ${m.title}.`, 'Touche le gros bouton !'] };
    // Tout fini : on révise les niveaux (pas les sons du CP).
    return { mode: hasReviewable(L, profile) ? 'review' : 'practice', label: 'Révisions',
             parts: ['Tu as fini tous les niveaux, bravo ! On révise ? Touche le gros bouton !'] };
  }
  const step = cur.step(profile.path.open);
  const due = Object.values(profile.mem).filter(r => r.b > 0 && isDue(r, now)).length;
  if (profile.stats.sessions > 0 && profile.path.lastKind === 'lesson' && due >= 8) {
    return { mode: 'practice', label: 'Révisions', parts: ['On révise un peu ce que tu as appris ? Touche le gros bouton !'] };
  }
  const label = step.id === 'muettes' ? 'Les lettres muettes'
    : step.kind === 'regle' || step.kind === 'contraste' ? step.show
    : `Le son « ${step.show} »`;
  return { mode: 'lesson', step: step.index, label, parts: todayParts(step) };
}

/* Ce que Kaya annonce pour la leçon du jour (jamais un son vide). */
function todayParts(step) {
  const end = 'Touche le gros bouton !';
  if (step.kind === 'contraste') return ['Aujourd\'hui, on apprend à ne plus confondre b, d, p et q !', end];
  if (!step.ph) return [`Aujourd'hui, on découvre : ${step.show}.`, end];
  if (step.show === step.ph) return ['Aujourd\'hui, on apprend le son', { sound: step.ph }, '.', end];
  // Graphème de plusieurs lettres ou règle : on montre l'écriture ET le son.
  return ['Aujourd\'hui, on apprend à lire', { word: step.show.split(' ')[0] }, ', qui fait le son', { sound: step.ph }, '.', end];
}

export const hub = {
  mount(view, params, ctx) {
    const { store, voice, router, cur } = ctx;
    const p = ctx.profile();
    if (!p) { ctx.home(); return undefined; }
    const points = display(p.elo);
    const L = ctx.levels;
    const next = nextActivity(p, cur, Date.now(), L);
    const reached = openLevels(L, p, cur, points);
    const rested = ctx.rested();
    const name = p.name ? ` ${p.name}` : '';

    let parts;
    if (rested) parts = [REST_SAY];
    else if (params.first) parts = [`Bienvenue${name} ! Je suis tellement content de lire avec toi.`, ...next.parts];
    else if (params.migrated) parts = [`Te revoilà${name} ! J'ai gardé toutes tes cartes. Maintenant, on apprend le SON des lettres !`, ...next.parts];
    else parts = [`Salut${name} !`, ...next.parts];
    const caption = captionOf(parts);

    const kaya = kayaEl();
    const calls = createKayaSounds(ctx);
    const greet = () => {
      voice.stop();
      calls.play('hello');
    };
    if (!rested) kaya.querySelector('.kaya-visual').addEventListener('click', greet);
    const phoneme = !rested && next.parts.find(part => part.sound)?.sound;
    const bubble = phoneme
      ? h('button', { class: 'bubble', type: 'button', 'aria-label': `Écouter le son du jour. ${caption}`,
        onclick: () => { calls.stop(); voice.sound(phoneme); } },
        h('span', { class: 'bubble-say' }, icon('sound')), h('span', null, caption))
      : h('p', { class: 'bubble' }, caption);
    const visit = h('button', { type: 'button', class: 'visit-kaya', disabled: rested || null,
      onclick: () => router.go('den') },
      h('img', { src: 'assets/mots/mot-papillon.webp', alt: '', width: 40, height: 40 }),
      'Chez Kaya', icon('back'));

    // Garder les groupes courts sur le cube. Le titre complet reste sous « Jouer ».
    const today = next.mode === 'lesson' ? cur.step(next.step)?.show : null;
    const letters = !rested && today && /^\p{L}{1,3}$/u.test(today) ? today : '';
    const play = h('button', {
      class: `btn-play door${rested ? ' closed' : ''}`, type: 'button', 'data-autofocus': true, disabled: rested || null,
      onclick: () => router.go('lesson', { mode: next.mode, step: next.step, module: next.module }),
    }, h('span', { class: letters ? 'door-cube read' : 'door-cube', 'aria-hidden': 'true' },
      letters ? h('span', { 'data-length': letters.length }, letters) : icon(rested ? 'moon' : 'book')),
    h('span', { class: 'door-text' },
      h('strong', null, rested ? 'À demain !' : 'Jouer'),
      rested ? null : h('small', null, next.label)));

    // La fenêtre-album : la dernière carte illustrée gagnée.
    const lastArt = [...p.cards].reverse().map(id => CARD_ART[id]).find(Boolean);
    const empty = () => h('span', { class: 'window-empty' }, '?');
    const cover = lastArt ? h('img', {
      src: lastArt.image, width: lastArt.width, height: lastArt.height, alt: '', decoding: 'async',
      onerror() {
        if (this.getAttribute('src') === lastArt.image) this.src = lastArt.thumbnail;
        else this.replaceWith(empty());
      },
    }) : empty();
    const album = h('button', { type: 'button', class: 'tile album-window', onclick: () => router.go('collection') },
      h('span', { class: 'window-pane', 'aria-hidden': 'true' }, cover),
      h('span', { class: 'window-label' }, 'Mes cartes', h('span', { class: 'sub' }, String(p.cards.length))));

    // L'étagère : un cube par son déjà appris, à toucher pour l'entendre ; une place attend le son du jour.
    const learned = cur.steps.slice(0, Math.min(p.path.open, cur.steps.length));
    const plank = h('div', { class: 'plank' },
      learned.map(s => h('button', {
        type: 'button', class: `shelf-cube read${s.show.length > 2 ? ' long' : ''}`, 'aria-label': `Écouter : ${s.show}`,
        onclick: () => { calls.stop(); return s.ph ? voice.seq([{ sound: s.ph }]) : voice.say(s.show); },
      }, s.show)),
      today ? h('span', { class: 'shelf-gap', 'aria-hidden': 'true' }) : null);
    const shelf = learned.length ? h('section', { class: 'shelf', 'aria-label': 'Mes sons' },
      h('p', { class: 'shelf-title' }, icon('sound'), 'Touche un cube pour l\'entendre'), plank) : null;

    const tile = (ico, label, sub, go) => h('button', { type: 'button', class: 'tile', onclick: go },
      icon(ico, 'ico'), h('span', { class: 'tile-text' }, label, sub ? h('span', { class: 'sub' }, sub) : null));
    const several = store.profiles().length > 1;

    view.append(
      h('div', { class: 'hub-head' },
        h('button', { class: 'avatar', type: 'button', 'aria-label': several ? 'Changer d\'enfant' : 'Mon profil',
          onclick: () => router.go('profiles') }, avatarPic(p.avatar)),
        h('div', { class: 'grow' }, h('div', { class: 'hub-name' }, p.name || 'Bonjour !'),
          h('span', { class: 'wallet', 'aria-label': `${p.wallet} étoiles` }, icon('star'), String(p.wallet))),
        h('button', { class: 'icon-btn adult-btn', type: 'button', 'aria-label': 'Espace des grands', onclick: () => router.go('adult') }, icon('gear'))),
      h('div', { class: 'room-wall' }, album, play, shelf),
      h('div', { class: 'room-floor' },
        h('div', { class: 'kaya-row' }, h('div', { class: 'nest' }, kaya), h('div', { class: 'kaya-invite' }, bubble, visit)),
        h('div', { class: 'tiles' },
          tile('path', 'Le chemin', `${p.path.open + 1} / ${cur.steps.length}`, () => router.go('path')),
          tile('dice', 'Jeux', 'libres', () => router.go('games')),
          L.levels.length ? tile('book', 'Niveaux', reached.length ? reached[reached.length - 1].grade : 'CE1 → 3e', () => router.go('levels')) : null)));
    requestAnimationFrame(() => { plank.scrollLeft = plank.scrollWidth; });

    // params.rest : on arrive d'un jeu refusé par le plafond quotidien — Kaya l'explique.
    if (!greeted.has(p.id) || params.first || params.migrated || params.rest) {
      companionEvent(kaya, rested ? 'rest' : 'greeting');
      greeted.add(p.id);
      if (p.comfort.screenReader) voice.seq(parts);
    }
    if (rested) companionEvent(kaya, 'rest');
    if (store.degraded && !warnedStorage) {
      warnedStorage = true;
      toast('Attention : ce navigateur ne garde pas la progression (navigation privée ?)', { ms: 6000 });
    }
    ctx.offerUpdate();
    const silence = () => { if (document.hidden) calls.stop(); };
    document.addEventListener('visibilitychange', silence);
    return () => {
      document.removeEventListener('visibilitychange', silence);
      calls.stop();
      voice.stop();
    };
  },
};
