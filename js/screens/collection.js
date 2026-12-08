/* ============================================================
   SCREENS/COLLECTION.JS — Mes cartes
   L'album de l'enfant. En tête, la carte du jour : cachée et floue
   dans sa pochette, on la découvre en jouant le son (DESIGN.md).
   Puis les sons gagnés, les exploits, les diplômes. Toucher
   une carte gagnée la montre en grand (3D) ; une pochette vide
   montre le son qui la remplira.
   ============================================================ */

import { h, append } from '../ui/dom.js';
import { catalogue, cardThumb, revealCard } from '../ui/cards.js';
import { CARD_ART } from '../data/card-art.js';
import { nextActivity } from './hub.js';
import { icon } from '../ui/icons.js';

/* La carte que la prochaine leçon fera gagner, si elle n'est pas déjà dans l'album. */
function todaySlot(ctx, p, all, owned) {
  if (ctx.rested()) return null;
  const next = nextActivity(p, ctx.cur, Date.now(), ctx.levels);
  if (next.mode !== 'lesson') return null;
  const step = ctx.cur.step(next.step);
  const card = step && all.find(c => c.id === `son-${step.id}`);
  if (!card || owned.has(card.id)) return null;
  const art = CARD_ART[card.id];
  return h('section', { class: 'album-today', 'aria-labelledby': 'album-today-title' },
    h('h2', { id: 'album-today-title', class: 'sr-only' }, 'Carte du jour'),
    h('div', { class: 'today-slot', 'aria-hidden': 'true' },
      art ? h('img', { src: art.thumbnail, width: art.thumbWidth, height: art.thumbHeight, alt: '', decoding: 'async' }) : null,
      h('span', { class: `today-g read${step.show.length > 2 ? ' long' : ''}` }, step.show),
      h('span', { class: 'today-tag' }, 'Carte à gagner')),
    h('div', { class: 'today-side' },
      h('p', { class: 'today-say' }, 'Qui se cache dans cette carte\u00a0? Joue le son pour la découvrir\u00a0!'),
      h('button', { type: 'button', class: 'btn album-play', 'aria-label': `Jouer le son ${step.show}`, onclick: () => ctx.router.go('lesson', { mode: next.mode, step: next.step }) },
        h('span', { class: 'album-play-ico' }, icon('book')), h('span', { class: 'album-play-text' }, 'Jouer'))));
}

const SECTIONS = [['son', 'Les sons'], ['exploit', 'Les exploits'], ['diplome', 'Les diplômes']];

export const collection = {
  mount(view, params, ctx) {
    const { cur, voice, router } = ctx;
    const p = ctx.profile();
    if (!p) { ctx.home(); return undefined; }
    const all = catalogue(cur, ctx.levels.levels);
    const owned = new Set(p.cards);
    const count = all.filter(c => owned.has(c.id)).length;
    const open = (card, has) => {
      if (has) revealCard(ctx, card, all.length, { isNew: false });
      else voice.say('Carte mystère ! Continue le chemin pour la gagner !');
    };
    const today = todaySlot(ctx, p, all, owned);
    append(view, [
      h('div', { class: 'topbar' },
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retour', onclick: () => router.back() }, '←'),
        h('h1', { class: 'title' }, `Mes cartes · ${count}/${all.length}`)),
      today,
      SECTIONS.map(([kind, label]) => h('section', { class: 'stack' }, h('h2', null, label),
        h('div', { class: 'collection' }, all.filter(c => c.kind === kind).map(c => cardThumb(c, owned.has(c.id), open))))),
    ]);
    voice.say(`Ta collection : ${count} cartes sur ${all.length} ! Touche une carte pour la voir en grand.`);
    return () => voice.stop();
  },
};
