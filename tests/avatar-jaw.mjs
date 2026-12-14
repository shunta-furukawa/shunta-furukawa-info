import assert from 'node:assert/strict';
import { sampleHead } from './helpers/load-avatar.mjs';
const sample = await sampleHead();
for (const s of [-1, 1]) {
  const at = (offset, y) => sample(199 + offset * s, y).color;
  assert.equal(at(49, 214), 'white', 'full cheek');
  assert.notEqual(at(49, 265), 'white', 'narrower jaw');
  assert.equal(at(16, 273), 'white', 'rounded chin');
}
assert.equal(sample(199, 280).color, 'white');
assert.notEqual(sample(199, 288).color, 'white');
