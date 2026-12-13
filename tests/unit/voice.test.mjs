import { test } from 'node:test';
import assert from 'node:assert/strict';

test('une ancienne préférence distante ne contourne jamais la voix locale', async () => {
  const remote = { name: 'Google français', lang: 'fr-FR', localService: false };
  const local = { name: 'Audrey', lang: 'fr-FR', localService: true };
  let voices = [remote, local];
  globalThis.speechSynthesis = { getVoices: () => voices, cancel() {} };
  const { voice } = await import('../../js/services/voice.js?local-policy');
  voice.configure({ preferred: remote.name });
  assert.equal(voice.current(), local.name);
  assert.deepEqual(voice.choices(), [local]);
  voices = [remote];
  voice.configure({ preferred: remote.name });
  assert.equal(voice.current(), null);
  assert.equal(voice.status, 'novoice');
  voices = [];
  voice.configure({ preferred: null });
  assert.equal(voice.current(), null, 'aucune ancienne voix ne subsiste');
  delete globalThis.speechSynthesis;
});

test('la bouche suit la lecture effective et s’arrête avec la voix', async () => {
  const local = { name: 'Audrey', lang: 'fr-FR', localService: true };
  let utterance;
  globalThis.speechSynthesis = { getVoices: () => [local], cancel() {}, speak(u) { utterance = u; } };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const { voice } = await import('../../js/services/voice.js?playback');
  voice.configure({ preferred: local.name });
  const states = [];
  const off = voice.onPlayback(v => states.push(v));
  const pending = voice.say('Bonjour', { interrupt: false });
  assert.ok(!states.includes(true), 'un sous-titre seul ne fait pas parler Kaya');
  utterance.onstart();
  assert.equal(states.at(-1), true);
  voice.stop();
  await pending;
  assert.equal(states.at(-1), false);
  utterance.onstart();
  assert.equal(states.at(-1), false, 'un démarrage tardif est ignoré');
  off();
  delete globalThis.speechSynthesis;
  delete globalThis.SpeechSynthesisUtterance;
});

test('Chez Kaya : un enregistrement tardif ou absent ne démarre pas de parole de secours', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const starts = [];
  let audio;
  globalThis.Audio = class {
    constructor() { audio = this; }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  t.after(() => { delete globalThis.Audio; });
  const { voice } = await import('../../js/services/voice.js?den');
  voice.setWordFiles({ lama: 'lama', moto: 'moto' });
  assert.equal(await voice.recordedWord('inconnu'), false);
  const late = voice.recordedWord('lama', () => starts.push('lama'));
  const delayed = audio.onplaying;
  t.mock.timers.tick(4100);
  assert.equal(await late, false);
  assert.equal(audio.paused, true);
  delayed();
  assert.deepEqual(starts, []);
  const requested = voice.recordedWord('moto', () => starts.push('moto'));
  assert.equal(audio.src, 'audio/mots/moto.mp3');
  audio.onplaying();
  assert.deepEqual(starts, ['moto']);
  voice.stop();
  assert.equal(await requested, null);
  const missing = voice.recordedWord('lama');
  audio.onerror();
  assert.equal(await missing, false);
});
