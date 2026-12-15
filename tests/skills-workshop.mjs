import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { GLTFLoader } from '../themes/shunta-furukawa-info/assets/js/vendor/GLTFLoader.js';
import { movePlayer } from '../themes/shunta-furukawa-info/assets/js/explorer-physics.js';
import { build } from '../themes/shunta-furukawa-info/assets/js/rooms/skills.js';
import { itemIds } from '../themes/shunta-furukawa-info/assets/js/room-items.js';

async function workshop(aspect = 1.6) {
  const data = await readFile(
    new URL(
      '../themes/shunta-furukawa-info/assets/models/skills.glb',
      import.meta.url,
    ),
  );
  const { scene: model } = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  );
  const ids = itemIds.filter((id) => id.startsWith('skills-'));
  const items = ids.map((id) => ({ id, dataset: { locked: 'true' } }));
  const paint = () => new T.Texture();
  const room = build({ T, paint, items, model, color: '#ff3b8d' });
  const camera = new T.PerspectiveCamera(52, aspect, 0.1, 180);
  const [x, z, yaw] = room.spawn;
  const p = new T.Vector3(x, 0, z);
  function tick(options = {}) {
    room.view({
      camera,
      p,
      yaw,
      pitch: 0,
      dt: 1 / 30,
      near: -3,
      moving: false,
      manual: false,
      reduced: false,
      ...options,
    });
    camera.updateMatrixWorld();
    room.group.updateMatrixWorld(true);
  }
  tick();
  return { room, items, camera, tick, p };
}
test('all skills stones are visible and selectable from the entrance and reachable without crossing the walls', async () => {
  for (const aspect of [1360 / 850, 390 / 844]) {
    const { room, camera, p } = await workshop(aspect);
    assert.equal(room.marks.length, 7);
    assert(room.marks.at(-1).exit);
    const walk = (x, z) =>
      movePlayer(p, { x: x - p.x, z: z - p.z }, room.obstacles, room.walkable);
    for (const [i, stop] of room.marks.slice(0, 6).entries()) {
      const pixel = stop.stone.position.clone().project(camera);
      assert(Math.abs(pixel.x) < 1 && Math.abs(pixel.y) < 1);
      assert.equal(room.pick(camera, pixel.x, pixel.y), i);
      const pos = walk(stop.x, stop.z);
      assert(Math.hypot(pos.x - stop.x, pos.z - stop.z) < 0.01);
    }
    assert(walk(4, -23).z > -10);
    assert(walk(27, 5).x < 14.5);
    assert(walk(0, 25).z < 19);
  }
});

test('each pair enables a separate module in any order and old slots restore it', async () => {
  const { room, items, tick } = await workshop();
  const get = (name) => room.group.getObjectByName(name);
  function change(key, locked = false) {
    const i = items.findIndex((item) => item.id === 'skills-' + key);
    items[i].dataset.locked = String(locked);
    room.marks[i].sync();
    assert.equal(room.marks[i].stone.visible, locked);
    return locked ? '' : room.receipt(items[i].id);
  }
  assert(get('Sleep').visible);
  assert.match(change('design'), /FRONTEND/);
  assert.match(change('pm'), /ENGLISH/);
  assert.match(change('backend'), /DOCKER/);
  assert(!get('Awake').visible && !get('Signal').visible);
  assert.match(change('frontend'), /表情/);
  assert(get('Awake').visible && !get('Sleep').visible);
  assert.match(change('language'), /アンテナ/);
  assert(get('Signal').visible);
  tick();
  assert.equal(get('Body').position.y, 5);
  assert.match(change('other'), /全回路/);
  tick();
  assert(get('Body').position.y > 5);
  const wheel = get('Flywheel');
  tick();
  assert(wheel.rotation.z < 0);
  const rotation = wheel.rotation.z;
  tick({ reduced: true });
  assert.equal(wheel.rotation.z, rotation);
  change('frontend', true);
  tick({ reduced: true });
  assert.equal(get('Body').position.y, 5);
  assert(get('Sleep').visible && get('Signal').visible);
  room.tint('#1affcc');
  assert.equal(get('Bay_Pink').material.color.getHexString(), '1affcc');
});
