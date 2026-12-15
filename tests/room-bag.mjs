import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBag } from '../themes/shunta-furukawa-info/assets/js/room-bag.js';
import { itemIds } from '../themes/shunta-furukawa-info/assets/js/room-items.js';
import {
  blankSave,
  normalizeSave,
  encodeSave,
  decodeSave,
  balance,
} from '../themes/shunta-furukawa-info/assets/js/explorer-save.js';

const key = 'shunta-save-slots-v1';
const pink = '#ff3b8d';
function memory(initial = {}) {
  return {
    getItem: (k) => initial[k] ?? null,
    setItem: (k, s) => {
      initial[k] = s;
    },
  };
}
test('collection unlocks a record only once and preserves harbor data across slots', () => {
  const first = {
    ...blankSave(),
    color: '#0088ff',
    extra: 'untouched',
    coins: [0, 1, 2],
    items: ['profile', 'work-0'],
    visited: ['career-1'],
  };
  const data = memory({
    [key]: JSON.stringify({ active: 0, slots: [first, null, null] }),
  });
  const bag = createBag(() => data);
  assert(bag.has('works-live'));
  assert(!bag.has('career-200912'));
  assert.equal(bag.collect('works-live', pink), false);
  assert.equal(bag.collect('not-real', pink), false);
  assert.equal(bag.count(), 2);
  bag.select(1);
  assert.equal(bag.count(), 0);
  assert.equal(bag.collect('skills-design', pink), true);
  assert.equal(bag.collect('skills-design', pink), false);
  assert.equal(bag.count(), 1);
  assert(!bag.has('skills-language'));
  const reload = createBag(() => data);
  assert.equal(reload.active, 1);
  assert(reload.has('skills-design'));
  reload.select(0);
  assert.equal(reload.color, first.color);
  assert.equal(reload.count(), 2);
  const { slots } = JSON.parse(data.getItem(key));
  assert.deepEqual(slots[0], first);
  assert.deepEqual(slots[1].items, []);
  assert.deepEqual(slots[1].coins, []);
  assert.equal(slots[2], null);
});
test('pre-slot collections migrate and damaged or unavailable storage remains untouched', () => {
  const legacy = memory({ 'shunta-harbor-items-v1': '["skills","connect"]' });
  const bag = createBag(() => legacy);
  assert(bag.has('skills-backend') && bag.has('feed-x'));
  bag.collect('works-marketing', pink);
  assert(createBag(() => legacy).has('skills-design'));
  const broken = memory({ [key]: 'broken' });
  for (const data of [
    broken,
    {
      getItem() {
        throw Error();
      },
    },
    {
      getItem() {
        return null;
      },
      setItem() {
        throw Error();
      },
    },
  ]) {
    const session = createBag(() => data);
    assert(session.collect('profile', pink));
    assert(!session.persistent);
    session.refresh();
    assert(session.has('profile'));
  }
  assert.equal(broken.getItem(key), 'broken');
});
test('share links keep v1 and v2 compatible and v3 checks the new bit field', () => {
  assert.equal(itemIds.length, new Set(itemIds).size);
  assert(itemIds.length <= 32);
  const old = encodeSave(blankSave());
  assert.equal(old.length, 46);
  assert.deepEqual(decodeSave(old).souvenirs, []);
  assert.deepEqual(
    decodeSave(Buffer.alloc(34).fill(1, 0, 1).toString('base64url')).souvenirs,
    [],
  );
  const save = {
    ...blankSave(),
    bonus: 19,
    coins: [1, 4, 5],
    souvenirs: [...itemIds, 'bad-id', 'profile'],
  };
  assert.deepEqual(normalizeSave(save).souvenirs, itemIds);
  const code = encodeSave(save);
  assert.equal(code.length, 51);
  const decoded = decodeSave(code);
  assert.equal(balance(decoded), balance(save));
  assert.deepEqual(decoded.souvenirs, itemIds);
  const bad = Buffer.from(code, 'base64url');
  bad[34] = 255;
  assert.throws(() => decodeSave(bad.toString('base64url')));
  bad[0] = 2;
  assert.throws(() => decodeSave(bad.toString('base64url')));
  assert.throws(() => decodeSave(code.slice(0, 46)));
});

test('reset clears only one portfolio and suppresses old harbor credit after reload', () => {
  const harbor = {
    ...blankSave(),
    items: ['profile'],
    coins: [1, 2],
    unlocked: [],
    souvenirs: ['skills-pm'],
    color: '#1199ff',
    updated: 1000,
    extra: 9,
  };
  const other = { ...blankSave(), souvenirs: ['works-live'] };
  const storage = memory({
    [key]: JSON.stringify({ active: 1, slots: [harbor, other, null] }),
  });
  const bag = createBag(() => storage);
  assert.equal(bag.file(0).played, 1000);
  assert.equal(bag.file(0).count, 2);
  assert.equal(bag.reset(0, bag.file(0).version), true);
  assert.equal(bag.active, 1);
  assert.equal(bag.file(0), null);
  const { slots } = JSON.parse(storage.getItem(key));
  assert.deepEqual(slots[1], other);
  assert.equal(slots[2], null);
  assert.deepEqual(slots[0].coins, harbor.coins);
  assert.deepEqual(slots[0].items, harbor.items);
  assert.equal(slots[0].extra, 9);
  const next = createBag(() => storage);
  next.select(0);
  assert.equal(next.count(), 0);
  next.play('tutorial');
  assert.equal(next.file(0).room, 'tutorial');
  assert.equal(next.collect('profile', pink), true);
  next.play('skills');
  const reload = createBag(() => storage);
  assert.equal(reload.count(), 1);
  assert.equal(reload.file(0).room, 'skills');
  assert(reload.file(0).played > 1000);
});

test('reset rejects changes since confirmation and blocked storage', () => {
  const storage = memory();
  const bag = createBag(() => storage);
  bag.play('lobby');
  const first = bag.file(0);
  const second = createBag(() => storage);
  second.collect('profile', pink);
  assert.equal(bag.reset(0, first.version), false);
  assert(bag.has('profile'));
  const latest = bag.file(0);
  storage.setItem = () => {
    throw Error('readonly');
  };
  assert.equal(bag.reset(0, latest.version), false);
  assert(bag.has('profile'));
  assert(createBag(() => storage).has('profile'));
});
