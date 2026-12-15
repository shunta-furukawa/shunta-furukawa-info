import { lettering } from '../room-sign.js';
import { createSet } from './set.js';

// Each cross-aisle pair powers one independent robot function.
// Never rely on the Hugo sort order or the inventory bit number.
const circuits = [
  {
    name: '動力',
    sides: [
      ['backend', 'Server', 'BACKEND'],
      ['other', 'Container', 'DOCKER'],
    ],
  },
  {
    name: '表情',
    sides: [
      ['frontend', 'Screen', 'FRONTEND'],
      ['design', 'Pen', 'DESIGN'],
    ],
  },
  {
    name: '通信',
    sides: [
      ['pm', 'Plan', 'PLANNING'],
      ['language', 'Talk', 'ENGLISH'],
    ],
  },
];

export function build({ T, model, items, color, paint }) {
  const {
    group,
    marks,
    obstacles,
    basic,
    ink,
    white,
    pink,
    trim,
    put,
    mesh,
    ground,
    pick,
  } = createSet(T, model, color);
  put('Bay', 0, 0, 0);
  const wheel = put('Flywheel', 0, 7.5, -15.2);
  const robot = put('Body', 0, 5, -11.5);
  const head = put('Head', 0, 3.98, 0, robot);
  const asleep = put('Sleep', 0, 0, 0, head);
  const awake = put('Awake', 0, 0, 0, head);
  const radio = put('Signal', 0, 0, 0, head);
  const arms = [-1, 1].map((side) => put('Arm', side * 3.28, 0.7, 0, robot));
  const motor = mesh(new T.CircleGeometry(0.75, 32), pink, 0, 0, 2, robot);
  const exit = put('Return', 0, 0, 20);
  exit.rotation.y = Math.PI;
  const shadow = ground(
    new T.PlaneGeometry(31, 34),
    new T.ShadowMaterial({ opacity: 0.32 }),
    0,
    0.091,
    3,
  );
  shadow.receiveShadow = true;
  obstacles.push({ x: 0, z: -11.6, r: 5.1 });
  const pads = new T.CircleGeometry(1.29, 40),
    rimGeo = new T.RingGeometry(1.19, 1.31, 40),
    stoneGeo = new T.OctahedronGeometry(0.48);
  const edge = basic({ side: T.BackSide, color: 0xffffff });
  const active = new Set();
  const sockets = new Map();
  const powered = (i) => circuits[i].sides.every(([key]) => active.has(key));
  const labels = ['動力炉が点灯！', '表情パネルが起動！', 'アンテナが開通！'];
  function syncRobot() {
    motor.visible = powered(0);
    awake.visible = powered(1);
    asleep.visible = !awake.visible;
    radio.visible = powered(2);
  }
  for (const [i, row] of circuits.entries()) {
    for (const [j, [key, part, code]] of row.sides.entries()) {
      const side = j ? 1 : -1;
      const x = side * [6.25, 4.7, 3.36][i],
        z = [7.2, 0.3, -6.4][i];
      const angle = -side * [1.05, 0.8, 0.5][i];
      const bench = put(
        'Bench',
        x + side * 1.16 - 2.94 * Math.sin(angle),
        0,
        z - 2.94 * Math.cos(angle),
      );
      bench.rotation.y = angle;
      obstacles.push({ x: bench.position.x, z: bench.position.z, r: 1.88 });
      const tool = put(part, 0, 3.35, 0, bench);
      const map = paint(640, 144, (c) => {
        c.textAlign = 'center';
        c.fillStyle = 'white';
        lettering(c, code, 320, 72, 600, 94);
      });
      mesh(
        new T.PlaneGeometry(3.28, 0.76),
        basic({ map, transparent: true }),
        0,
        1.09,
        1.72,
        bench,
      );
      const stone = mesh(stoneGeo, pink, x, 1.24, z);
      stone.scale.y = 1.37;
      mesh(stoneGeo, edge, 0, 0, 0, stone).scale.setScalar(1.05);
      ground(pads, ink, x, 0.045, z);
      const rim = ground(rimGeo, pink, x, 0.06, z);
      const fitted = ground(
        new T.PlaneGeometry(0.68, 0.68),
        white,
        x,
        0.073,
        z,
      );
      fitted.rotation.z = Math.PI / 4;
      const lane = side * (2.12 - i * 0.55);
      const path = new T.CurvePath();
      const points = [
        [x, z],
        [lane + side, z],
        [lane, z - 1],
        [lane, -10.2],
      ].map(([u, v]) => new T.Vector3(u, 0.033, v));
      for (let k = 1; k < points.length; k++)
        path.add(new T.LineCurve3(points[k - 1], points[k]));
      const cable = mesh(
        new T.TubeGeometry(path, 48, 0.048, 5, false),
        ink,
        0,
        0,
        0,
      );
      const pulse = ground(new T.CircleGeometry(0.175, 12), white, 0, 0.09, 0);
      const lamp = mesh(
        new T.CircleGeometry(0.2, 16),
        ink,
        side * (2.67 - i * 0.66),
        1.15,
        -11.6 + Math.sqrt(4.8 ** 2 - (2.67 - i * 0.66) ** 2),
      );
      const item = items.find((el) => el.id === 'skills-' + key);
      function sync() {
        const enabled = item.dataset.locked === 'false';
        if (enabled) active.add(key);
        else active.delete(key);
        fitted.visible = pulse.visible = enabled;
        stone.visible = !enabled;
        lamp.material = cable.material = enabled ? pink : ink;
        rim.material = enabled ? white : pink;
        syncRobot();
      }
      sync();
      sockets.set(item.id, {
        x,
        z,
        object: bench,
        stone,
        sync,
        tool,
        pulse,
        path,
        i,
        j,
      });
    }
  }
  for (const item of items) marks.push(sockets.get(item.id));
  marks.push({ x: 0, z: 17.7, object: exit, exit: true });
  function receipt(id) {
    const { i, j } = sockets.get(id);
    if (powered(i)) pending = active.size === 6 ? 4 : 2.5;
    if (active.size === 6) return '全回路が完成！　ロボットが飛び立ちます';
    if (powered(i)) return labels[i];
    return (
      circuits[i].name +
      '回路　向かいの ' +
      circuits[i].sides[1 - j][2] +
      ' とつなごう'
    );
  }
  let intro = true,
    clock = 0,
    started = false,
    show = 0,
    pending = 0,
    lift = 0;
  const eye = new T.Vector3(),
    aim = new T.Vector3(),
    target = new T.Vector3();
  const low = new T.Vector3(-14.9, 3, -9.2),
    high = new T.Vector3(14.9, 15, 24.9);
  function view({ camera, p, yaw, pitch, dt, moving, manual, reduced }) {
    const ready = active.size === 6;
    if (pending) {
      show = pending;
      pending = 0;
    }
    if (moving || manual) intro = false;
    if (moving || manual || reduced) show = 0;
    show = Math.max(0, show - dt);
    if (!reduced) clock += dt;
    const ease = !started || reduced ? 1 : 1 - Math.exp(-dt * 5);
    started = true;
    lift += ((ready ? 1 : 0) - lift) * ease;
    robot.position.y = 5 + lift * (1.72 + 0.23 * Math.sin(clock * 2));
    robot.position.z = -11.5 + lift * 2.1;
    if (!reduced && motor.visible) wheel.rotation.z -= dt * 0.23;
    head.rotation.y = awake.visible ? 0.2 * Math.sin(clock * 1.65) : 0;
    radio.scale.setScalar(1 + 0.025 * Math.sin(clock * 5));
    arms[0].rotation.z = -0.24 - 0.46 * lift;
    arms[1].rotation.z = 0.24 + lift * (1.93 + 0.28 * Math.sin(clock * 4));
    for (const m of sockets.values()) {
      const t = clock * 1.8 + m.i;
      m.tool.position.y = 3.35 + 0.15 * Math.sin(t);
      m.tool.rotation.y = 0.23 * Math.sin(t);
      if (m.pulse.visible) {
        m.path.getPoint((clock * 0.55 + m.i * 0.23) % 1, m.pulse.position);
        m.pulse.position.y = 0.1;
      }
    }
    const portrait = camera.aspect < 0.8;
    const overview = intro || show > 0;
    if (overview) {
      eye.set(0, 11, 26.5);
      aim.set(0, 3.55, 0);
    } else {
      aim.copy(p);
      aim.y += 2.12;
      eye
        .set(9.4 * Math.sin(yaw), 4.07 + pitch, 9.4 * Math.cos(yaw))
        .add(aim)
        .clamp(low, high);
    }
    const fov = overview
      ? T.MathUtils.clamp(
          (360 / Math.PI) * Math.atan(0.69 / camera.aspect),
          48,
          120,
        )
      : portrait
        ? 65
        : 52;
    camera.fov += (fov - camera.fov) * ease;
    camera.updateProjectionMatrix();
    camera.position.lerp(eye, ease);
    target.lerp(aim, ease);
    camera.lookAt(target);
    const dx = camera.position.x - p.x,
      dz = camera.position.z - p.z;
    for (const { object } of marks) {
      const x = object.position.x - p.x,
        z = object.position.z - p.z,
        t = (dx * x + dz * z) / (dx * dx + dz * dz || 1);
      if (object === exit && overview) {
        object.visible = false;
        continue;
      }
      object.visible = !(
        t > 0 &&
        t < 1.2 &&
        Math.hypot(x - t * dx, z - t * dz) < 2
      );
    }
  }
  return {
    group,
    marks,
    obstacles,
    pick,
    view,
    receipt,
    spawn: [-4, 11.6, 0],
    walkable: (x, z) => Math.abs(x) < 14.5 && z > -10 && z < 19,
    fog: new T.Fog(0xf1f1f7, 41, 95),
    hint:
      active.size === 6
        ? '工房　全回路が完成！'
        : '工房　向かい合う石を集めてロボットを動かそう',
    tint(value) {
      trim.color.set(value);
      pink.color.set(value);
    },
  };
}
