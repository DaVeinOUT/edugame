#!/usr/bin/env node
/* ============================================================
   scripts/art/import-taniere.mjs — range les illustrations « Tanière »
   générées hors du jeu (docs/design/images-a-generer.md) dans assets/
   et régénère les manifestes js/data/card-art.js et js/data/pictures.js.

   Usage : CHROMIUM_PATH=… node scripts/art/import-taniere.mjs <dossier-reçu>
   Le dossier reçu contient lot-1-sons/, lot-2-exploits/, lot-3-diplomes/, lot-4-avatars/,
   lot-5-mots/ (PNG) et webp/640 + webp/160 (cartes déjà recadrées en 5:7).

   - Cartes : copie des WebP 640 × 896 et 160 × 224 fournis.
   - Mots et avatars : réduits à 256 × 256 (WebP, transparence conservée)
     par le navigateur, pour rester légers dans le cache hors ligne.
   Une image absente n'est pas une erreur : le jeu garde son émoji.
   ============================================================ */
import { readdir, mkdir, copyFile, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.resolve(process.argv[2] || '');
const SMALL = 256;
const exists = p => access(p).then(() => true, () => false);
if (!process.argv[2] || !(await exists(path.join(SRC, 'webp')))) {
  console.error('Usage : node scripts/art/import-taniere.mjs <dossier contenant lot-*/ et webp/>');
  process.exit(1);
}

const D = await import(path.join(ROOT, 'js/data/curriculum.js'));
const { buildCurriculum } = await import(path.join(ROOT, 'js/core/curriculum.js'));
const { AVATAR_NAMES } = await import(path.join(ROOT, 'js/core/schema.js'));
const cur = buildCurriculum(D);

/** Même règle que la liste des images : ASCII, minuscules, tirets. */
export const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const soundSlug = id => slug(id.replace(/é/g, 'e-aigu').replace(/è/g, 'e-grave'));
const EXPLOITS = ['r_first', 'r_streak', 'e_regular', 'e_perfect', 'e_persist', 'l_educa'];

await mkdir(path.join(ROOT, 'assets/cards'), { recursive: true });
await mkdir(path.join(ROOT, 'assets/mots'), { recursive: true });
await mkdir(path.join(ROOT, 'assets/avatars'), { recursive: true });

/* ---------- Cartes : sons, exploits et diplômes ---------- */
const cards = [];
const addCard = async (cardId, lot, received, description) => {
  const from640 = path.join(SRC, 'webp/640', lot, `${received}.webp`);
  const from160 = path.join(SRC, 'webp/160', lot, `${received}.webp`);
  if (!(await exists(from640)) || !(await exists(from160))) return;
  const base = cardId.startsWith('son-') ? `son-${soundSlug(cardId.slice(4))}` : cardId;
  await copyFile(from640, path.join(ROOT, `assets/cards/${base}-640.webp`));
  await copyFile(from160, path.join(ROOT, `assets/cards/${base}-160.webp`));
  cards.push({ cardId, base, description, source: `${lot}/${received}.png` });
};
for (const s of cur.steps) {
  const anchor = s.anchor ? `« ${s.anchor} »` : `le son « ${s.show} »`;
  await addCard(`son-${s.id}`, 'lot-1-sons', `son-${soundSlug(s.id)}`, `Illustration en pâte à modeler : ${anchor}.`);
}
const EXPLOIT_TEXT = {
  r_first: 'Kaya ouvre un grand livre lumineux dans sa tanière.',
  r_streak: 'Kaya saute sur cinq pierres où brillent de petites flammes.',
  e_regular: 'Kaya arrive le matin devant trois soleils peints sur des feuilles.',
  e_perfect: 'Kaya, fier, à côté d\'un bouclier rond orné d\'une feuille dorée.',
  e_persist: 'Kaya grimpe une grosse racine vers une petite fleur.',
  l_educa: 'Kaya tient une torche dorée devant une étagère de livres.',
};
for (const id of EXPLOITS) await addCard(id, 'lot-2-exploits', `exploit-${slug(id)}`, EXPLOIT_TEXT[id]);
const { LEVELS } = await import(path.join(ROOT, 'js/data/levels.js'));
for (const l of LEVELS) {
  await addCard(`diplome-${l.id}`, 'lot-3-diplomes', `diplome-${slug(l.id)}`, `Kaya contemple le parchemin du diplôme ${l.grade} sur une étagère de la tanière.`);
}

/* ---------- Mots et avatars : réduits par le navigateur ---------- */
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox', '--mute-audio', '--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.goto(`file://${SRC}/`);   // origine file:// : les PNG reçus se chargent dans le canevas
async function shrink(file, out) {
  const data = await page.evaluate(async ({ url, size }) => {
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    const blob = await new Promise(r => c.toBlob(r, 'image/webp', 0.82));
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let s = ''; for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s);
  }, { url: `file://${file}`, size: SMALL });
  await writeFile(out, Buffer.from(data, 'base64'));
}

const words = {};
const wordFiles = new Set(await readdir(path.join(SRC, 'lot-5-mots')).catch(() => []));
for (const w of cur.words) {
  const name = `mot-${slug(w.text)}`;
  if (words[w.text] || !wordFiles.has(`${name}.png`)) continue;
  await shrink(path.join(SRC, 'lot-5-mots', `${name}.png`), path.join(ROOT, `assets/mots/${name}.webp`));
  words[w.text] = `assets/mots/${name}.webp`;
}
const avatars = {};
const avatarFiles = new Set(await readdir(path.join(SRC, 'lot-4-avatars')).catch(() => []));
for (const [emoji, label] of Object.entries(AVATAR_NAMES)) {
  const name = `avatar-${slug(label.replace(/^(le |la |l')/, ''))}`;
  if (!avatarFiles.has(`${name}.png`)) continue;
  await shrink(path.join(SRC, 'lot-4-avatars', `${name}.png`), path.join(ROOT, `assets/avatars/${name}.webp`));
  avatars[emoji] = `assets/avatars/${name}.webp`;
}
await browser.close();

/* ---------- Manifestes ---------- */
const q = s => JSON.stringify(s).replace(/'/g, '\\\'').replace(/^"|"$/g, '\'');
const cardArt = `/* Illustrations statiques générées en amont : aucun service distant dans le jeu.
   Généré par scripts/art/import-taniere.mjs — ne pas éditer à la main.
   Direction « Tanière » : docs/design/images-a-generer.md ; provenance : docs/design/images-taniere/. */
export const CARD_ART = Object.freeze({
${cards.map(c => `  ${q(c.cardId)}: Object.freeze({
    image: 'assets/cards/${c.base}-640.webp', thumbnail: 'assets/cards/${c.base}-160.webp',
    width: 640, height: 896, thumbWidth: 160, thumbHeight: 224,
    description: ${q(c.description)},
    source: ${q(c.source)}, prompt: 'Tanière', version: 2,
  }),`).join('\n')}
});
`;
const pictures = `/* Images des mots et des avatars (256 × 256, WebP), servies localement.
   Généré par scripts/art/import-taniere.mjs — ne pas éditer à la main.
   Un mot ou un avatar absent garde son émoji. */
export const WORD_ART = Object.freeze({
${Object.entries(words).map(([k, v]) => `  ${q(k)}: '${v}',`).join('\n')}
});

export const AVATAR_ART = Object.freeze({
${Object.entries(avatars).map(([k, v]) => `  '${k}': '${v}',`).join('\n')}
});
`;
await writeFile(path.join(ROOT, 'js/data/card-art.js'), cardArt);
await writeFile(path.join(ROOT, 'js/data/pictures.js'), pictures);
console.log(`cartes : ${cards.length}, mots : ${Object.keys(words).length}/${new Set(cur.words.map(w => w.text)).size}, avatars : ${Object.keys(avatars).length}/16`);
