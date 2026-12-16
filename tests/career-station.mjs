import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { GLTFLoader } from '../themes/shunta-furukawa-info/assets/js/vendor/GLTFLoader.js';
import { movePlayer } from '../themes/shunta-furukawa-info/assets/js/explorer-physics.js';
import { build } from '../themes/shunta-furukawa-info/assets/js/rooms/career.js';
import { itemIds } from '../themes/shunta-furukawa-info/assets/js/room-items.js';

async function station(aspect = 1.6) {
  const data = await readFile(
    new URL(
      '../themes/shunta-furukawa-info/assets/models/career.glb',
      import.meta.url,
    ),
  );
  const { scene: model } = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  );
  const ids = itemIds.filter((id) => id.startsWith('career-'));
  const items = ids.map((id, i) => ({
    id,
    dataset: {
      date: ['200904', '200912', '201309', '201510', '201811'][i],
      locked: 'true',
    },
  }));
  const room = build({ T, items, model, color: '#ff3b8d' });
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
test('all career stones are visible and selectable from the entrance and reachable without crossing the platform fence', async () => {
  for (const aspect of [1360 / 850, 390 / 844]) {
    const { room, camera, p } = await station(aspect);
    assert.equal(room.marks.length, 6);
    assert(room.marks.at(-1).exit);
    const walk = (x, z) =>
      movePlayer(p, { x: x - p.x, z: z - p.z }, room.obstacles, room.walkable);
    for (const [i, stop] of room.marks.slice(0, 5).entries()) {
      const pixel = stop.stone.position.clone().project(camera);
      assert(Math.abs(pixel.x) < 1 && Math.abs(pixel.y) < 1);
      assert.equal(room.pick(camera, pixel.x, pixel.y), i);
      const pos = walk(stop.x, stop.z);
      assert(Math.hypot(pos.x - stop.x, pos.z - stop.z) < 0.01);
    }
    assert(walk(4, -23).z > -12.45);
    assert(walk(27, 5).x < 17.35);
    assert(walk(0, 25).z < 19.5);
  }
});
test('each pickup advances the dial and all five start the train, including after slot switches', async () => {
  const { items, room, tick } = await station();
  const train = room.group.getObjectByName('Express');
  const minute = room.group.getObjectByName('Minute');
  const start = minute.rotation.z;
  const pickup = (i) => {
    items[i].dataset.locked = 'false';
    room.marks[i].sync();
    assert(!room.marks[i].stone.visible);
  };
  for (const i of [2, 0, 4, 1]) {
    pickup(i);
    for (let n = 0; n < 90; n++) tick();
    assert.equal(train.position.x, 0);
  }
  assert(Math.abs(minute.rotation.z - start + (Math.PI * 8) / 5) < 0.001);
  pickup(3);
  tick();
  assert(train.position.x > 0);
  tick({ reduced: true });
  assert.equal(train.position.x, 0);
  tick();
  assert(train.position.x > 0);
  items[0].dataset.locked = 'true';
  room.marks[0].sync();
  tick();
  assert(room.marks[0].stone.visible);
  assert.equal(train.position.x, 0);
  room.tint('#11aabb');
  assert.equal(
    room.marks[0].stone
      .getObjectByName('pickup-ring')
      .material.color.getHexString(),
    '11aabb',
  );
  assert.equal(
    room.group.getObjectByName('Express_Pink').material.color.getHexString(),
    '11aabb',
  );
});
