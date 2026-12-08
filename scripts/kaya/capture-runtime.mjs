/* Reproducible proofs on an isolated fictional profile, never on a child's data. */
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { startServer } from '../../tests/e2e/server.mjs';
const out = resolve(process.argv[2] || 'docs/verification/2026-12-08/kaya-v3/runtime');
await mkdir(out, { recursive: true });
const { server, url } = await startServer();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--no-sandbox', '--mute-audio', '--enable-unsafe-swiftshader'] });
try {
  // KAYA_NO_VIDEO=1 : images seulement, quand le binaire vidéo de Playwright n'est pas installé.
  const withVideo = !process.env.KAYA_NO_VIDEO;
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    ...(withVideo ? { recordVideo: { dir: out, size: { width: 390, height: 844 } } } : {}) });
  const page = await context.newPage(); const errors = [], timeline = [];
  const startedAt = Date.now();
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto(url); await page.waitForSelector('.pick');
  await page.evaluate(async () => {
    const { newProfile, emptyDevice } = await import('./js/core/schema.js');
    const p = newProfile({ name: 'Léa', avatar: '🦊' });
    localStorage.setItem('educa2:device', JSON.stringify({ ...emptyDevice(), order: [p.id], activeId: p.id, muted: true }));
    localStorage.setItem(`educa2:p:${p.id}`, JSON.stringify(p));
  });
  await page.reload(); await page.waitForSelector('[data-model="gltf"]');
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/accueil.png`, fullPage: true });
  const capture = async (name, trigger) => {
    await page.waitForTimeout(450);
    const data = await page.$eval('[data-kaya-companion]', el => ({ state: el.dataset.state, ...el.querySelector('canvas').dataset,
      rig: el.querySelector('canvas')._kayaInspect() }));
    timeline.push({ name, trigger, secondsSincePage: (Date.now() - startedAt) / 1000, ...data });
    await page.screenshot({ path: `${out}/${name}.png` });
    await page.waitForTimeout(name === 'salut' || name === 'celebration' || name === 'encouragement' ? 2100 : 850);
  };
  await page.getByRole('button', { name: 'Saluer Kaya', exact: true }).click();
  await capture('salut', 'bouton réel Saluer Kaya');
  for (const [name, event] of [['ecoute', 'attentive'], ['parole', 'speech-start'], ['aide', 'help'], ['encouragement', 'encourage'], ['celebration', 'success']]) {
    await page.evaluate(async event => {
      const { companionEvent } = await import('./js/ui/kaya.js');
      const el = document.querySelector('[data-kaya-companion]');
      companionEvent(el, 'speech-end'); companionEvent(el, 'attentive'); companionEvent(el, event, ['success', 'encourage'].includes(event) ? 2600 : undefined);
    }, event);
    await capture(name, `événement explicite ${event} pour démontrer le clip, sans réponse évaluée`);
  }
  await page.locator('.kaya-options summary').click();
  await page.getByRole('button', { name: 'Repos', exact: true }).click();
  await capture('repos', 'bouton réel Repos');
  await page.getByRole('button', { name: 'Réveiller Kaya', exact: true }).click();
  // Rapid real controls reproduce the interrupted blend case, sampled in the running game.
  const transitions = [];
  const sample = async trigger => {
    const rig = await page.$eval('[data-kaya-canvas]', c => c._kayaInspect());
    const total = Object.values(rig.weights).reduce((sum, weight) => sum + weight, 0);
    if (Math.abs(total - 1) > .0001) throw new Error(`Unnormalised animation blend: ${total}`);
    transitions.push({ trigger, secondsSincePage: (Date.now() - startedAt) / 1000, rig });
  };
  await page.getByRole('button', { name: 'Saluer Kaya', exact: true }).click();
  await page.waitForTimeout(100); await sample('salut avant interruption');
  await page.getByRole('button', { name: 'Repos', exact: true }).click();
  for (let i = 0; i < 3; i++) { await page.waitForTimeout(45); await sample('fondu vers repos'); }
  await page.getByRole('button', { name: 'Réveiller Kaya', exact: true }).click();
  for (let i = 0; i < 8; i++) { await page.waitForTimeout(45); await sample('fondu interrompu vers réveil'); }
  await page.locator('.kaya-options summary').click();
  // Actual lesson navigation, with compact companion in the reserved top bar.
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('educa2:device')); d.muted = false; localStorage.setItem('educa2:device', JSON.stringify(d)); });
  await page.reload(); await page.waitForSelector('[data-model="gltf"]');
  await page.click('.btn-play'); await page.waitForSelector('.intro-card');
  await page.click('text=C\'est parti'); await page.locator('.choice:not([disabled])').first().click();
  await page.waitForSelector('.dots i.ok, .dots i.ko');
  await page.screenshot({ path: `${out}/exercice.png`, fullPage: true });
  const video = withVideo ? page.video() : null; await context.close();
  if (video) {
    await video.saveAs(`${out}/animations-parcours.webm`);
    const originalVideo = await video.path();
    if (originalVideo !== `${out}/animations-parcours.webm`) await rm(originalVideo);
  }
  const assetHash = createHash('sha256').update(await readFile(new URL('../../assets/kaya/kaya-production-v3.glb', import.meta.url))).digest('hex');
  await writeFile(`${out}/proof.json`, JSON.stringify({ assetHash, viewport: '390×844', browser: await browser.version(),
    timeline, transitions, errors, note: 'Les réactions techniques et les actions réelles sont distinguées dans timeline. Transitions échantillonnées après contrôles réels.' }, null, 2));
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`Captures et vidéo écrites dans ${out}`);
} finally { await browser.close(); server.close(); }
