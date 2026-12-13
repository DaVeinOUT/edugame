import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { startServer } from './server.mjs';
import { quiet } from './quiet.mjs';

let server, url, browser;
before(async () => {
  ({ server, url } = await startServer());
  browser = quiet(await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox', '--mute-audio'] }));
});
after(async () => { await browser?.close(); server?.close(); });

async function activity(kind) {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  const page = await context.newPage();
  // Les vraies activités s’exécutent dans le DOM, sans monter une deuxième leçon.
  await page.route('**/support-harness.html', route => route.fulfill({ contentType: 'text/html',
    body: '<!doctype html><html lang="fr"><meta charset="utf-8"><body><main id="stage"></main></body></html>' }));
  await page.goto(url + 'support-harness.html');
  await page.evaluate(async kind => {
    const { createSupportTrace } = await import('./js/core/support.js');
    const { buildCurriculum } = await import('./js/core/curriculum.js');
    const DATA = await import('./js/data/curriculum.js');
    const { runChoice } = await import('./js/activities/choice.js');
    const { runText } = await import('./js/activities/text.js');
    const { runBuild } = await import('./js/activities/build.js');
    const cur = buildCurriculum(DATA), support = createSupportTrace(); support.reset({ eventId: kind });
    const voice = { seq: () => Promise.resolve(), say: () => Promise.resolve(), sound: () => Promise.resolve(), stop() {} };
    const api = { cur, voice, stage: document.querySelector('#stage'), kaya: document.createElement('div'), rand: () => 0,
      alive: () => true, feedback() {}, waitContinue: () => Promise.resolve(),
      sfx: { correct() {}, wrong() {}, pop() {} },
      noteSupport: type => support.note(type),
      setReplay(fn) { window.__replay = fn; }, setHelp(fn) { window.__help = fn; },
      onAnswer(result) { window.__observation = { ...result, support: support.close() }; },
    };
    const word = cur.word('moto');
    let q;
    if (kind === 'build') {
      const slots = word.parsed.graphemes.map(g => ({ g: g.g, mute: g.mute }));
      window.__letters = slots.filter(s => !s.mute).map(s => s.g);
      q = { kind: 'build', word, slots, tiles: [...window.__letters, 'x'], prompt: ['Écris le mot.'], caption: 'Écris le mot.' };
      window.__activity = runBuild(q, api);
    } else if (kind === 'text') {
      q = { kind: 'adv', type: 'gap', text: 'Le chat ___.', prompt: ['Complète.'], answer: 'dort',
        options: [{ id: 'dort', text: 'dort' }, { id: 'mange', text: 'mange' }] };
      window.__activity = runText(q, api);
    } else {
      q = { kind: 'read', word, answer: 'moto', prompt: ['Lis le mot.'], caption: 'Lis le mot.',
        options: [{ id: 'moto', emoji: '🏍️', say: 'moto' }, { id: 'lune', emoji: '🌙', say: 'lune' }] };
      window.__activity = runChoice(q, api);
    }
  }, kind);
  return { context, page };
}

test('les écoutes optionnelles et la réécoute sont tracées sans transformer une réponse juste en aide', async () => {
  for (const kind of ['read', 'text']) {
    const { context, page } = await activity(kind);
    try {
      await page.getByRole('button', { name: `Écouter : ${kind === 'read' ? 'moto' : 'dort'}`, exact: true }).click();
      await page.evaluate(() => window.__replay());
      await page.locator(`.choice[data-id="${kind === 'read' ? 'moto' : 'dort'}"]`).click();
      const result = await page.evaluate(async () => { await window.__activity; return window.__observation; });
      assert.equal(result.outcome, 'ok');
      assert.deepEqual(result.support.methods, { 'option-audio': 1, 'instruction-replay': 1 });
    } finally { await context.close(); }
  }
});

test('l’aide explicite qui lit le mot garde son résultat guidé et sa nature audio', async () => {
  const { context, page } = await activity('read');
  try {
    await page.evaluate(() => window.__help());
    await page.locator('.choice[data-id="moto"]').click();
    const result = await page.evaluate(async () => { await window.__activity; return window.__observation; });
    assert.equal(result.outcome, 'help');
    assert.deepEqual(result.support.methods, { 'explicit-help': 1, 'text-audio': 1 });
  } finally { await context.close(); }
});

test('le guidage automatique après deux erreurs de construction est observé sans réécrire le résultat', async () => {
  const { context, page } = await activity('build');
  try {
    await page.locator('.gtile[data-g="x"]').click(); await page.locator('.gtile[data-g="x"]').click();
    const letters = await page.evaluate(() => window.__letters);
    for (const letter of letters) await page.locator(`.gtile[data-g="${letter}"]:not(.used)`).first().click();
    const result = await page.evaluate(async () => { await window.__activity; return window.__observation; });
    assert.equal(result.outcome, 'ko', 'les conditions de résultat historiques restent identiques');
    assert.deepEqual(result.support.methods, { 'construction-hint': 1 });
  } finally { await context.close(); }
});

test('écoute dans la leçon : deux réécoutes, aide et réponses identifiables sans émojis', async () => {
  const context = await browser.newContext({ viewport: { width: 685, height: 702 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.goto(url);
    await page.evaluate(() => {
      const id = 'picons001', createdAt = Date.now();
      localStorage.setItem('educa2:device', JSON.stringify({ schema: 2, createdAt, activeId: id, order: [id] }));
      localStorage.setItem('educa2:p:' + id, JSON.stringify({ id, createdAt, path: { open: 0 } }));
    });
    await page.reload();
    await page.click('.btn-play');
    await page.click("text=C'est parti");
    await page.waitForSelector('.choice.yesno');
    for (const name of ['Réécouter', 'Réécouter la consigne', 'Aide de Kaya', 'oui', 'non']) {
      const button = page.getByRole('button', { name, exact: true });
      assert.ok(await button.locator('[aria-hidden="true"] svg').isVisible(), name);
      if (name.startsWith('Réécouter')) await button.click();
    }
    assert.deepEqual(await page.locator('.choice.yesno').allInnerTexts(), ['Oui', 'Non']);
    assert.doesNotMatch(await page.innerText('.screen-lesson'), /\p{Emoji_Presentation}|\uFE0F/u);
    const caption = page.getByRole('button', { name: /^Réécouter le sous-titre/ });
    for (const [width, height] of [[685, 702], [320, 640]]) {
      await page.setViewportSize({ width, height });
      await page.getByRole('button', { name: 'Réécouter la consigne', exact: true }).click();
      // L'émulation peut répondre avant la mise en page du nouveau format.
      await page.waitForFunction(([w, h]) => innerWidth === w && innerHeight === h, [width, height]);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const bottom = await page.$eval('.stage-actions', el => el.getBoundingClientRect().bottom);
      assert.ok(bottom <= height - 66, 'espace pour la consigne en bas de l’écran');
      const box = await caption.boundingBox();
      assert.ok(box && box.y > bottom && box.y + box.height <= height);
      assert.ok(box.x >= 15 && box.x + box.width <= width - 15);
    }
    const long = 'Lis la phrase à ton rythme. '.repeat(8).trim();
    await page.evaluate(async instruction => {
      const { voice } = await import('./js/services/voice.js');
      voice.say(instruction);
    }, long);
    await caption.focus();
    await page.keyboard.press('End');
    assert.ok(await page.$eval('.caption-replay', el => el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1));
    assert.ok((await caption.boundingBox()).y > await page.$eval('.stage-actions', el => el.getBoundingClientRect().bottom));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.caption-replay').scrollTop === 0);
    assert.equal(await page.textContent('.caption-text'), long);
    await page.getByRole('button', { name: 'oui', exact: true }).click();
    await page.waitForSelector('.choice.yesno:disabled');
    assert.ok(await page.$eval('.dots .ok, .dots .ko', dot =>
      getComputedStyle(dot).backgroundColor !== getComputedStyle(dot.parentElement.lastElementChild).backgroundColor));
  } finally { await context.close(); }
});

test('scènes de lecture : objets, animaux répétés et identifiants de réponse sont conservés', async () => {
  const { context, page } = await activity('read');
  try {
    await page.addStyleTag({ url: url + 'css/app.css' });
    await page.setViewportSize({ width: 320, height: 640 });
    const scenes = await page.evaluate(async () => {
      const { buildCurriculum } = await import('./js/core/curriculum.js');
      const { makeQuestion } = await import('./js/core/questions.js');
      const { choiceGrid } = await import('./js/activities/common.js');
      const cur = buildCurriculum(await import('./js/data/curriculum.js'));
      const stage = document.querySelector('#stage');
      const result = [];
      for (const s of cur.sentences) {
        const q = makeQuestion({ kind: 'sentence', step: 65, id: s.id }, cur);
        const grid = choiceGrid(q.options, { kind: 'pair' });
        stage.replaceChildren(grid.el);
        await Promise.all([...stage.querySelectorAll('img')].map(img => img.decode()));
        const names = grid.buttons.map(b => b.getAttribute('aria-label'));
        if (names.some(name => /\p{Extended_Pictographic}/u.test(name)) || stage.querySelector('.pic-missing')) throw Error(s.text);
        if (grid.buttons.some(b => b.scrollWidth > b.clientWidth)) throw Error('Débordement : ' + s.text);
        const correct = grid.buttons.find(b => b.dataset.id === s.pic);
        correct.click();
        result.push([(await grid.chosen).id === q.answer, correct.getAttribute('aria-label'), correct.querySelectorAll('img, svg').length]);
      }
      return result;
    });
    assert.ok(scenes.every(([ok, label, count]) => ok && label && count >= 2));
    assert.ok(scenes.some(([, label, count]) => label === 'chat, chat, dodo' && count === 3));
  } finally { await context.close(); }
});

test('image absente : le mot à construire reste masqué et la réécoute reste disponible', async () => {
  const { context, page } = await activity('build');
  try {
    // Laisser finir le premier chargement : sinon le blocage peut l’interrompre
    // et le repli apparaît avant que l’image ne soit forcée en échec.
    await page.waitForFunction(() => document.querySelector('.prompt-card img')?.complete);
    await page.route('**/assets/mots/**', route => route.abort());
    await page.$eval('.prompt-card img', el => { el.src += '?indisponible'; });
    await page.waitForSelector('.prompt-card .pic-missing');
    assert.doesNotMatch(await page.innerText('.prompt-card'), /moto|\p{Emoji_Presentation}/u);
    await page.getByRole('button', { name: 'Réécouter le mot' }).click();
    assert.ok(await page.isVisible('.gtile'));
  } finally { await context.close(); }
});
