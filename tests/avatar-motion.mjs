import assert from 'node:assert/strict';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { WALK_SPEED, RUN_SPEED } from '../themes/shunta-furukawa-info/assets/js/explorer-physics.js';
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
    assert.ok(bounds.min.y > -0.025 && bounds.min.y < (run ? 0.34 : 0.04), 'floor and flight bounds');
    assert.ok(Number.isFinite(bounds.max.y));
  }
  const bounce = Math.max(...heights) - Math.min(...heights);
  assert.ok(bounce < (run ? 0.26 : 0.1), 'limit vertical bounce after the transition');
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

// Sample actual GLB soles over one stride. Translate the player at game speed
// and measure heel/toe drift during support, including both sides of the loop.
for (const run of [false, true]) {
  const avatar = await loadAvatar();
  const period = run ? 0.56 : 0.86;
  const speed = run ? RUN_SPEED : WALK_SPEED;
  const root = avatar.player;
  root.rotation.y = 0;
  const unit = 3.23 / 854;
  const feet = ['L', 'R'].map((id) => root.getObjectByName('Ankle' + id));
  const point = new T.Vector3();
  const traces = feet.map(() => ({ heel: [], toe: [] }));
  let flight = 0,
    double = 0;
  for (let i = -119; i < 120; i++) {
    avatar.animate(period / 120, true, run, 'ground', false);
    if (i < 0) continue;
    root.position.z = (i * period * speed) / 120;
    root.updateMatrixWorld(true);
    let contacts = 0;
    for (const [side, ankle] of feet.entries()) {
      const phase = (i / 120 + side / 2) % 1;
      let low = Infinity;
      for (const [key, z] of [
        ['heel', -44],
        ['toe', 112]
      ]) {
        point.set(0, -77 * unit, z * unit).applyMatrix4(ankle.matrixWorld);
        low = Math.min(low, point.y);
        const planted =
          key === 'heel'
            ? phase < (run ? 0.08 : 0.32)
            : phase >= (run ? 0.04 : 0.12) && phase < (run ? 0.21 : 0.59);
        if (planted) {
          assert.ok(Math.abs(point.y) < 0.018, 'contact point must remain grounded');
          traces[side][key].push(point.z - Math.floor(i / 120 + side / 2) * period * speed);
        }
      }
      if (low < 0.018) contacts++;
    }
    if (contacts === 0) flight++;
    if (contacts === 2) double++;
  }
  for (const trace of traces)
    for (const samples of Object.values(trace)) {
      assert.ok(
        samples.length > 5 && Math.max(...samples) - Math.min(...samples) < 0.025,
        'no sliding during stance'
      );
    }
  if (run) assert.ok(flight > 25 && flight < 75 && double === 0, 'running includes a flight phase');
  else assert.ok(flight === 0 && double > 10, 'walking transfers support with both feet on the ground');
}
