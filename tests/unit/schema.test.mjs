import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newProfile, sanitizeProfile, migrateLegacy, exportBundle, importBundle, mostAdvanced, mergeProfiles,
  emptyDevice, cleanName, SCHEMA_VERSION, DEFAULT_COMFORT,
} from '../../js/core/schema.js';
import { seededRandom } from '../../js/core/rng.js';

const NOW = Date.UTC(2026, 9, 12);

test('nouveau profil : valeurs par défaut sûres', () => {
  const p = newProfile({ name: 'Léa', age: '7-9', avatar: '🦊' }, NOW, seededRandom(1));
  assert.match(p.id, /^p[0-9a-z]{8}$/);
  assert.equal(p.name, 'Léa');
  assert.equal(p.avatar, '🦊');
  assert.equal(p.universe, 'jungle');
  assert.deepEqual(p.comfort, DEFAULT_COMFORT);
  assert.ok(p.elo.theta < 0);
});

test('valeurs inconnues remplacées, prénom nettoyé', () => {
  const p = newProfile({ name: '<b>Zoé</b>\u0007', age: '99', avatar: '💣' }, NOW);
  assert.equal(p.name, 'bZoé/b');
  assert.equal(p.age, '4-6');
  assert.equal(p.avatar, '🐯');
  assert.equal(cleanName('x'.repeat(40)).length, 20);
});

test('sanitizeProfile complète un profil abîmé et refuse le n\'importe quoi', () => {
  const p = sanitizeProfile({ id: 'pabc', name: 'Tom', comfort: { font: 'comic' }, cards: ['A', 3] }, NOW);
  assert.equal(p.comfort.font, DEFAULT_COMFORT.font);
  assert.deepEqual(p.cards, ['A']);
  assert.ok(p.elo && p.stats && p.path);
  assert.throws(() => sanitizeProfile(null), /invalide/);
  assert.throws(() => sanitizeProfile({ name: 'sans id' }), /invalide/);
});

test('un profil neuf traverse sanitizeProfile à l\'identique', () => {
  const p = newProfile({ name: 'Ana', age: '7-9' }, NOW, seededRandom(3));
  assert.deepEqual(sanitizeProfile(JSON.parse(JSON.stringify(p)), NOW), p);
});

test('sanitizeProfile borne les valeurs absurdes (un fichier abîmé ne bloque jamais le jeu)', () => {
  const p = sanitizeProfile({
    id: 'pbad',
    path: { open: 999, stars: { a: 7, b: 'x' }, tries: null, placed: 'oui', adv: { modules: { m1: { stars: 9, tries: -2 }, m2: 3 }, controles: { n3: true, n4: 'x' } } },
    stats: { sessions: -4, answers: 'beaucoup', days: null, confusions: { 'b/d': 2, x: null } },
    mem: { 'snd:a': { b: 42, due: 'demain', s: 3, k: 2 }, cassé: 5 },
    elo: { theta: 1e9, v: -1, peak: 1e9, history: [['2026-10-12', 900, -1], 'ligne'] },
    wallet: -10,
    comfort: { slowVoice: 'oui', font: { x: 1 } },
    firstTimes: { intro: true, objet: {} },
  }, NOW, { maxStep: 65 });
  assert.equal(p.path.open, 65, 'jamais au-delà de la dernière étape');
  assert.deepEqual(p.path.stars, { a: 3 });
  assert.equal(p.path.placed, false);
  assert.deepEqual(p.path.adv, { modules: { m1: { stars: 3, tries: 0 } }, controles: { n3: true } });
  assert.deepEqual([p.stats.sessions, p.stats.answers], [0, 0]);
  assert.deepEqual(p.stats.days, {});
  assert.deepEqual(p.stats.confusions, { 'b/d': 2 });
  assert.deepEqual(p.mem, { 'snd:a': { b: 5, due: 0, s: 3, k: 2, last: 0 } });
  assert.ok(p.elo.theta <= 8 && p.elo.v > 0 && p.elo.peak <= 2400);
  assert.equal(p.elo.history.length, 1);
  assert.equal(p.wallet, 0);
  assert.equal(p.comfort.slowVoice, false);
  assert.equal(p.comfort.font, DEFAULT_COMFORT.font);
  assert.deepEqual(p.firstTimes, { intro: true });
});

test('deux copies du même enfant : on garde celle qui a le plus travaillé', () => {
  const a = newProfile({ name: 'Léo' }, NOW, seededRandom(4));
  const b = { ...a, stats: { ...a.stats, answers: 40 }, path: { ...a.path, open: 3 } };
  assert.equal(mostAdvanced(a, b), b);
  assert.equal(mostAdvanced(b, a), b);
  assert.equal(mostAdvanced(a, { ...a }), a, 'à égalité, la copie déjà présente reste');
});

test('migration v1 : prénom, univers, cartes et confort sont conservés', () => {
  const m = migrateLegacy({
    educaProfile: { name: 'Sam', age: '7-9', universe: 'ocean', xp: 120, cards: ['A', 'r_first'], palier: 2 },
    educaLetterStats: { gamesPlayed: 3, letters: { A: { ok: 2, seen: 3 } } },
    educaComfort: { dyslexicFont: true, wideSpacing: true, softBg: true },
    educaVoiceName: 'Google français',
    educaMuted: '1',
  }, NOW);
  assert.equal(m.profile.name, 'Sam');
  assert.equal(m.profile.universe, 'ocean');
  assert.deepEqual(m.profile.cards, ['son-a', 'r_first'], 'la carte-lettre A devient la carte du son a');
  assert.equal(m.profile.comfort.font, 'opendyslexic');
  assert.equal(m.profile.comfort.spacing, 'xwide');
  assert.equal(m.profile.legacy.xp, 120);
  assert.equal(m.device.voice, 'Google français');
  assert.equal(m.device.muted, true);
  assert.equal(m.device.activeId, m.profile.id);
  assert.equal(migrateLegacy({}, NOW), null);
});

test('le prénom par défaut « Champion » de la v1 devient vide', () => {
  const m = migrateLegacy({ educaProfile: { name: 'Champion', age: '4-6' } }, NOW);
  assert.equal(m.profile.name, '');
});

test('export puis import : aller-retour sans perte', () => {
  const device = emptyDevice(NOW);
  const a = newProfile({ name: 'Ana' }, NOW);
  const b = newProfile({ name: 'Bo', age: '10-12' }, NOW);
  const file = JSON.parse(JSON.stringify(exportBundle(device, [a, b], NOW)));
  assert.equal(file.educa, SCHEMA_VERSION);
  const back = importBundle(file, NOW);
  assert.equal(back.profiles.length, 2);
  assert.deepEqual(back.profiles.map(p => p.name), ['Ana', 'Bo']);
});

test('import d\'un ancien export v1', () => {
  const back = importBundle({ educa: 1, profile: { name: 'Lou', age: '4-6', cards: ['B'] }, voice: 'Amélie' }, NOW);
  assert.equal(back.profiles[0].name, 'Lou');
  assert.deepEqual(back.profiles[0].cards, ['son-b']);
  assert.equal(back.device.voice, 'Amélie');
});

test('un fichier étranger est refusé avec un message clair', () => {
  assert.throws(() => importBundle('texte', NOW), /illisible/);
  assert.throws(() => importBundle({ educa: 99, profiles: [] }, NOW), /EDUCA/);
});

test('les réglages importés sont bornés et ne réintroduisent pas le PIN', () => {
  const back = importBundle({ educa: 2, profiles: [], device: {
    voice: { name: 'pas un nom' }, classStep: 1e9, dailyMinutes: -10, adultPin: { hash: 'secret' },
  } }, NOW, { maxStep: 65 });
  assert.deepEqual(back.device, { voice: null, classStep: 65, dailyMinutes: 0 });
  const huge = importBundle({ educa: 2, profiles: [], device: { dailyMinutes: 1e9 } }, NOW);
  assert.equal(huge.device.dailyMinutes, 240);
});

test('un fichier avec doublons d’identifiants ou trop de profils est refusé avant import', () => {
  const p = newProfile({ name: 'Ana' }, NOW);
  assert.throws(() => importBundle({ educa: 2, profiles: [p, p] }, NOW), /double/);
  assert.throws(() => importBundle({ educa: 2, profiles: new Array(1001).fill(p) }, NOW), /1000/);
});

test('64 repères ont une forme et une quantité distinctes, sans dépendre de la couleur', async () => {
  const { assignProfileBadges, badgeInfo } = await import('../../js/core/schema.js');
  const profiles = assignProfileBadges(Array.from({ length: 64 }, () => newProfile({ avatar: '🐯' }, NOW)));
  const infos = profiles.map(p => badgeInfo(p.badgeId));
  assert.equal(new Set(profiles.map(p => p.badgeId)).size, 64);
  assert.equal(new Set(infos.map(info => `${info.symbol}:${info.number}`)).size, 64);
  assert.ok(infos.every(info => info.number >= 1 && info.number <= 8 && info.name && info.label));
});

test('sanitizeDevice conserve un PIN valide et assainit types, liste, diagnostics et bornes', async () => {
  const { sanitizeDevice } = await import('../../js/core/schema.js');
  const adultPin = { salt: '0123456789abcdef', hash: 'a'.repeat(64) };
  const input = { ...emptyDevice(NOW), adultPin, order: ['p1', 'p1', '', 4, 'p2'], activeId: 'absent',
    muted: 'true', dailyMinutes: 1e9, classStep: 1e9, voice: { name: 'invalide' },
    errors: [null, 'erreur', { msg: 'x'.repeat(300), t: -2, where: 'w'.repeat(150) }] };
  const d = sanitizeDevice(input, NOW, { maxStep: 65 });
  assert.deepEqual(d.adultPin, adultPin);
  assert.deepEqual(d.order, ['p1', 'p2']);
  assert.equal(d.activeId, 'p1');
  assert.equal(d.muted, false);
  assert.equal(d.dailyMinutes, 240);
  assert.equal(d.classStep, 65);
  assert.equal(d.voice, null);
  assert.equal(d.errors.length, 1);
  assert.equal(d.errors[0].msg.length, 200);
  assert.equal(d.errors[0].where.length, 120);
  assert.equal(d.errors[0].t, 0);
  assert.deepEqual(input.order, ['p1', 'p1', '', 4, 'p2']);
  assert.deepEqual(sanitizeDevice(emptyDevice(NOW), NOW), emptyDevice(NOW));
  assert.equal(sanitizeDevice({ adultPin: { salt: 'bad', hash: 'a'.repeat(64) } }, NOW).adultPin, null);
  assert.equal(sanitizeDevice({ order: Array.from({ length: 10001 }, (_, i) => `p${i}`) }, NOW).order.length, 10000);
});

test('Chez Kaya : anciens profils, préférences importées et fusion locale', () => {
  const old = { id: 'pkaya0001', comfort: { font: 'nunito' }, cards: ['son-a'] };
  const migrated = sanitizeProfile(old, NOW);
  assert.deepEqual(migrated.comfort, { ...DEFAULT_COMFORT, font: 'nunito' });
  assert.deepEqual(migrated.cards, old.cards);
  const c = { ...migrated.comfort, kayaLevel: 2, kayaCard: 'm', kayaGame: 'pet', kayaSounds: false };
  const saved = { ...migrated, comfort: c };
  const restored = importBundle(exportBundle(emptyDevice(NOW), [saved], NOW), NOW).profiles[0];
  assert.deepEqual(restored.comfort, c);
  assert.deepEqual(mergeProfiles(restored, { ...migrated, stats: { ...migrated.stats, answers: 100 } }).comfort, c);
  const invalid = sanitizeProfile({ ...old, comfort: { kayaLevel: '1', kayaCard: '__proto__', kayaGame: 'other' } }, NOW);
  assert.deepEqual(invalid.comfort, DEFAULT_COMFORT);
});
