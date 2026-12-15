import { createSet } from './set.js';
import { operate } from './studio-console.js';

// Position the six channels by stable save ID, independently of inventory order.
const channels = [
  'marketing',
  'delivery',
  'live',
  'scale',
  'mobile',
  'portfolio',
];
const names = ['TARGET', 'DEPLOY', 'LIVE', 'LOAD', 'GAME', 'WORLD'];
function graphic(c, key) {
  c.save();
  c.translate(320, 143);
  c.strokeStyle = c.fillStyle = 'white';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 13;
  const line = (...p) => {
    c.beginPath();
    for (const [x, y] of p) c.lineTo(x, y);
    c.stroke();
  };
  function circle(x, y, r, fill = false, from = 0, to = Math.PI * 2) {
    c.beginPath();
    c.arc(x, y, r, from, to);
    if (fill) c.fill();
    else c.stroke();
  }
  switch (key) {
    case 'live':
      circle(0, 0, 24, true);
      for (const a of [0, Math.PI])
        for (const r of [54, 89]) circle(0, 0, r, false, a - 0.83, a + 0.83);
      break;
    case 'scale':
      [55, 100, 145, 78, 116].forEach((h, i) =>
        c.fillRect(-115 + 48 * i, 70 - h, 34, h),
      );
      break;
    case 'delivery':
      for (const x of [-102, 0, 102]) circle(x, 0, 29);
      for (const x of [-70, 32]) line([x, 0], [x + 37, 0]);
      line([-24, -51], [0, -76], [24, -51]);
      line([0, -76], [0, -34]);
      break;
    case 'marketing':
      circle(0, 0, 73);
      circle(0, 0, 39);
      circle(0, 0, 10, true);
      line([0, 0], [90, -77], [80, -43]);
      break;
    case 'mobile':
      c.beginPath();
      c.roundRect(-120, -59, 240, 118, 45);
      c.stroke();
      line([-87, 0], [-36, 0]);
      line([-61, -25], [-61, 25]);
      circle(48, 13, 12, true);
      circle(79, -12, 12, true);
      break;
    case 'portfolio':
      circle(0, 0, 76);
      c.beginPath();
      c.ellipse(0, 0, 32, 76, 0, 0, Math.PI * 2);
      c.stroke();
      line([-76, 0], [76, 0]);
      break;
  }
  c.restore();
}

export function build({ T, model, items, color, paint }) {
  const {
    group,
    marks,
    obstacles,
    basic,
    white,
    pink,
    trim,
    put,
    mesh,
    ground,
    pick,
  } = createSet(T, model, color);
  put('Studio', 0, 0, 0);
  const exit = put('Exit', 0, 0, 19.6);
  exit.rotation.y = Math.PI;
  const shadow = ground(
    new T.PlaneGeometry(38, 33),
    new T.ShadowMaterial({ opacity: 0.38 }),
    0,
    0.049,
    3,
  );
  shadow.receiveShadow = true;
  const dark = basic({ color: 0x131320 }),
    muted = basic({ color: 0x535067 });
  const label = (title) =>
    paint(768, 192, (ctx) => {
      ctx.font = '900 140px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'white';
      ctx.fillText(title, 384, 145, 740);
    });
  const live = basic({ map: label('ON AIR'), transparent: true, color });
  const standby = basic({ map: label('STUDIO 06'), transparent: true });
  const sign = mesh(new T.PlaneGeometry(8, 2), standby, 0, 8, -12.33);
  sign.name = 'Broadcast';
  const bars = [];
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const bar = mesh(
        new T.PlaneGeometry(0.19, 1),
        pink,
        side * (4.53 + i * 0.29),
        8,
        -12.32,
      );
      bars.push(bar);
    }
  const stoneGeo = new T.OctahedronGeometry(0.46),
    pad = new T.CircleGeometry(1.31, 40),
    rimGeo = new T.RingGeometry(1.24, 1.36, 40);
  const outline = basic({ side: T.BackSide, color: 0xffffff });
  const complete = () => items.every((item) => item.dataset.locked === 'false');
  function update() {
    sign.material = complete() ? live : standby;
  }
  for (const item of items) {
    const key = item.id.slice(6),
      index = channels.indexOf(key),
      side = index - 2.5;
    const x = [-14, -9, -3, 3, 9, 14][index],
      z = [2, -3, -5, -5, -3, 2][index],
      angle = -side * 0.29;
    const desk = put(
      'Desk',
      x - 3 * Math.sin(angle),
      0,
      z - 3 * Math.cos(angle),
    );
    desk.rotation.y = angle;
    const pos = desk.position;
    obstacles.push({ x: pos.x, z: pos.z, r: 2.12 });
    ground(pad, dark, x, 0.057, z);
    const rim = ground(rimGeo, pink, x, 0.065, z);
    const stone = mesh(stoneGeo, pink, x, 1.3, z);
    stone.scale.y = 1.32;
    mesh(stoneGeo, outline, 0, 0, 0, stone).scale.setScalar(1.046);
    const light = mesh(
      new T.PlaneGeometry(1.91, 0.21),
      muted,
      0,
      5.61,
      0.23,
      desk,
    );
    const screen = paint(640, 432, (c) => {
      c.fillStyle = '#12111b';
      c.fillRect(0, 0, 640, 432);
      c.fillStyle = '#21212e';
      for (let y = 0; y < 432; y += 12) c.fillRect(0, y, 640, 4);
      graphic(c, key);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = 'bold 79px sans-serif';
      c.fillText(names[index], 320, 349);
      c.font = 'bold 36px sans-serif';
      c.fillText('0' + (index + 1), 61, 59);
    });
    mesh(
      new T.PlaneGeometry(4.28, 2.94),
      basic({ map: screen }),
      0,
      3.76,
      0.34,
      desk,
    );
    const stripe = mesh(
      new T.PlaneGeometry(3.88, 0.088),
      pink,
      0,
      2.53,
      0.36,
      desk,
    );
    const marker = ground(new T.PlaneGeometry(0.76, 0.76), white, x, 0.078, z);
    marker.rotation.z = Math.PI / 4;
    const lamp = mesh(
      new T.PlaneGeometry(0.47, 0.14),
      muted,
      side * 0.72,
      6.95,
      -12.28,
    );
    function sync() {
      stone.visible = item.dataset.locked === 'true';
      marker.visible = !stone.visible;
      rim.material = stripe.material = stone.visible ? pink : white;
      lamp.material = light.material = stone.visible ? muted : pink;
      update();
    }
    sync();
    marks.push({ x, z, stone, object: desk, sync });
  }
  marks.push({ x: 0, z: 17, object: exit, exit: true });
  const eye = new T.Vector3(),
    aim = new T.Vector3(),
    target = new T.Vector3(),
    low = new T.Vector3(-19, 3, -12),
    high = new T.Vector3(19, 12, 23.9);
  let intro = true,
    elapsed = 0,
    started = false,
    wide = 0,
    wasComplete = complete();
  function view({ camera, p, yaw, pitch, dt, moving, manual, reduced }) {
    const on = complete();
    if (on && !wasComplete) wide = 3;
    wasComplete = on;
    if (moving || manual) intro = false;
    if (moving || manual || reduced || !on) wide = 0;
    wide = Math.max(0, wide - dt);
    if (!reduced) elapsed += dt;
    const count = marks.filter((m) => m.stone && !m.stone.visible).length;
    bars.forEach((bar, i) => {
      const power = Math.abs(
        Math.sin(i * 1.3 + elapsed * 3.7) * Math.cos(i * 0.4 + elapsed),
      );
      bar.scale.y = 0.18 + power * (0.36 + 0.31 * count);
      bar.material = on || i % 12 < count * 2 ? pink : muted;
    });
    const phone = camera.aspect < 0.8;
    const overview = intro || wide > 0;
    if (overview) {
      eye.set(0, 7.7, 23.8);
      aim.set(0, 4.65, 0);
    } else {
      aim.copy(p);
      aim.y += 2.25;
      eye
        .set(Math.sin(yaw) * 9, 3.45 + pitch, Math.cos(yaw) * 9)
        .add(aim)
        .clamp(low, high);
    }
    const ease = !started || reduced ? 1 : 1 - Math.exp(-dt * 5);
    started = true;
    const fov = overview
      ? T.MathUtils.clamp(
          (360 / Math.PI) * Math.atan(0.88 / camera.aspect),
          43,
          126,
        )
      : phone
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
      object.visible = !(
        t > 0 &&
        t < 1.2 &&
        Math.hypot(x - t * dx, z - t * dz) < 2.5
      );
    }
  }
  return {
    group,
    marks,
    obstacles,
    pick,
    view,
    operate,
    spawn: [-1.6, 10, 0],
    walkable: (x, z) => Math.abs(x) < 18.7 && z > -12.3 && z < 18.8,
    fog: new T.Fog(0x151425, 42, 110),
    hint: complete()
      ? '放送中　操作卓から作品を読み返せます'
      : '放送スタジオ　光る石のそばで操作卓を起動しよう',
    tint(value) {
      for (const mat of [trim, pink, live]) mat.color.set(value);
    },
    // The attached materials are already released by the shared stage.
    dispose() {
      const unused = sign.material === live ? standby : live;
      unused.map.dispose();
      unused.dispose();
      if (complete()) muted.dispose();
    },
  };
}
