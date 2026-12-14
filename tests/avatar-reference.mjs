import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { loadAvatar, sampleHead, url } from './helpers/load-avatar.mjs';

const sample = await sampleHead();
for (const [x, y, c] of [
  [100, 114, 'white'],
  [165, 130, 'white'],
  [187, 144, 'graphite'],
  [170, 114, 'ink'],
  [273, 114, 'white']
]) {
  assert.equal(sample(x, y).color, c, 'sweeping quiff with two-tone highlights at ' + x + ',' + y);
}
const { player } = await loadAvatar();
const box = new T.Box3().setFromObject(player, true);
const chin = player.getObjectByName('Head_white');
const faceBox = new T.Box3().setFromObject(chin, true);
// Head_white includes the rim. Measure the chin on the center line of the face.
assert.ok(faceBox.max.y > 3.18);
const edge = Array.from({ length: 20 }, (_, i) => i + 275).find((y) => sample(199, y).color === 'outline');
assert.ok(edge >= 281 && edge <= 287);
const chinY = ((854 - (edge - 42) * 0.775) * 3.23) / 854;
assert.ok(Math.abs(box.getSize(new T.Vector3()).y / (box.max.y - chinY) - 4.5) < 0.12);
assert.ok((await readFile(url)).length < 700 * 1024);
