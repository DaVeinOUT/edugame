/* ============================================================
   UI/CAPTION.JS — Les sous-titres de Kaya
   Tout ce que dit Kaya s'affiche en bas de l'écran : utile en classe
   en mode silencieux, pour un enfant malentendant, ou sur un téléphone
   sans voix française. Toucher le sous-titre le fait répéter.
   ============================================================ */

import { kayaEl, companionEvent } from './kaya.js';
import { h } from './dom.js';
import { icon } from './icons.js';

/**
 * @param {HTMLElement} el conteneur #caption (vide)
 * @param {{ onCaption: Function, say: Function }} voice
 */
export function mountCaption(el, voice) {
  const mini = kayaEl({ size: 'tiny' });
  mini.setAttribute('aria-hidden', 'true');
  const text = h('span', { class: 'caption-text' });
  const replay = h('button', { type: 'button', class: 'caption-replay' },
    h('span', { class: 'sr-only' }, 'Réécouter le sous-titre : '), text);
  el.replaceChildren(mini, replay, icon('sound'));
  el.removeAttribute('aria-hidden');
  let timer = null;
  const keepVisible = () => {
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove('show'), Math.max(2600, text.textContent.length * 95));
  };
  voice.onCaption(t => {
    if (!t) return;
    text.textContent = t;
    replay.scrollTop = 0;
    el.classList.add('show');
    keepVisible();
  });
  // Laisser le temps de parcourir les consignes longues sans quitter le bouton.
  replay.addEventListener('scroll', keepVisible);
  replay.addEventListener('keydown', event => {
    if (replay.scrollHeight <= replay.clientHeight) return;
    const line = parseFloat(getComputedStyle(text).lineHeight);
    const delta = { ArrowDown: line, ArrowUp: -line, End: replay.scrollHeight, Home: -replay.scrollHeight }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    replay.scrollTop += delta;
  });
  voice.onPlayback?.(speaking => companionEvent(mini, speaking ? 'speech-start' : 'speech-end'));
  replay.addEventListener('click', () => {
    if (text.textContent) voice.say(text.textContent);
  });
}
