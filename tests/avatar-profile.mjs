import assert from 'node:assert/strict';
import { sampleHead } from './helpers/load-avatar.mjs';
const sample = await sampleHead();
assert.ok(sample(199, 222).depth > sample(199, 211).depth + 0.013, 'sculpted profile');
for (const [x, y, color] of [
  [199, 229, 'ink'],
  [199, 237, 'white'],
  [199, 248, 'ink'],
  [199, 255, 'white'],
  [216, 229, 'white'],
  [216, 247, 'ink']
]) {
  assert.equal(sample(x, y).color, color, 'short nose and wider smile separated by white');
}
assert.equal(sample(199, 144, true).color, 'cloth', 'hood covers back of head');
for (const x of [80, 318]) {
  assert.equal(sample(x, 190).color, 'white', 'hood binding');
  assert.equal(sample(x, 190, true).color, 'white', 'binding visible from behind');
}
