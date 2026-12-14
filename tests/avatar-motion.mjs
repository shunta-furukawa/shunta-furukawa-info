import assert from 'node:assert/strict';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { loadAvatar } from './helpers/load-avatar.mjs';
import { createAvatar } from '../themes/shunta-furukawa-info/assets/js/explorer-avatar.js';

const { player, animate } = await loadAvatar();
const joint = (name) => player.getObjectByName(name);
const lean = () => joint('Chest').rotation.x;
const step = (moving, run = false, phase = 'ground', reduced = false) =>
  animate(1 / 60, moving, run, phase, reduced);
for (let i = 0; i < 45; i++) step(false);
assert.ok(lean() > 0, 'idle breathing');
step(false, false, 'ground', true);
assert.equal(Math.abs(lean()), 0, 'reduced motion holds the rest pose');
for (const run of [false, true]) {
  const heights = [];
  let kneeMax = 0,
    hipMin = 0,
    hipMax = 0;
  for (let i = 0; i < 95; i++) {
    step(true, run);
    if (i >= 35) heights.push(joint('Pelvis').position.y);
    const knee = joint('KneeL').rotation.x,
      hip = joint('HipL').rotation.x;
    kneeMax = Math.max(kneeMax, knee);
    hipMin = Math.min(hipMin, hip);
    hipMax = Math.max(hipMax, hip);
    const bounds = new T.Box3().setFromObject(player, true);
    assert.ok(bounds.min.y > -0.045 && bounds.min.y < 0.08, 'feet track the ground');
    assert.ok(Number.isFinite(bounds.max.y));
  }
  const bounce = Math.max(...heights) - Math.min(...heights);
  assert.ok(bounce < (run ? 0.26 : 0.10), 'limit vertical bounce after the transition');
  assert.ok(kneeMax > 0.5 && hipMax - hipMin > 0.8);
  assert.equal(lean() > 0.1, run, 'run leans farther forward');
}
step(false, false, 'air');
assert.ok(joint('KneeR').rotation.x > 0.7);
step(false, false, 'land');
assert.ok(player.children[0].scale.y < 1);
for (let i = 0; i < 40; i++) step(false);
assert.equal(player.children[0].scale.y, 1);
assert.equal(Math.abs(joint('HipL').rotation.x), 0);
assert.deepEqual(player.position.toArray(), [0, 0, 0], 'clips cannot override gameplay position');
await assert.rejects(createAvatar(new ArrayBuffer(24)));
