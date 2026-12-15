import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import * as T from '../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { GLTFLoader } from '../themes/shunta-furukawa-info/assets/js/vendor/GLTFLoader.js';
import { movePlayer } from '../themes/shunta-furukawa-info/assets/js/explorer-physics.js';
import { build as feed } from '../themes/shunta-furukawa-info/assets/js/rooms/feed.js';
import { build as playroom } from '../themes/shunta-furukawa-info/assets/js/rooms/playroom.js';
import { channels } from '../themes/shunta-furukawa-info/assets/js/rooms/tuner.js';
import { itemIds } from '../themes/shunta-furukawa-info/assets/js/room-items.js';
async function load(name) {
  const data = await readFile(
    new URL(
      '../themes/shunta-furukawa-info/assets/models/' + name + '.glb',
      import.meta.url,
    ),
  );
  const { scene: model } = await new GLTFLoader().parseAsync(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
    '',
  );
  const items =
    name === 'feed'
      ? itemIds
          .filter((id) => id.startsWith('feed-'))
          .map((id) => ({ id, dataset: { locked: 'true' } }))
      : [
          { id: 'playroom-beat' },
          { id: 'playroom-stars' },
          { id: 'playroom-harbor' },
          { hash: '#contact' },
        ];
  const room = { feed, playroom }[name]({
    T,
    model,
    items,
    color: '#ff3b8d',
    paint: () => new T.Texture(),
  });
  const [x, z, yaw] = room.spawn,
    p = new T.Vector3(x, 0, z);
  const camera = new T.PerspectiveCamera(52, 1.6, 0.1, 180);
  function tick(options = {}) {
    room.view({ p, camera, dt: 1 / 30, near: -3, pitch: 0, yaw, ...options });
    camera.updateMatrixWorld();
    room.group.updateMatrixWorld(true);
  }
  return { room, items, p, camera, tick };
}
for (const name of ['feed', 'playroom'])
  test(name + ' entrance, taps, movement and theme', async () => {
    for (const aspect of [1360 / 850, 390 / 844]) {
      const { room, items, p, camera, tick } = await load(name);
      camera.aspect = aspect;
      tick();
      assert.equal(room.marks.length, items.length + 1);
      for (const [i, m] of room.marks.slice(0, -1).entries()) {
        const point = m.stone
          ? m.stone.position.clone()
          : m.object.localToWorld(
              new T.Vector3(0, m.action === '連絡先' ? 2 : 4, 1),
            );
        const ndc = point.project(camera);
        assert(Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1, name + ' ' + i);
        assert.equal(room.pick(camera, ndc.x, ndc.y), i);
        const dest = movePlayer(
          p,
          { x: m.x - p.x, z: m.z - p.z },
          room.obstacles,
          room.walkable,
        );
        assert(Math.hypot(dest.x - m.x, dest.z - m.z) < 0.01);
      }
      assert(room.marks.at(-1).exit);
      room.tint('#11aabb');
      assert.equal(room.marks[0].ring.material.color.getHexString(), '11aabb');
    }
  });
test('three frequencies unlock the receiver and changing slots restores locks', async () => {
  const { items, room, tick } = await load('feed');
  const waves = room.group.getObjectByName('Waves');
  const dish = room.group.getObjectByName('Dish');
  assert.equal(new Set(Object.values(channels)).size, items.length);
  tick();
  assert(!waves.visible);
  const bearing = dish.rotation.y;
  tick({ reduced: true });
  assert.equal(bearing, dish.rotation.y);
  for (const [i, item] of items.entries()) {
    assert(channels[item.id] > 1 && channels[item.id] <= 12);
    item.dataset.locked = 'false';
    room.marks[i].sync();
    assert(!room.marks[i].stone.visible);
    assert.match(room.receipt(item.id), i === 2 ? /全局/ : /受信成功/);
    tick({ reduced: true });
    assert.equal(waves.visible, i === 2);
  }
  items[0].dataset.locked = 'true';
  room.marks[0].sync();
  tick();
  assert(!waves.visible);
});
