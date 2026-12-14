import assert from 'node:assert/strict';
import { sampleHead } from './helpers/load-avatar.mjs';
const sample = await sampleHead();
for (const x of [165, 233]) {
  assert.equal(sample(x, 190).color, 'ink', 'both pupils remain visible');
  assert.equal(sample(x, 204).color, 'white');
}
assert.equal(sample(233, 166).color, 'ink', 'visible brow');
assert.equal(sample(233, 173).color, 'white', 'gap between brow and lid');
assert.equal(sample(219, 184).color, 'ink', 'tapered upper lid');
assert.equal(sample(165, 173).color, 'ink', 'fringe on the viewer’s left');
assert.ok(sample(165, 173).depth > sample(165, 193).depth + 0.04, 'lock passes in front of the eye');
