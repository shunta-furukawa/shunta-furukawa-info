import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gatesFor, crossing } from '../themes/shunta-furukawa-info/assets/js/room-gates.js';

test('every lobby entrance triggers only through the opening, facing out', () => {
  const marks = [-2, -1, 0, 1, 2].map((i) => {
    const angle = i * 0.476;
    const position = { x: 21.4 * Math.sin(angle), z: -21.4 * Math.cos(angle) };
    return { angle, object: { position } };
  });
  const gates = gatesFor('lobby', marks);
  marks.forEach(({ angle }, i) => {
    const point = (r, side = 0) => ({
      x: Math.sin(angle) * r + Math.cos(angle) * side,
      z: -Math.cos(angle) * r + Math.sin(angle) * side,
    });
    assert.equal(crossing(gates, point(20), point(20.3)), i);
    assert.equal(crossing(gates, point(20.3), point(20)), null);
    assert.equal(crossing(gates, point(20, 2), point(20.3, 2)), null);
    assert.equal(crossing(gates, point(20, -2), point(20, 2)), null);
  });
});

test('return trip skips collectibles and triggers at the exit', () => {
  const gates = gatesFor('works', [
    { x: 0, z: 13 },
    { exit: true, x: 0, object: { position: { z: 19.6 } } },
  ]);
  assert.equal(crossing(gates, { x: 0, z: 12 }, { x: 0, z: 14 }), null);
  assert.equal(crossing(gates, { x: 0, z: 18 }, { x: 0, z: 19 }), -2);
});
