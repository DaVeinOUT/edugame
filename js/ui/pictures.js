/* Illustrations locales. Le bouton ou le texte voisin porte le nom accessible. */
import { h } from './dom.js';
import { icon } from './icons.js';
import { WORD_ART, AVATAR_ART } from '../data/pictures.js';
import { AVATAR_NAMES } from '../core/schema.js';

function picture(src, fallback, cls) {
  const box = h('span', { class: `pic ${cls}`.trim(), 'aria-hidden': 'true' });
  const fail = () => box.replaceChildren(fallback ? h('span', { class: 'pic-fallback' }, fallback) : icon('question', 'pic-missing'));
  if (!src) fail();
  else {
    const img = h('img', { alt: '', width: 256, height: 256, decoding: 'async', draggable: 'false' });
    img.addEventListener('error', fail, { once: true });
    box.append(img);
    img.src = src;
  }
  return box;
}

// Décors et objets utilisés seulement dans les scènes des phrases.
const SCENE_ICONS = { 'ballon de foot': 'ball', repas: 'meal', pré: 'meadow' };

export function wordPic(word, cls = '') {
  const text = word?.text;
  if (SCENE_ICONS[text]) return icon(SCENE_ICONS[text], cls);
  // Le mot peut être la réponse à écrire. Ne jamais le révéler en cas de panne.
  return picture(WORD_ART[text], null, cls);
}

export function avatarPic(id, cls = '') {
  return picture(AVATAR_ART[id], AVATAR_NAMES[id], cls);
}
