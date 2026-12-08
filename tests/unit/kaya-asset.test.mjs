import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
test('le GLB v3 local contient un skin pondéré, huit vrais clips et aucune dépendance distante', () => {
  const root = new URL('../../', import.meta.url);
  const report = JSON.parse(execFileSync('python3', [fileURLToPath(new URL('scripts/kaya/validate_glb.py', root)),
    '--joints', '16', '--max-bytes', String(2.5 * 1024 * 1024),
    fileURLToPath(new URL('assets/kaya/kaya-production-v3.glb', root))], { encoding: 'utf8' }));
  assert.equal(report.skins, 1); assert.equal(report.joints, 16);
  assert.ok(report.weightedVertices > 0); assert.ok(report.triangles < 50000);
  assert.equal(Object.keys(report.clipsSeconds).length, 8);
  assert.equal(report.embeddedImages, 3);
});
test('les modèles précédents restent conservés exactement pour comparaison et reprise', () => {
  const archived = {
    'kaya-production-v1.glb': 'b4e379ed9e170c21ce68818f1b720bfa2c6b467a860f4154bfd1632eca198ed9',
    'v2/kaya-production-v2.glb': '042dc1f4ed484c0f3fc9b565b2004903f6d4cd8bce011e967bfd0e9d79b4aa0c',
  };
  for (const [file, hash] of Object.entries(archived)) {
    const previous = readFileSync(new URL('../../docs/design/kaya-compagnon/production/' + file, import.meta.url));
    assert.equal(createHash('sha256').update(previous).digest('hex'), hash, file);
  }
});

test('le pelage v3 n’est pas métallique : sans carte d’environnement il resterait sombre', () => {
  const raw = readFileSync(new URL('../../assets/kaya/kaya-production-v3.glb', import.meta.url));
  const json = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12)).toString('utf8'));
  assert.ok(json.materials.length >= 3);
  for (const material of json.materials) assert.equal(material.pbrMetallicRoughness?.metallicFactor ?? 1, 0, material.name);
  assert.ok(json.nodes.some(node => node.name === 'Eyelid L') && json.nodes.some(node => node.name === 'Eyelid R'));
});
