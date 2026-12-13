/* ============================================================
   SCREENS/INDEX.JS — Registre des écrans d'EDUCA v2
   Le routeur (js/ui/router.js) monte chaque écran par son nom.
   ============================================================ */

import { welcome } from './welcome.js';
import { profiles } from './profiles.js';
import { hub } from './hub.js';
import { path } from './path.js';
import { lesson } from './lesson.js';
import { collection } from './collection.js';
import { games } from './games.js';
import { trace } from './trace.js';
import { adult } from './adult.js';
import { placement } from './placement.js';
import { levels } from './levels.js';

import { den } from './den.js';

export const screens = { den, welcome, profiles, hub, path, lesson, collection, games, trace, adult, placement, levels };
