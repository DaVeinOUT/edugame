/* ============================================================
   UI/ICONS.JS — Petites icônes au trait de l'interface
   Remplacent les emojis dans les commandes de l'enfant : même
   rendu sur tous les appareils, couleur héritée du texte.
   Toujours décoratives (aria-hidden) : le bouton porte le nom.
   ============================================================ */

import { h } from './dom.js';

const PATHS = {
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3L5.5 5.5"/>',
  sound: '<path fill="currentColor" stroke="none" d="M2 10q0-2 2-2h3l4.3-3.7Q13 3 13 5v14q0 2-1.7.7L7 16H4q-2 0-2-2z"/><path d="M16.4 8.8a5 5 0 0 1 0 6.4M19.3 5.7a9.3 9.3 0 0 1 0 12.6"/>',
  help: '<path d="M9 17c0-4-4-4-4-8a7 7 0 0 1 14 0c0 4-4 4-4 8zM10 21h4M12 17v-6l-2-2m2 2 2-2"/>',
  check: '<path stroke-width="3" d="m5 12 4.5 4.5L19 7"/>',
  cross: '<path stroke-width="3" d="m6 6 12 12M6 18 18 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  pencil: '<path d="m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5"/>',
  repeat: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
  letters: '<path d="m2 19 5-14 5 14M4 14h6m11 5v-8"/><ellipse cx="17.5" cy="15" rx="3.5" ry="4"/>',
  tiles: '<rect x="3" y="12" width="9" height="9" rx="2"/><rect x="12" y="12" width="9" height="9" rx="2"/><rect x="7.5" y="3" width="9" height="9" rx="2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  flag: '<path d="M5 21V4c6-4 8 4 15 0v10c-7 4-9-4-15 0"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12.4 12 14m0 3v.1"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chat: '<path d="M4 16a9 8 0 1 1 5 3l-5 2zM9 11h6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2 6-6 2 2-6z"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v7"/>',
  ball: '<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="m12 8 4 3-1.5 4.5h-5L8 11z"/><path stroke-width="1.5" d="M12 2v6m-4 3L3 9m18 0-5 2m-6.5 4.5L6 20m8.5-4.5L18 20"/>',
  meal: '<circle cx="12" cy="12" r="5"/><path stroke-width="1.7" d="M2 4v5q1 2 3 0V4M3.5 10v10M22 4q-3 3-3 9h3m0-9v16"/>',
  meadow: '<path fill="#579766" stroke="#367842" stroke-width="1.4" d="M5 20Q5 14 2 10q5 1 7 5Q9 8 7 4q6 3 7 11 2-5 8-7-4 6-4 12z"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r=".9"/><circle cx="15" cy="15" r=".9"/><circle cx="15" cy="9" r=".9"/><circle cx="9" cy="15" r=".9"/>',
  path: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 17.2c5-1 2.5-6.5 8-9.4"/>',
  book: '<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z"/><path d="M12 6.5v13"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
};

/** @param {keyof typeof PATHS} name */
export function icon(name, cls = '') {
  return h('span', {
    class: `ui-icon ${cls}`.trim(), 'aria-hidden': 'true',
    html: `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" focusable="false">${PATHS[name]}</svg>`,
  });
}
