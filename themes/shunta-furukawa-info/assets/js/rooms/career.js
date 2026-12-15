// The concourse opens onto the tracks at -Z. A stop's position, interaction
// radius and pointer target all travel with its story, including on save changes.
const exhibits = ['Scroll', 'Mobile', 'Compass', 'Meter', 'Console'];
const TAU = Math.PI * 2;

// A railway split-flap board. Its six digits come from the published period,
// since a save ID is not necessarily the start month of the job.
function dateBoard(T, date, material) {
  const digits = [
    'abcdef',
    'bc',
    'abdeg',
    'abcdg',
    'bcfg',
    'acdfg',
    'acdefg',
    'abc',
    'abcdefg',
    'abcdfg',
  ];
  const vertices = [];
  function rect(x, y, w, h) {
    const a = x - w / 2,
      b = x + w / 2,
      u = y - h / 2,
      v = y + h / 2;
    vertices.push(a, u, 0, b, u, 0, b, v, 0, a, u, 0, b, v, 0, a, v, 0);
  }
  [...date].forEach((digit, i) => {
    const x = (i - 3) * 0.57 + 0.2 + (i >= 4 ? 0.18 : 0);
    const segments = digits[Number(digit)];
    for (const [key, dx, dy] of [
      ['a', 0, 1],
      ['b', 1, 0.5],
      ['c', 1, -0.5],
      ['d', 0, -1],
      ['e', -1, -0.5],
      ['f', -1, 0.5],
      ['g', 0, 0],
    ]) {
      if (segments.includes(key))
        rect(x + 0.154 * dx, 0.31 * dy, dx ? 0.079 : 0.294, dx ? 0.285 : 0.079);
    }
  });
  rect(0.575, -0.3, 0.095, 0.095);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  const board = new T.Mesh(g, material);
  board.position.set(0, 4.31, -0.15);
  return board;
}

export function build({ T, model, items, color }) {
  const group = new T.Group(),
    parts = new Map(),
    marks = [],
    obstacles = [];
  const basic = (options) =>
    new T.MeshBasicMaterial({ toneMapped: false, ...options });
  const plain = basic({ vertexColors: true, side: T.DoubleSide });
  const trim = basic({ vertexColors: true, side: T.DoubleSide, color });
  const ink = basic({ color: 0x272531 }),
    white = basic({ color: 0xffffff }),
    pink = basic({ color });
  for (const mesh of [...model.children]) {
    const key = mesh.name.replace(/_Pink$/, '');
    if (!parts.has(key)) parts.set(key, new T.Group());
    mesh.material.dispose();
    mesh.material = key === mesh.name ? plain : trim;
    parts.get(key).add(mesh);
  }
  function put(name, x, y, z, parent = group) {
    const o = parts.get(name).clone();
    o.name = name;
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function mesh(geometry, material, x, y, z, parent = group) {
    const o = new T.Mesh(geometry, material);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function ground(g, mat, x, y, z) {
    const o = mesh(g, mat, x, y, z);
    o.rotation.x = -Math.PI / 2;
    return o;
  }
  put('Hall', 0, 0, 0);
  put('Platform', 0, 0, 0);
  const shadow = ground(
    new T.PlaneGeometry(36, 34),
    new T.ShadowMaterial({ opacity: 0.34 }),
    0,
    0.053,
    3.6,
  );
  shadow.receiveShadow = true;
  const train = put('Express', 0, 0, -15.05);
  const dial = put('Dial', 0, 10.98, -15.35);
  const wheels = [-1, 1].map((s) => put('Wheel', s * 5.32, 8.22, -15.86));
  const minute = put('Minute', 0, 0, 0.9, dial),
    hour = put('Hour', 0, 0, 0.96, dial),
    second = put('Sweep', 0, 0, 1.02, dial);
  const exit = put('Return', 0, 0, 18.7);
  exit.rotation.y = Math.PI;
  for (const s of [-1, 1]) obstacles.push({ x: s * 2.21, z: 18.7, r: 0.55 });

  // Use two continuous enamel rails. Each pair of sleepers frames a pickup.
  const line = new T.CatmullRomCurve3(
    items.map((_, i) => {
      const step = i - 2;
      return new T.Vector3(6 * step, 0, -4.25 + 1.46 * step * step);
    }),
  );
  const steps = 40;
  for (const side of [-1, 1]) {
    const path = [];
    for (let i = 0; i <= steps * 2; i++) {
      const t = i / (steps * 2),
        p = line.getPoint(t),
        v = line.getTangent(t);
      const x = p.x - side * 0.32 * v.z,
        z = p.z + side * 0.32 * v.x;
      path.push(new T.Vector3(x, 0.035, z));
    }
    mesh(
      new T.TubeGeometry(new T.CatmullRomCurve3(path), 80, 0.064, 5, false),
      side < 0 ? ink : pink,
      0,
      0,
      0,
    );
  }
  const ties = new T.BufferGeometry();
  const positions = [];
  for (let i = 0; i <= steps; i++) {
    const p = line.getPoint(i / steps),
      v = line.getTangent(i / steps);
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      positions.push(
        p.x + 0.058 * a * v.x - 0.5 * b * v.z,
        0.02,
        p.z + 0.058 * a * v.z + 0.5 * b * v.x,
      );
    }
  }
  ties.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  mesh(ties, basic({ color: 0x736f7b, side: T.DoubleSide }), 0, 0, 0);
  const panels = [];
  const matShadow = basic({ color: 0x878491 }),
    matOutline = basic({ color: 0xffffff, wireframe: true });
  const stoneGeo = new T.OctahedronGeometry(0.48),
    rimGeo = new T.RingGeometry(1.28, 1.45, 48);
  for (const [i, item] of items.entries()) {
    const { x, z } = line.points[i],
      angle = -(i - 2) * 0.313;
    const stand = put(
      'Kiosk',
      x - 2.9 * Math.sin(angle),
      0,
      z - 2.9 * Math.cos(angle),
    );
    stand.rotation.y = angle;
    const prop = put(exhibits[i], 0, 0, 0.17, stand);
    stand.add(dateBoard(T, item.dataset.date, white));
    const p = stand.position;
    obstacles.push({ x: p.x, z: p.z, r: 1.96 });
    ground(new T.CircleGeometry(2.14, 32), matShadow, p.x, 0.017, p.z);
    ground(new T.CircleGeometry(1.46, 48), ink, x, 0.115, z);
    const rim = ground(rimGeo, pink, x, 0.127, z);
    const stone = mesh(stoneGeo, pink, x, 1.3, z);
    stone.scale.y = 1.36;
    const jewel = mesh(
      new T.OctahedronGeometry(0.49),
      matOutline,
      0,
      0,
      0,
      stone,
    );
    jewel.renderOrder = 1;
    const lamp = mesh(
      new T.CircleGeometry(0.202, 16),
      pink,
      (i - 2) * 0.76,
      -1.91,
      0.82,
      dial,
    );
    const marker = ground(new T.PlaneGeometry(0.69, 0.69), white, x, 0.14, z);
    marker.rotation.z = Math.PI / 4;
    function sync() {
      stone.visible = item.dataset.locked === 'true';
      lamp.visible = marker.visible = !stone.visible;
      rim.material = stone.visible ? pink : white;
    }
    sync();
    panels.push({ prop, marker });
    marks.push({ x, z, stone, object: stand, sync });
  }
  marks.push({ x: 0, z: 17.3, object: exit, exit: true });

  const ray = new T.Raycaster();
  function pick(camera, x, y) {
    ray.setFromCamera({ x, y }, camera);
    const targets = marks.flatMap((m) =>
      [m.object, m.stone].filter((o) => o?.visible),
    );
    const hit = ray.intersectObjects(targets, true)[0];
    if (!hit) return -1;
    let part = hit.object;
    while (part.parent !== group) part = part.parent;
    if (part === exit) return -2;
    return marks.findIndex((m) => m.object === part || m.stone === part);
  }

  const low = new T.Vector3(-21, 3, -12.9),
    high = new T.Vector3(21, 12, 25);
  const target = new T.Vector3(),
    eye = new T.Vector3(),
    aim = new T.Vector3(),
    wide = new T.Vector3();
  let intro = 1,
    clock = 0,
    depart = 0,
    pan = 0,
    started = false;
  const count = () => panels.filter((o) => o.marker.visible).length;
  let wasComplete = count() === items.length;
  function view({ camera, p, yaw, pitch, dt, moving, manual, reduced, near }) {
    const collected = count(),
      complete = collected === items.length;
    if (complete && !wasComplete && !reduced) pan = 3.6;
    if (moving || manual || reduced || !complete) pan = 0;
    wasComplete = complete;
    if (!reduced) clock += dt;
    if (complete && !reduced) depart = (depart + dt * 9) % 100;
    else depart = 0;
    train.position.x = depart > 50 ? depart - 100 : depart;
    for (const [i, wheel] of wheels.entries())
      if (!reduced)
        wheel.rotation.z += (i ? 1 : -1) * dt * (complete ? 0.6 : 0.12);
    const ease = reduced || !started ? 1 : 1 - Math.exp(-dt * 5);
    started = true;
    // Each stamp moves the minute hand forward twelve minutes, regardless of order.
    minute.rotation.z +=
      (-TAU * (1 / 6 + collected / 5) - minute.rotation.z) * ease;
    hour.rotation.z += (TAU * (0.16 - collected / 60) - hour.rotation.z) * ease;
    second.rotation.z = 2.6 - (clock * TAU) / 60;
    panels.forEach(({ prop }, i) => {
      prop.position.y = 0.075 * Math.sin(clock * 1.8 + i);
      prop.rotation.y = 0.22 * Math.sin(clock + i);
      prop.scale.setScalar(near === i ? 1.09 : 1);
    });

    // Keep the arrival view until movement. The express reveal is interruptible.
    if (moving || manual) intro = 0;
    pan = Math.max(0, pan - dt);
    const blend = Math.max(intro, Math.min(1, pan * 2));
    const mobile = camera.aspect < 0.8;
    const boom = mobile ? 10.8 : 9.4;
    aim.copy(p);
    aim.y += 2.12;
    eye.set(Math.sin(yaw) * boom, 3.65 + pitch, Math.cos(yaw) * boom).add(aim);
    eye.clamp(low, high);
    const fov = T.MathUtils.clamp(
      (2 * Math.atan(0.7 / camera.aspect) * 180) / Math.PI,
      42,
      110,
    );
    eye.lerp(wide.set(0, 7.6, mobile ? 25 : 24), blend);
    aim.lerp(wide.set(0, 4.05, 0), blend);
    camera.fov +=
      ((mobile ? 61 : 52) + blend * (fov - (mobile ? 61 : 52)) - camera.fov) *
      ease;
    camera.updateProjectionMatrix();
    camera.position.lerp(eye, ease);
    target.lerp(aim, ease);
    camera.lookAt(target);
    const dx = camera.position.x - p.x,
      dz = camera.position.z - p.z;
    for (const { object } of marks) {
      const x = object.position.x - p.x,
        z = object.position.z - p.z;
      const t = (dx * x + dz * z) / (dx * dx + dz * dz || 1);
      object.visible = !(
        t > 0 &&
        t < 1.2 &&
        Math.hypot(x - t * dx, z - t * dz) < 2.4
      );
    }
  }
  return {
    group,
    marks,
    obstacles,
    pick,
    view,
    spawn: [0, 10, 0],
    walkable: (x, z) => Math.abs(x) < 17.35 && z > -12.45 && z < 19.5,
    fog: new T.Fog(0xe2dee8, 31, 81),
    hint: wasComplete
      ? '全駅の記録を集めました。列車が運行中です'
      : '時の駅　光る石を5つ集めて列車を動かそう',
    tint(value) {
      pink.color.set(value);
      trim.color.set(value);
    },
  };
}
