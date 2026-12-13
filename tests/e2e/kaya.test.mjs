import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { startServer } from './server.mjs';
import { quiet } from './quiet.mjs';

const ROOT = fileURLToPath(new URL('../..', import.meta.url));
let server, url, browser;
before(async () => {
  ({ server, url } = await startServer(ROOT));
  // Software WebGL allows an actual GPU pipeline in headless CI, not a canvas mock.
  browser = quiet(await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--no-sandbox', '--mute-audio', '--enable-unsafe-swiftshader'] }));
});
after(async () => { await browser?.close(); server?.close(); });

async function hub({ siblings = false, screenReader = true, reduced = false, profileReduced = false, missing = false, webgl = true, canvas2d = true, broken = false, decode = false, delay = false, sw = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    serviceWorkers: sw ? 'allow' : 'block', reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await context.addInitScript(({ webgl, canvas2d, decode }) => {
    if (decode) window.createImageBitmap = () => Promise.reject(new Error("Image decoding refused"));
    const pending = new Set(); const request = window.requestAnimationFrame.bind(window); const cancel = window.cancelAnimationFrame.bind(window);
    window.requestAnimationFrame = fn => { const id = request(t => { pending.delete(id); fn(t); }); pending.add(id); return id; };
    window.cancelAnimationFrame = id => { pending.delete(id); cancel(id); };
    window.__pendingFrames = () => pending.size;
    const get = HTMLCanvasElement.prototype.getContext; window.__createdWebglContexts = [];
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if ((!webgl && type.startsWith('webgl')) || (!canvas2d && type === '2d')) return null;
      const context = get.call(this, type, ...args);
      if (type.startsWith('webgl') && context && !window.__createdWebglContexts.includes(context)) window.__createdWebglContexts.push(context);
      return context;
    };
  }, { webgl, canvas2d, decode });
  const page = await context.newPage();
  let releaseModel, started;
  const hold = new Promise(resolve => { releaseModel = resolve; });
  const modelStarted = new Promise(resolve => { started = resolve; });
  if (delay) await page.route('**/assets/kaya/*.glb', async route => {
    started(); await hold;
    try { await route.continue(); } catch { /* la page a pu annuler la demande */ }
  });
  if (missing) await page.route('**/js/ui/kaya-3d.js', route => route.abort());
  if (broken) await page.route('**/assets/kaya/*.glb', route => route.fulfill({ status: 200, body: 'invalid GLB' }));
  await page.goto(url);
  await page.evaluate(({ profileReduced, screenReader, siblings }) => {
    const at = Date.now(), id = 'pkaya001';
    localStorage.setItem('educa2:device', JSON.stringify({ schema: 2, createdAt: at, muted: false, activeId: id, order: siblings ? [id, 'pkaya002'] : [id] }));
    localStorage.setItem(`educa2:p:${id}`, JSON.stringify({ id, createdAt: at, name: 'Léa', avatar: '🦊', age: '7-9', universe: 'jungle',
      cards: [], stats: { answers: 11 }, path: { open: 0, stars: {} }, comfort: { screenReader, reducedMotion: profileReduced } }));
    if (siblings) localStorage.setItem('educa2:p:pkaya002', JSON.stringify({
      id: 'pkaya002', createdAt: at, name: 'Noé', avatar: '🐢', comfort: { screenReader: true },
    }));
  }, { profileReduced, screenReader, siblings });
  await page.reload(); await page.waitForSelector(siblings ? '.who' : '.btn-play');
  return { page, context, releaseModel, modelStarted };
}

test('Kaya : vrai maillage WebGL dans le parcours, une seule scène et réactions aux réponses', async () => {
  const { page, context } = await hub();
  try {
    await page.waitForSelector('.kaya[data-renderer="3d"] canvas');
    const rendered = await page.evaluate(async () => {
      const { companionEvent } = await import('./js/ui/kaya.js');
      const el = document.querySelector('[data-kaya-companion]'); companionEvent(el, 'attentive');
      const canvas = el.querySelector('canvas'), gl = canvas.getContext('webgl2');
      const pixel = new Uint8Array(4); gl.readPixels(canvas.width / 2, canvas.height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return { version: gl.getParameter(gl.VERSION), pixel: [...pixel], width: canvas.width, hidden: canvas.getAttribute('aria-hidden') };
    });
    assert.match(rendered.version, /WebGL 2/); assert.ok(rendered.pixel[3] > 0, 'un fragment du maillage est réellement dessiné');
    assert.ok(rendered.width <= 512); assert.equal(rendered.hidden, 'true');
    await page.setViewportSize({ width: 390, height: 360 });
    // Faire sortir Kaya de l'écran quelle que soit la mise en page : place temporaire sous le contenu, puis défilement.
    await page.evaluate(() => { document.body.style.paddingBottom = '3000px'; scrollTo(0, document.documentElement.scrollHeight); });
    await page.waitForFunction(() => document.querySelector('[data-kaya-companion]')?.dataset.state === 'paused');
    await page.waitForFunction(() => window.__pendingFrames() === 0);
    await page.evaluate(() => { document.body.style.paddingBottom = ''; scrollTo(0, 0); }); await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForFunction(() => document.querySelector('[data-kaya-companion]')?.dataset.state !== 'paused');
    // Exercise the visibility handler without claiming a physical background-app test.
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForFunction(() => document.querySelector('[data-kaya-companion]')?.dataset.state === 'paused' && window.__pendingFrames() === 0);
    await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
    await page.waitForFunction(() => document.querySelector('[data-kaya-companion]')?.dataset.state !== 'paused');
    await page.click('.btn-play'); await page.click('text=C\'est parti');
    await page.waitForSelector('.lesson-top .kaya[data-renderer="3d"]');
    assert.equal(await page.locator('[data-kaya-canvas]').count(), 1);
    const overlap = await page.evaluate(() => {
      const kaya = document.querySelector('.lesson-top .kaya').getBoundingClientRect(), stage = document.querySelector('.stage').getBoundingClientRect();
      return kaya.bottom > stage.top;
    });
    assert.equal(overlap, false, 'le compagnon occupe sa zone au-dessus de l’exercice');
    await page.locator('.choice:not([disabled])').first().click();
    assert.ok(['celebrating', 'encouraging', 'attentive', 'speaking'].includes(await page.getAttribute('.lesson-top .kaya', 'data-state')));
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('educa2:p:pkaya001')).stats.answers === 12);
    const answers = await page.evaluate(() => JSON.parse(localStorage.getItem('educa2:p:pkaya001')).stats.answers);
    assert.equal(answers, 12);
    await page.getByRole('button', { name: 'Arrêter', exact: true }).click(); await page.waitForSelector('.btn-play');
    for (let i = 0; i < 3; i++) {
      await page.click('.tile:has-text("Mes cartes")'); await page.waitForSelector('.collection');
      assert.equal(await page.locator('[data-kaya-canvas]').count(), 0);
      await page.waitForFunction(() => window.__pendingFrames() === 0);
      await page.getByRole('button', { name: 'Retour', exact: true }).click(); await page.waitForSelector('.btn-play');
      await page.waitForSelector('.kaya[data-renderer="3d"] canvas'); assert.equal(await page.locator('[data-kaya-canvas]').count(), 1);
    }
  } finally { await context.close(); }
});

test('Kaya : réduction système/profil et masquage arrêtent les boucles, le clavier reste utilisable', async () => {
  for (const settings of [{ reduced: true }, { profileReduced: true }]) {
    const { page, context } = await hub(settings);
    try {
      await page.waitForSelector('.kaya[data-renderer="3d"] canvas');
      await page.waitForFunction(() => window.__pendingFrames() === 0);
      assert.equal(await page.$eval('.kaya .kf-body', el => getComputedStyle(el).animationName), 'none');
      await page.locator('.kaya-options summary').focus(); await page.keyboard.press('Enter');
      await page.getByRole('button', { name: 'Masquer Kaya', exact: true }).focus(); await page.keyboard.press('Enter');
      assert.equal(await page.getAttribute('[data-kaya-companion]', 'data-state'), 'hidden');
      assert.equal(await page.locator('.kaya-visual').first().isVisible(), false);
      await page.waitForFunction(() => window.__pendingFrames() === 0);
      await page.keyboard.press('Enter'); assert.notEqual(await page.getAttribute('[data-kaya-companion]', 'data-state'), 'hidden');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    } finally { await context.close(); }
  }
});

test('Kaya : modèle/module absent, WebGL refusé et contexte perdu conservent le jeu et le secours entier', async () => {
  for (const settings of [{ missing: true }, { broken: true }, { decode: true }, { webgl: false }, {}]) {
    const { page, context } = await hub(settings);
    try {
      if (!settings.missing && !settings.broken && !settings.decode && settings.webgl !== false) {
        await page.waitForSelector('.kaya[data-renderer="3d"] canvas');
        await page.$eval('[data-kaya-canvas]', canvas => canvas.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
      }
      await page.waitForSelector('.kaya[data-renderer="fallback"] .kf-tail');
      await page.waitForFunction(() => document.querySelector('[data-kaya-companion]')?.dataset.renderer === 'fallback' && !document.querySelector('[data-kaya-canvas]'));
      if (settings.broken || settings.decode) assert.equal(await page.evaluate(() => window.__createdWebglContexts.length), 0, 'pas de contexte GPU en attente d’un modèle défectueux');
      assert.ok(await page.locator('.kaya .kf-paw').count());
      await page.click('.btn-play'); await page.waitForSelector('.intro-card');
      assert.ok(await page.getByRole('button', { name: 'C\'est parti ! ▶', exact: true }).isVisible());
    } finally { await context.close(); }
  }
});


test('Kaya : le vrai salut anime un os et le repos réduit neutralise le fondu', async () => {
  const { page, context } = await hub();
  try {
    await page.waitForSelector('[data-model="gltf"]');
    await page.getByRole('button', { name: 'Saluer Kaya', exact: true }).click();
    await page.waitForTimeout(250);
    const first = await page.$eval('[data-kaya-canvas]', c => c._kayaInspect());
    await page.waitForTimeout(400);
    const second = await page.$eval('[data-kaya-canvas]', c => c._kayaInspect());
    assert.equal(first.clip, 'greeting');
    assert.equal(Object.keys(first.bones).length, 16);
    const paw = Object.keys(first.bones).find(name => /upperarm.*R/.test(name));
    assert.ok(paw); assert.notDeepEqual(first.bones[paw], second.bones[paw], 'la patte du skin change réellement de pose');
    await page.locator('.kaya-options summary').click();
    await page.getByRole('button', { name: 'Repos', exact: true }).click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => window.__pendingFrames() === 0);
    const rest = await page.$eval('[data-kaya-canvas]', c => c._kayaInspect());
    assert.equal(rest.clip, 'resting'); assert.equal(rest.weights.resting, 1);
    for (const [name, weight] of Object.entries(rest.weights)) if (name !== 'resting') assert.equal(weight, 0);
    const lids = Object.entries(rest.morphs).filter(([name]) => /^Eyelid_[LR]$/.test(name));
    assert.equal(lids.length, 2);
    assert.ok(lids.every(([, morph]) => morph.Blink > .8), 'les deux paupières utilisent leur pose de repos');
  } finally { await context.close(); }
});

test('Kaya : masquer pendant le chargement annule la création GPU et permet une reprise', async () => {
  const { page, context, modelStarted, releaseModel } = await hub({ delay: true });
  try {
    await modelStarted;
    await page.locator('.kaya-options summary').click();
    await page.getByRole('button', { name: 'Masquer Kaya', exact: true }).click();
    releaseModel();
    await page.waitForTimeout(250);
    assert.equal(await page.locator('[data-kaya-canvas]').count(), 0);
    assert.equal(await page.evaluate(() => window.__createdWebglContexts.length), 0);
    await page.getByRole('button', { name: 'Afficher Kaya', exact: true }).click();
    await page.waitForSelector('[data-model="gltf"]');
  } finally { releaseModel(); await context.close(); }
});

test('Kaya : options repliées, navigation clavier et retour du focus par Échap', async () => {
  const { page, context } = await hub({ reduced: true });
  try {
    await page.waitForSelector('[data-model="gltf"]');
    const summary = page.locator('.kaya-options summary');
    assert.equal(await summary.innerText(), 'Options de Kaya');
    assert.ok(await summary.evaluate(el => el.offsetHeight >= 44 && el.scrollWidth <= el.clientWidth));
    assert.equal(await page.getByRole('button', { name: 'Repos', exact: true }).isVisible(), false);
    await summary.focus(); await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    assert.equal(await page.getByRole('button', { name: 'Masquer Kaya', exact: true }).evaluate(el => el === document.activeElement), true);
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    assert.equal(await page.getByRole('button', { name: 'Calmer les gestes' }).getAttribute('aria-pressed'), 'true');
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    assert.equal(await page.getAttribute('[data-kaya-companion]', 'data-state'), 'resting');
    await page.keyboard.press('Escape');
    assert.equal(await summary.evaluate(el => el === document.activeElement && !el.parentElement.open), true);
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Réveiller Kaya', exact: true }).click();
    assert.notEqual(await page.getAttribute('[data-kaya-companion]', 'data-state'), 'resting');
    await page.keyboard.press('Escape');
    await page.click('.btn-play'); await page.click('text=C\'est parti');
    assert.equal(await page.locator('.kaya-options').count(), 0, 'les exercices gardent leur commande compacte');
    await page.mouse.move(0, 0);
    for (const name of ['Masquer Kaya', 'Afficher Kaya']) {
      const toggle = page.getByRole('button', { name, exact: true });
      assert.ok(await toggle.isVisible());
      assert.equal(await toggle.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
      assert.ok(await toggle.evaluate(el => el.offsetHeight >= 44 && el.scrollWidth <= el.clientWidth));
      await toggle.focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.isVisible('.lesson-top .kaya-visual'), name === 'Afficher Kaya');
    }
  } finally { await context.close(); }
});

async function observeDenAudio(page) {
  await page.evaluate(() => {
    window.denAudio = { words: [], speech: [], sounds: [] };
    if (window.speechSynthesis) speechSynthesis.speak = u => window.denAudio.speech.push(u.text);
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/audio/mots/')) window.denAudio.words.push(this.src.split('/').pop());
      return play.call(this);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const samples = this.buffer.getChannelData(0);
      if (samples.every(Number.isFinite) && samples.some(v => Math.abs(v) > .001)) {
        window.denAudio.sounds.push(Math.round(this.buffer.duration * 100));
      }
      return start.apply(this, args);
    };
  });
}

test('Chez Kaya : les trois niveaux, gestes et mots enregistrés restent disponibles hors ligne', async () => {
  const { page, context } = await hub({ sw: true, screenReader: false });
  try {
    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    await context.setOffline(true);
    await page.reload();
    await page.waitForSelector('.visit-kaya');
    await observeDenAudio(page);
    await page.click('.screen-hub .kaya-visual');
    await page.click('.visit-kaya');
    await page.waitForSelector('#kaya canvas[data-clip]');
    assert.equal(await page.locator('[data-kaya-canvas]').count(), 1);
    const action = id => page.click('[data-action=' + id + ']');
    const level = n => page.click('.den-levels [data-level="' + n + '"]');
    await level(1);
    await action('ear');
    await action('side');
    assert.equal(await page.getAttribute('[data-action=side]', 'aria-pressed'), 'true');
    await action('watch');
    await page.waitForSelector('#surprise img[src$="ballon.webp"]');
    await action('rest');
    await level(2);
    await action('pet');
    await action('play');
    await action('sleep');
    await page.waitForSelector('main.night');
    await page.click('#kaya');
    assert.equal(await page.locator('main.night').count(), 0);
    await level(3);
    await page.click('[data-card=m]');
    await action('pet');
    await action('return');
    assert.match(await page.textContent('#den-caption'), /moto/);
    const audio = await page.evaluate(() => window.denAudio);
    assert.deepEqual(audio.words, ['moto.mp3']);
    assert.deepEqual(audio.sounds, [52, 39, 245, 44, 104, 52, 245, 245]);
    await page.click('#settings');
    await page.uncheck('#sounds');
    await page.keyboard.press('Escape');
    await action('wave');
    assert.equal(await page.isVisible('#repeat'), false);
    await action('read');
    await page.getByText('lama', { exact: true }).click();
    assert.match(await page.textContent('#den-caption'), /d’abord/);
    await page.click('#sound');
    await page.click('#sound');
    assert.deepEqual(await page.evaluate(() => window.denAudio.words), ['moto.mp3']);
    await page.click('#hear');
    await page.waitForSelector('#den-caption:has-text("entendu")');
    await page.getByText('lala', { exact: true }).click();
    await page.click('#repeat');
    await page.waitForSelector('#den-caption:has-text("entendu")');
    await page.getByText('lama', { exact: true }).click();
    await page.waitForSelector('#den-caption:has-text("trouvé")');
    assert.deepEqual(await page.evaluate(() => window.denAudio),
      { speech: [], sounds: audio.sounds, words: ['moto.mp3', 'lama.mp3', 'lama.mp3'] });
    await page.click('#back');
    await page.waitForSelector('.screen-hub');
    await page.reload();
    await page.click('.visit-kaya');
    await page.waitForSelector('[data-card=m][aria-pressed=true]');
    assert.match(await page.textContent('#den-caption'), /moto/);
    assert.equal(await page.isChecked('#sounds'), false);
    const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('educa2:p:pkaya001')));
    assert.equal(profile.comfort.kayaGame, 'pet');
    assert.equal(profile.stats.answers, 11);
    assert.deepEqual(profile.cards, []);
    assert.ok(profile.stats.seconds > 0);
    await page.click('#settings');
    await page.click('#clear');
    await page.keyboard.press('Escape');
    await page.goBack();
    await page.waitForSelector('.btn-play');
    assert.equal(await page.locator('#kaya').count(), 0);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('educa2:p:pkaya001')).comfort.kayaCard), '');
  } finally { await context.close(); }
});

test('Chez Kaya : repli, clavier, lecteur d’écran et arrêt de la scène en mode réduit', async () => {
  const { page, context } = await hub({ broken: true });
  try {
    await observeDenAudio(page);
    await page.click('.kaya-options summary');
    await page.click('.kaya-motion');
    await page.focus('.visit-kaya');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.screen-den.still #render:has-text("indisponible")');
    await page.waitForFunction(() => window.__pendingFrames() === 0);
    await page.click('#kaya');
    await page.waitForSelector('#fallback[src$="kaya-repos.png"]');
    assert.ok(await page.isDisabled('#sound'));
    await page.click('[data-action=read]');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#answers'), false);
    assert.equal(await page.textContent('#den-caption'), 'lama');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('#answers'), true);
    assert.doesNotMatch(await page.textContent('#den-caption'), /lama/);
    await page.keyboard.press('Escape');
    await page.click('[data-card=l]');
    assert.deepEqual(await page.evaluate(() => window.denAudio), { words: [], sounds: [], speech: [] });
    await page.click('#back');
    await page.waitForSelector('.btn-play');
    await page.waitForFunction(() => window.__pendingFrames() === 0);
  } finally { await context.close(); }
});

test('Chez Kaya : souvenirs distincts, perte du contexte 3D et retour dans la leçon', async () => {
  const { page, context } = await hub({ siblings: true });
  try {
    const visit = async name => {
      await page.locator('.who').filter({ hasText: name }).click();
      await page.click('.visit-kaya');
    };
    await visit('Léa');
    await page.waitForSelector('#kaya canvas');
    await page.$eval('#kaya canvas', c => c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await page.waitForSelector('#render:has-text("indisponible")');
    await page.click('[data-card=a]');
    await page.click('[data-action=play]');
    await page.click('.den-levels [data-level="2"]');
    await page.click('#back');
    await page.click('.hub-head .avatar');
    await visit('Noé');
    await page.waitForSelector('main[data-level="3"]');
    assert.equal(await page.locator('#cards [aria-pressed=true]').count(), 0);
    await page.click('[data-card=m]');
    await page.click('#back');
    await page.click('.hub-head .avatar');
    await visit('Léa');
    await page.waitForSelector('main[data-level="2"]');
    await page.click('.den-levels [data-level="3"]');
    await page.waitForSelector('[data-card=a][aria-pressed=true]');
    await page.click('#back');
    await page.click('.btn-play');
    await page.waitForSelector('.intro-card');
    assert.equal(await page.locator('#kaya').count(), 0);
    assert.ok(await page.locator('[data-kaya-canvas]').count() <= 1);
  } finally { await context.close(); }
});

test('Chez Kaya : le plafond quotidien couvre la tanière, y compris si un mot ne se charge pas', async () => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.route('**/audio/mots/lama.mp3', route => route.abort());
    await page.goto(url);
    await page.evaluate(async () => {
      const { localDay } = await import('./js/core/time.js');
      const id = 'pkayarest', createdAt = Date.now();
      localStorage.setItem('educa2:device', JSON.stringify({
        schema: 2, createdAt, activeId: id, order: [id], dailyMinutes: 1,
      }));
      localStorage.setItem('educa2:p:' + id, JSON.stringify({
        id, createdAt, name: 'Lou', stats: { seconds: 59, days: { [localDay()]: 59 } },
      }));
    });
    await page.reload();
    await page.waitForSelector('.visit-kaya');
    await observeDenAudio(page);
    await page.click('.visit-kaya');
    await page.click('[data-action=read]');
    await page.click('#hear');
    await page.waitForSelector('#den-caption:has-text("indisponible")');
    await page.getByText('lama', { exact: true }).click();
    assert.match(await page.textContent('#den-caption'), /d’abord/);
    await page.waitForSelector('.screen-hub .visit-kaya:disabled', { timeout: 10000 });
    assert.ok(await page.isDisabled('.btn-play'));
    assert.deepEqual(await page.evaluate(() => window.denAudio), { words: ['lama.mp3'], speech: [], sounds: [] });
  } finally { await context.close(); }
});
