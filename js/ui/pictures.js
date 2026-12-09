/* ============================================================
   UI/PICTURES.JS — Images des mots et des avatars (direction « Tanière »)
   L'image prend la taille de la police de son conteneur (1.25em), comme
   l'émoji qu'elle remplace. Décorative : le nom vient du bouton ou du
   texte voisin. Sans image, ou si le fichier ne se charge pas, l'émoji
   reste affiché.
   ============================================================ */

import { h } from './dom.js';
import { WORD_ART, AVATAR_ART } from '../data/pictures.js';

function picture(src, fallback, cls) {
  const img = h('img', { src, alt: '', width: 256, height: 256, decoding: 'async', draggable: 'false' });
  const box = h('span', { class: `pic ${cls}`.trim(), 'aria-hidden': 'true' }, h('span', { class: 'pic-fallback' }, fallback || ''), img);
  img.addEventListener('error', () => box.classList.add('pic-failed'));
  return box;
}

/** Image d'un mot du parcours ({ text, emoji }). */
export function wordPic(word, cls = '') {
  const src = word && WORD_ART[word.text];
  return src ? picture(src, word.emoji, cls) : h('span', { class: `pic-emoji ${cls}`.trim(), 'aria-hidden': 'true' }, word?.emoji || '');
}

/** Image de l'animal choisi par l'enfant (identifiant = émoji enregistré dans le profil). */
export function avatarPic(emoji, cls = '') {
  const src = AVATAR_ART[emoji];
  return src ? picture(src, emoji, cls) : h('span', { class: `pic-emoji ${cls}`.trim(), 'aria-hidden': 'true' }, emoji);
}
