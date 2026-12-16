import { lettering } from '../room-sign.js';
// Ferry terminal / Blender source in scripts/harbor/lobby.py.
// Dependency injection keeps Three.js, input and the avatar in one shared bundle.
const gates = ['Career', 'Works', 'Skills', 'Feed', 'Play'];
const TAU = 2 * Math.PI;
const pier = 24.45;
const radius = 21.4;
const at = (angle, r) => [Math.sin(angle) * r, -Math.cos(angle) * r];

function sky(c, w, h) {
  const gradient = c.createLinearGradient(0, h * 0.18, 0, h * 0.54);
  gradient.addColorStop(0, '#78849b');
  gradient.addColorStop(0.65, '#c4c7d2');
  gradient.addColorStop(0.91, '#fffdf8');
  gradient.addColorStop(1, '#f7f4fa');
  c.fillStyle = gradient;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) {
    const x = (i * w) / 29,
      y = h * (0.34 + 0.048 * Math.sin(i * 12.17));
    c.fillStyle = '#ffffff85';
    c.beginPath();
    for (let j = 0; j < 9; j++) {
      const r = 4 + 16 * (1 + Math.sin(j * 15 + i));
      c.moveTo(x + j * 17 + r, y);
      c.ellipse(x + j * 17, y, r, r * 0.68, 0, 0, TAU);
    }
    c.fill();
  }
}
function waves(c, w, h) {
  c.fillStyle = '#a4afbe';
  c.fillRect(0, 0, w, h);
  let state = 12;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1500; i++) {
    c.fillStyle = ['#ffffff7a', '#eff3ff55', '#59617836'][i % 3];
    c.fillRect(
      random() * w,
      random() * h,
      random() * 42 + 5,
      random() * 2 + 0.8,
    );
  }
}
function stone(c, w, h) {
  c.fillStyle = '#e4e2e5';
  c.fillRect(0, 0, w, h);
  c.translate(w / 2, h / 2);
  c.scale(w / (2 * pier), h / (2 * pier));
  const circle = (r) => {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.stroke();
  };
  c.lineWidth = 0.026;
  for (let i = -11; i <= 11; i++) {
    c.fillStyle = '#8b8a9961';
    c.fillRect(-25, i * 2.6, 50, 0.021);
    c.fillRect(i * 2.6, -25, 0.021, 50);
    c.fillStyle = '#ffffff9c';
    c.fillRect(-25, i * 2.6 + 0.024, 50, 0.021);
    c.fillRect(i * 2.6 + 0.024, -25, 0.021, 50);
  }
  c.strokeStyle = '#9693a3';
  for (const r of [5.15, 10.5, 17.3, 18, 22.3]) circle(r);
  c.lineWidth = 0.46;
  c.strokeStyle = '#585969';
  circle(17.65);
  c.lineWidth = 0.15;
  circle(5.4);
  for (let j = 0; j < 80; j++) {
    c.rotate(TAU / 80);
    c.fillStyle = '#555565';
    c.fillRect(-0.03, 5.6, 0.06, j % 5 ? 0.13 : 0.39);
  }
  // Bake low frequency contact shadows into the pavement once per entry.
  function shade(x, z, rx, rz) {
    c.save();
    c.translate(x, z);
    c.scale(rx, rz);
    const g = c.createRadialGradient(0, 0, 0.45, 0, 0, 1);
    g.addColorStop(0, '#191522a0');
    g.addColorStop(1, '#20192c00');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  shade(0.48, 0, 5.9, 5.9);
  for (const s of [-1, 1]) shade(11.7 * s, 11.5, 4.8, 3.48);
  for (let i = -2; i <= 2; i++) {
    c.save();
    c.rotate(i * 0.476);
    shade(0.4, -21, 6.44, 3.43);
    c.fillStyle = '#332f452e';
    for (const s of [-1, 1]) {
      const x = 3.2 * s;
      c.beginPath();
      c.moveTo(x - 1, -19.83);
      c.lineTo(x + 1, -19.83);
      c.lineTo(x + 2.66, -23);
      c.lineTo(x + 0.66, -23);
      c.fill();
      shade(x, -21.22, 2, 2.68);
    }
    c.restore();
  }
}
function sign(c, w, h, label) {
  c.fillStyle = '#19191f';
  c.fillRect(0, 0, w, h);
  c.fillStyle = 'white';
  lettering(c, label, w / 2, h / 2, w * 0.92, 106);
}
function symbol(c, w, h, i) {
  c.translate(w / 2, h / 2);
  c.scale(w / 100, h / 100);
  c.lineWidth = 5;
  c.strokeStyle = 'white';
  c.fillStyle = 'white';
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const line = (...pts) => {
    c.beginPath();
    for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
    c.stroke();
  };
  const arc = (r, a = 0, b = TAU) => {
    c.beginPath();
    c.arc(0, 0, r, a, b);
    c.stroke();
  };
  arc(46);
  if (i === 0) {
    arc(25);
    line(0, -15, 0, 0, 13, 7);
  }
  if (i === 1) {
    c.strokeRect(-26, -20, 52, 40);
    line(-24, 12, -10, -2, 0, 6, 12, -8, 24, 6);
    c.fillRect(-16, -13, 6, 6);
  }
  if (i === 2) {
    arc(18);
    arc(6);
    for (let k = 0; k < 8; k++) {
      c.rotate(TAU / 8);
      c.fillRect(-4, 18, 8, 9);
    }
  }
  if (i === 3) {
    arc(3);
    for (const r of [16, 28])
      for (let j = 0; j < 2; j++) {
        c.rotate(Math.PI);
        arc(r, -0.85, 0.85);
      }
  }
  if (i === 4) {
    line(
      -18,
      -16,
      18,
      -16,
      26,
      12,
      22,
      17,
      10,
      9,
      -10,
      9,
      -22,
      17,
      -26,
      12,
      -18,
      -16,
    );
    line(-15, -3, -7, -3);
    line(-11, -7, -11, 1);
    c.fillRect(7, -4, 4, 4);
    c.fillRect(12, -9, 4, 4);
  }
}

export function build({ T, paint, model, items, color, previousId, profile }) {
  const group = new T.Group(),
    marks = [],
    obstacles = [{ x: 0, z: 0, r: 4.42 }];
  const fog = new T.FogExp2(0xefedf3, 0.008);
  const basic = (options) =>
    new T.MeshBasicMaterial({ toneMapped: false, ...options });
  const plain = basic({ vertexColors: true, side: T.DoubleSide });
  const trim = basic({ vertexColors: true, side: T.DoubleSide, color });
  const pink = basic({ color });
  const white = basic({ color: 0xffffff });
  const parts = new Map();
  for (const mesh of [...model.children]) {
    const key = mesh.name.replace(/_Pink$/, '');
    if (!parts.has(key)) parts.set(key, new T.Group());
    mesh.material.dispose();
    mesh.material = key === mesh.name ? plain : trim;
    parts.get(key).add(mesh);
  }
  function add(geometry, material, x, y, z, parent = group) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function put(key, x = 0, y = 0, z = 0, angle = 0) {
    const obj = parts.get(key).clone();
    obj.position.set(x, y, z);
    obj.rotation.y = -angle;
    group.add(obj);
    return obj;
  }
  function flat(obj) {
    obj.rotation.x = -Math.PI / 2;
    return obj;
  }
  const ocean = paint(512, 512, waves);
  ocean.wrapS = ocean.wrapT = T.RepeatWrapping;
  ocean.repeat.set(11, 11);
  flat(add(new T.PlaneGeometry(245, 245), basic({ map: ocean }), 0, -2.6, 0));
  const dome = add(
    new T.SphereGeometry(144, 36, 18),
    basic({ side: T.BackSide, map: paint(2048, 1024, sky), fog: false }),
    0,
    0,
    0,
  );
  dome.scale.x = -1;
  const pavement = paint(1536, 1536, stone);
  pavement.anisotropy = 4;
  flat(add(new T.CircleGeometry(pier, 112), basic({ map: pavement }), 0, 0, 0));
  const shadow = flat(
    add(
      new T.CircleGeometry(pier, 96),
      new T.ShadowMaterial({ opacity: 0.36 }),
      0,
      0.012,
      0,
    ),
  );
  shadow.receiveShadow = true;
  put('Pier');
  put('Coast');
  put('Dial');
  const needle = put('Needle', 0, 2.68, 0);
  needle.rotation.order = 'YXZ';
  needle.rotation.z = 0.63;
  needle.rotation.x = -0.28;
  const boat = put('Ferry', 6, -2.3, -46);
  for (const s of [-1, 1]) {
    put('Garden', s * 11.7, 0, 11.5, s * 0.38);
    obstacles.push({ x: s * 11.7, z: 11.5, r: 2.34 });
    for (const d of [0.5, 1.5, 2.5, 3.5, 4.5, 5.5]) {
      const angle = s * d * 0.476;
      const [x, z] = at(angle, 23.4);
      put('Banner', x, 0, z, angle);
    }
  }
  const compass = add(
    new T.CylinderGeometry(3.3, 4.3, 5, 24),
    new T.MeshBasicMaterial({ visible: false }),
    0,
    2.5,
    0,
  );
  // Billboard the clue so it stays legible from all five return paths.
  const icon = paint(128, 128, (c) => {
    c.translate(64, 64);
    c.rotate(Math.PI / 4);
    c.fillStyle = '#101019';
    c.fillRect(-44, -44, 88, 88);
    c.fillStyle = '#fff';
    c.fillRect(-37, -37, 74, 74);
    c.rotate(-Math.PI / 4);
    c.fillStyle = '#101019';
    c.fillRect(-6, -27, 12, 34);
    c.fillRect(-6, 14, 12, 12);
  });
  const clue = add(
    new T.PlaneGeometry(2, 2),
    basic({ map: icon, color, alphaTest: 0.5 }),
    0,
    5.6,
    0,
  );
  clue.userData.index = -4;
  compass.userData.index = -4;
  const rays = [],
    targets = [compass, clue];
  gates.forEach((key, i) => {
    const angle = (i - 2) * 0.476;
    const [x, z] = at(angle, radius);
    const gate = put(key, x, 0, z, angle);
    const [ax, az] = at(angle, radius - 2.45);
    const link = items.find(
      (a) => a.hash === '#' + (key === 'Play' ? 'playroom' : key.toLowerCase()),
    );
    const index = items.indexOf(link);
    marks[index] = { x: ax, z: az, angle, object: gate, link };
    for (const dx of [-3.92, -2.76, 2.76, 3.92]) {
      obstacles.push({
        x: x + dx * Math.cos(angle),
        z: z + dx * Math.sin(angle),
        r: 1.04,
      });
    }
    const marquee = key === 'Play';
    const label = paint(512, 144, (c, w, h) =>
      sign(c, w, h, key.toUpperCase()),
    );
    add(
      new T.PlaneGeometry(marquee ? 4.42 : 4.87, 1.4),
      basic({ map: label, fog: false }),
      0,
      marquee ? 6.48 : 5.88,
      marquee ? 2.04 : 1.69,
      gate,
    );
    const hit = add(
      new T.PlaneGeometry(8.26, 9.5),
      new T.MeshBasicMaterial({ visible: false }),
      0,
      4.75,
      2.28,
      gate,
    );
    hit.userData.index = index;
    targets.push(hit);
    const path = new T.Group();
    path.rotation.y = -angle;
    group.add(path);
    const trail = flat(
      add(new T.PlaneGeometry(0.2, 16.64), pink, 0, 0.028, -12.52, path),
    );
    const beacon = flat(
      add(new T.CircleGeometry(1.48, 48), pink, 0, 0.044, -11.83, path),
    );
    const icon = paint(256, 256, (c, w, h) => symbol(c, w, h, i));
    flat(
      add(
        new T.PlaneGeometry(2.93, 2.93),
        basic({ map: icon, transparent: true, depthWrite: false }),
        0,
        0.052,
        -11.83,
        path,
      ),
    );
    const pulse = flat(
      add(new T.PlaneGeometry(0.16, 1.34), white, 0, 0.06, -8, path),
    );
    rays[index] = { trail, pulse, beacon };
  });
  const ray = new T.Raycaster();
  function pick(camera, x, y) {
    ray.setFromCamera({ x, y }, camera);
    const result = ray
      .intersectObjects(targets, false)
      .find((h) => h.object.visible && h.object.parent.visible);
    return result?.object.userData.index ?? -1;
  }
  const target = new T.Vector3(),
    eye = new T.Vector3(),
    aim = new T.Vector3();
  // Return at the inside approach point, facing the compass. Only first arrivals
  // use the wide establishing shot from the far side of the square.
  const origin = marks.find((m) => m.link.hash === '#' + previousId);
  let opening = !origin,
    mix = 0;
  function view({
    camera,
    p,
    yaw,
    pitch,
    dt,
    first,
    moving,
    manual,
    reduced,
    near,
    time,
  }) {
    if (moving || manual) opening = false;
    mix = opening ? 1 : reduced ? 0 : Math.max(0, mix - dt * 1.55);
    const a = camera.aspect;
    const boom = a < 0.8 ? 10.5 : 9;
    target.copy(p);
    target.y += 2.35;
    eye
      .set(Math.sin(yaw) * boom, 3.35 + pitch, Math.cos(yaw) * boom)
      .add(target);
    // Fit all five façades on arrival, then ease back to the usual chase camera.
    const fov = T.MathUtils.clamp(
      (2 * Math.atan(0.57 / a) * 180) / Math.PI,
      33,
      93,
    );
    camera.fov = 52 + (fov - 52) * mix;
    camera.updateProjectionMatrix();
    eye.lerp(
      aim.set(-2.5 * T.MathUtils.clamp((0.9 - a) * 2.4, 0, 1), 8.1, 30.6),
      mix,
    );
    target.lerp(aim.set(0, 2.62, 0), mix);
    camera.position.lerp(eye, first || reduced ? 1 : 1 - Math.exp(-10 * dt));
    camera.lookAt(target);
    dome.position.copy(camera.position);
    const dx = camera.position.x - p.x,
      dz = camera.position.z - p.z;
    function blocks(x, z, r) {
      const t = ((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz || 1);
      return (
        t > 0 && t < 1.15 && Math.hypot(x - p.x - t * dx, z - p.z - t * dz) < r
      );
    }
    clue.visible = profile?.dataset.locked === 'true' && near !== -1;
    clue.quaternion.copy(camera.quaternion);
    clue.position.y = 5.6 + (reduced ? 0 : 0.16 * Math.sin(time * 0.004));
    needle.visible = !blocks(0, 0, 3.95);
    let active = near;
    let closest = Infinity;
    for (const [i, m] of marks.entries()) {
      const gate = m.object.position;
      m.object.visible = !blocks(gate.x, gate.z, 4.6);
      const dist = Math.hypot(p.x - m.x, p.z - m.z);
      if (near < 0 && dist < closest) {
        closest = dist;
        active = i;
      }
    }
    if (profile?.dataset.locked === 'false' && near < 0) {
      const next = marks.findIndex((m) => m.link?.dataset?.pending === 'true');
      if (next >= 0) active = next;
    } else if (opening) active = -1;
    const goal = active < 0 ? -0.32 : marks[active].angle - Math.PI / 2;
    const diff = goal - needle.rotation.y;
    needle.rotation.y +=
      Math.atan2(Math.sin(diff), Math.cos(diff)) *
      (reduced ? 1 : 1 - Math.exp(-dt * 7));
    needle.position.y = 2.68 + (reduced ? 0 : 0.09 * Math.sin(time * 0.002));
    if (!reduced) {
      boat.position.x = 26 * Math.sin(0.000105 * time + 0.35);
      boat.position.y = -2.3 + 0.08 * Math.sin(time * 0.0017);
      ocean.offset.x = time * 0.000011;
    }
    rays.forEach(({ trail, pulse, beacon }, i) => {
      const selected = i === active;
      trail.scale.x = selected ? 2.18 : 1;
      beacon.scale.setScalar(selected ? 1.1 : 1);
      pulse.visible = selected && !reduced;
      if (pulse.visible) pulse.position.z = -5 - ((time * 0.006) % 14);
    });
  }
  return {
    group,
    fog,
    marks,
    obstacles,
    needle,
    spawn: origin
      ? [origin.x, origin.z, origin.angle + Math.PI]
      : [-5.5, 13, 0],
    radius: 23.58,
    pick,
    view,
    tint(value) {
      clue.material.color.set(value);
      trim.color.set(value);
      pink.color.set(value);
    },
  };
}
