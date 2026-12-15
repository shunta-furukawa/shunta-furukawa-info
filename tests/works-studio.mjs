import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { GLTFLoader } from '../themes/shunta-furukawa-info/assets/js/vendor/GLTFLoader.js';
import { movePlayer } from '../themes/shunta-furukawa-info/assets/js/explorer-physics.js';
import { build } from '../themes/shunta-furukawa-info/assets/js/rooms/works.js';
import { itemIds } from '../themes/shunta-furukawa-info/assets/js/room-items.js';

import { consoleState } from '../themes/shunta-furukawa-info/assets/js/rooms/studio-console.js';

async function studio(aspect = 1.6) {
  const data = await readFile(
    new URL(
      '../themes/shunta-furukawa-info/assets/models/works.glb',
      import.meta.url,
    ),
  );
  const { scene: model } = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  );
  const ids = itemIds.filter((id) => id.startsWith('works-'));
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
test('all works stones are visible and selectable from the entrance and reachable without crossing the walls', async () => {
  for (const aspect of [1360 / 850, 390 / 844]) {
    const { room, camera, p } = await studio(aspect);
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
    assert(walk(4, -23).z > -12.45);
    assert(walk(27, 5).x < 18.7);
    assert(walk(0, 25).z < 18.8);
  }
});

test('six studio controls tolerate mistakes and only finish after a valid sequence', () => {
  const solutions = {
    live: [0, 1],
    scale: [0, 1, 1, 1, 1],
    delivery: [0, 1, 2, 0],
    marketing: [1, 0, 2, 1],
    mobile: [0, 1, 0, 0, 0, 1],
    portfolio: [1, 0, 0],
  };
  for (const id of itemIds.filter((id) => id.startsWith('works-'))) {
    const state = consoleState(id);
    for (const key of solutions[id.slice(6)]) {
      assert(!state.done(), id);
      assert(state.buttons[key]);
      assert(state.display().length);
      assert(state.press(key));
    }
    assert(state.done(), id);
    assert(!consoleState(id).done());
  }
});
test('broadcast follows the current save slot and theme', async () => {
  const { items, room, tick } = await studio();
  const sign = room.group.getObjectByName('Broadcast');
  const off = sign.material;
  for (const i of [4, 1, 5, 3, 0, 2]) {
    assert.equal(sign.material, off);
    items[i].dataset.locked = 'false';
    room.marks[i].sync();
    assert(!room.marks[i].stone.visible);
  }
  tick({ reduced: true });
  assert.notEqual(sign.material, off);
  room.tint('#11aabb');
  assert.equal(sign.material.color.getHexString(), '11aabb');
  items[0].dataset.locked = 'true';
  room.marks[0].sync();
  tick();
  assert.equal(sign.material, off);
  assert(room.marks[0].stone.visible);
});
