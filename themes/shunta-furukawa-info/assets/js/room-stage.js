import * as T from './vendor/three.module.js';
import { createAvatar } from './explorer-avatar.js';
import {
  movementSpeed,
  movementVector,
  movePlayer,
} from './explorer-physics.js';
import { createMovementFrame, followYaw } from './explorer-camera.js';
import { jumpStep } from './explorer-save.js';
import { pavingMaterial, planarUV, plazaLighting } from './plaza-art.js';
import { batchStatic } from './world-shapes.js';

function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function dispose(group) {
  const materials = new Set();
  group.traverse((o) => {
    if (o.isMesh) {
      o.geometry.dispose();
      materials.add(o.material);
    }
  });
  for (const m of materials) {
    m.map?.dispose();
    m.dispose();
  }
  group.clear();
}
function build(room, labels, color) {
  const group = new T.Group();
  let parent = group;
  const mats = new Map();
  function mesh(geometry, tone, x, y, z) {
    if (!mats.has(tone))
      mats.set(
        tone,
        tone.isTexture
          ? new T.MeshBasicMaterial({ map: tone, toneMapped: false })
          : tone === color
            ? new T.MeshBasicMaterial({ color, toneMapped: false })
            : new T.MeshStandardMaterial({ color: tone, roughness: 0.78 }),
      );
    const o = new T.Mesh(geometry, mats.get(tone));
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  const ink = 0x14141c,
    rail = 0x51515f,
    light = 0xf5f5f9;
  const box = (x, y, z, w, h, d, col) =>
    mesh(new T.BoxGeometry(w, h, d), col, x, y, z);
  const tutorial = room === 'tutorial',
    doors = room === 'lobby' || tutorial;

  // Open central plaza. Each exhibit faces the center, with an approach circle.
  const marks = [],
    obstacles = [];
  const ground = new T.Mesh(
    planarUV(new T.CylinderGeometry(16.4, 16, 1, 96)),
    pavingMaterial(0x393943),
  );
  ground.position.y = -0.5;
  ground.receiveShadow = true;
  group.add(ground);
  function ring(r, width, y, tone) {
    mesh(new T.RingGeometry(r - width, r, 120), tone, 0, y, 0).rotation.x =
      -Math.PI / 2;
  }
  ring(15.9, 0.16, 0.014, color);
  ring(5, 0.06, 0.014, light);
  ring(4.8, 0.12, 0.012, color);
  ring(2.1, 0.065, 0.016, rail);
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI) / 32,
      dx = Math.sin(a),
      dz = Math.cos(a);
    box(16 * dx, 0.39, 16 * dz, 1.58, 0.78, 0.22, ink).rotation.y = a;
    box(
      16 * dx,
      0.83,
      16 * dz,
      1.54,
      0.07,
      0.25,
      i % 4 ? rail : color,
    ).rotation.y = a;
    const h = 4 + ((i * 13) % 17),
      r = 32 + (i % 5) * 3;
    box(
      r * dx,
      h / 2 - 2,
      r * dz,
      4,
      h,
      5,
      i % 3 ? 0x1b1b24 : 0x292932,
    ).rotation.y = a;
    for (let j = 1; j < h - 2; j += 2) {
      box(
        (r - 2.53) * dx,
        j,
        (r - 2.53) * dz,
        3.3,
        0.16,
        0.04,
        (j + i) % 9 ? rail : color,
      ).rotation.y = a;
    }
    if (i % 4 === 0)
      box(4.46 * dx, 0.024, 4.46 * dz, 0.14, 0.02, 0.42, light).rotation.y = a;
  }
  if (tutorial) {
    for (let z = -6; z <= 4; z += 2) {
      for (const d of [-1, 1]) box(d * 1.7, 0.025, z, 0.09, 0.03, 1.32, color);
    }
  }
  batchStatic(group);
  function sign(x, y, z, width, height, code, title) {
    const tex = paint(768, 288, (c, w, h) => {
      c.fillStyle = '#101125';
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.fillStyle = color;
      c.font = 'bold 48px sans-serif';
      c.fillText(code, w / 2, 84, w - 58);
      c.fillStyle = 'white';
      c.font = '900 87px sans-serif';
      c.fillText(title, w / 2, 209, w - 76);
    });
    mesh(new T.PlaneGeometry(width, height), tex, x, y, z);
  }

  const contents = tutorial ? ['LOBBY'] : labels;
  contents.forEach((title, i) => {
    const angle = (i - (contents.length - 1) / 2) * 0.69;
    const sin = Math.sin(angle),
      cos = Math.cos(angle);
    parent = new T.Group();
    parent.position.set(9 * sin, 0, -9 * cos);
    parent.rotation.y = -angle;
    const x = 0,
      tone = color;
    marks.push({ x: 9 * sin, z: -9 * cos, angle, object: parent });
    for (const dx of [-1.5, 0, 1.5])
      obstacles.push({
        x: 11.2 * sin + dx * cos,
        z: -11.2 * cos + dx * sin,
        r: 1.03,
      });
    ring(1.44, 0.11, 0.025, color);
    ring(1.27, 0.04, 0.023, light);
    for (let j = 0; j < 3; j++)
      box(0, 0.02, 2 + j * 0.8, 0.13, 0.025, 0.45, color);
    const code = tutorial
      ? 'EXIT'
      : String(i + 1).padStart(2, '0') + '   /   ' + room.toUpperCase();
    if (doors) {
      box(x, 2.36, -2.45, 4.15, 4.72, 1.12, ink);
      for (const s of [-1, 1]) {
        box(x + s * 0.84, 2.04, -1.85, 1.57, 4, 0.14, rail);
        box(x + s * 1.78, 2.13, -1.62, 0.12, 4.22, 0.16, tone);
        box(x + s * 0.85, 2.55, -1.75, 0.95, 0.6, 0.12, ink);
        box(x + s * 0.85, 2.55, -1.66, 0.72, 0.34, 0.06, tone);
        box(x + s * 1.6, 0.018, -0.65, 0.13, 0.028, 2.14, tone);
      }
      box(x, 4.25, -1.62, 3.67, 0.15, 0.16, tone);
      box(x, 5.07, -2.01, 4.15, 1.59, 0.5, rail);
      sign(x, 5.07, -1.72, 4, 1.48, code, title);
    } else {
      box(x, 0.48, -2.17, 3.8, 0.97, 1.94, ink);
      box(x, 0.98, -2.17, 3.9, 0.09, 2, color);
      if (room === 'skills') {
        for (let j = 0; j < 4; j++) {
          box(x, 1.35 + j * 0.62, -2.21, 2.9, 0.56, 1.42, rail);
          for (let n = 0; n < 8; n++)
            box(
              x - 1.15 + n * 0.23,
              1.35 + j * 0.62,
              -1.48,
              0.1,
              0.26,
              0.1,
              ink,
            );
          box(x + 1, 1.35 + j * 0.62, -1.48, 0.4, 0.08, 0.1, color);
        }
      } else if (room === 'works') {
        // Each exhibit has a distinct silhouette, even before opening the text.
        const key = document.querySelectorAll('#works article')[i].id;
        const panel = (w, h) => {
          box(x, 2.56, -2, w, h, 0.4, ink);
          box(x, 2.56, -1.78, w - 0.22, h - 0.22, 0.08, rail);
        };
        if (key === 'works-live') {
          panel(3.3, 2.1);
          mesh(new T.CircleGeometry(0.73, 3), color, x, 2.56, -1.71);
          box(x, 1.31, -2, 0.27, 0.54, 0.21, light);
        } else if (key === 'works-scale') {
          for (let j = 0; j < 5; j++)
            box(
              x - 1.16 + j * 0.58,
              1.3 + j * 0.24,
              -2,
              0.41,
              0.54 + j * 0.48,
              0.7,
              j === 4 ? color : light,
            );
        } else if (key === 'works-delivery') {
          for (let j = -1; j <= 1; j++) {
            box(
              x + j,
              2.56 + j * 0.76,
              -2,
              0.75,
              0.75,
              0.75,
              j ? light : color,
            );
            if (j < 1)
              box(
                x + j + 0.5,
                2.94 + j * 0.76,
                -2,
                0.2,
                1.2,
                0.14,
                rail,
              ).rotation.z = -0.92;
          }
        } else if (key === 'works-marketing') {
          mesh(
            new T.TorusGeometry(0.94, 0.33, 12, 36, 4.55),
            color,
            x,
            2.53,
            -2,
          );
          mesh(
            new T.TorusGeometry(0.94, 0.33, 12, 20, 1.47),
            light,
            x + 0.17,
            2.36,
            -2,
          ).rotation.z = 4.68;
        } else if (key === 'works-mobile') {
          panel(1.54, 2.7);
          for (let j = 0; j < 3; j++)
            box(
              x - 0.35 + j * 0.35,
              2.5 + 0.26 * Math.sin(j * 3.9),
              -1.68,
              0.25,
              0.25,
              0.13,
              color,
            );
          box(x, 1.58, -1.68, 0.42, 0.08, 0.1, light);
        } else {
          mesh(new T.OctahedronGeometry(1.2), color, x, 2.56, -2.18);
          mesh(
            new T.TorusGeometry(1.4, 0.036, 8, 42),
            light,
            x,
            2.56,
            -2.18,
          ).rotation.x = 1.08;
        }
      } else if (room === 'feed' || room === 'contact') {
        for (let j = -5; j <= 5; j++) {
          const h = 1.15 + 0.8 * Math.cos(j * 1.8 + i);
          box(x + j * 0.27, 2.32, -2, 0.15, h, 0.3, j % 2 ? light : color);
        }
      } else if (room === 'playroom') {
        box(x, 2.28, -2, 2.64, 2.65, 1.1, rail);
        box(x, 2.56, -1.39, 2.25, 1.5, 0.2, ink);
        for (let j = 0; j < 5; j++)
          box(
            x - 0.83 + j * 0.4,
            2.37 + 0.22 * Math.sin(j * 2),
            -1.24,
            0.2,
            0.22,
            0.2,
            color,
          );
        box(x, 1.55, -1.15, 2.74, 0.26, 0.86, ink);
        for (let j = -1; j <= 1; j++)
          mesh(
            new T.SphereGeometry(0.14, 10, 8),
            j ? color : light,
            x + 0.59 * j,
            1.72,
            -1.07,
          );
      } else {
        mesh(new T.TorusGeometry(1.02, 0.105, 8, 48), color, x, 2.56, -2.18);
        box(x, 2.85, -2, 0.08, 0.68, 0.1, light);
        const angle = (i * Math.PI) / 3;
        box(
          x + 0.3 * Math.cos(angle),
          2.56 + 0.3 * Math.sin(angle),
          -2,
          0.66,
          0.08,
          0.1,
          light,
        ).rotation.z = angle;
      }
      sign(x, 4.97, -1.96, 4.6, 1.72, code, title);
    }

    batchStatic(parent);
    group.add(parent);
  });
  return { group, marks, obstacles };
}

export async function createStage(host, modelURL, { inspect, task, fail }) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 1, 0.1, 180);
  const lighting = plazaLighting(world, renderer);
  renderer.shadowMap.type = T.PCFShadowMap;
  const avatar = await createAvatar(modelURL).catch((e) => {
    renderer.dispose();
    throw e;
  });
  const { player } = avatar;
  const canvas = renderer.domElement;
  host.appendChild(canvas);
  const chip = new T.Mesh(
    new T.OctahedronGeometry(0.54),
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  chip.position.set(0, 2.48, -1);
  world.add(player, chip);
  const button = document.getElementById('inspect'),
    stick = document.getElementById('stick');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = { x: 0, z: 0, id: null },
    keys = new Set(),
    movement = createMovementFrame();
  const ground = () => ({ phase: 'ground', y: 0, v: 0 });
  const target = new T.Vector3(),
    offset = new T.Vector3(),
    velocity = new T.Vector3();
  let jump = ground(),
    stage,
    room,
    labels,
    near = -1,
    paused = true,
    frame,
    previous,
    first = true;
  let yaw = 0,
    pitch = 0,
    walking = 0,
    drag,
    manualUntil = 0;
  function resize() {
    if (!host.clientWidth || !host.clientHeight) return;
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
    first = true;
  }
  new ResizeObserver(resize).observe(host);
  function clear() {
    keys.clear();
    movement.reset();
    velocity.set(0, 0, 0);
    walking = 0;
    drag = null;
    pad.x = pad.z = 0;
    pad.id = null;
    stick.firstElementChild.style.transform = '';
    document
      .querySelectorAll('.pressed')
      .forEach((b) => b.classList.remove('pressed'));
  }
  function rebuild(color) {
    if (stage) {
      world.remove(stage.group);
      dispose(stage.group);
    }
    stage = build(room, labels, color);
    world.add(stage.group);
    lighting.setAccent(color);
    avatar.setAccent(color);
    chip.material.color.set(color);
  }
  function place(x, z, angle) {
    clear();
    jump = ground();
    first = true;
    pitch = 0;
    yaw = -angle;
    manualUntil = 0;
    player.position.set(x, 0, z);
    player.rotation.y = yaw + Math.PI;
    near = -2;
    button.disabled = true;
  }
  function enter(id, items, color) {
    room = id;
    labels = items;
    rebuild(color);
    chip.visible = id === 'tutorial';
    if (id === 'tutorial') place(0, 5, 0);
    else if (id === 'lobby') place(0, 1, 0);
    else place(0, 0, stage.marks[0].angle + 0.24);
    resize();
  }
  function focus(i) {
    const m = stage.marks[i];
    if (!m || i === near) return;
    place(m.x * 0.73, m.z * 0.73, m.angle);
  }
  function interact() {
    if (!paused && near >= 0) inspect(near);
  }
  function press(k) {
    if (paused) return;
    if (k === 'jump' && ['land', 'ground'].includes(jump.phase)) {
      jump = { phase: 'launch', delay: 0.04, y: 0, v: 0 };
      task('jump');
    }
    keys.add(k);
  }
  const controls = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'forward',
    ArrowDown: 'back',
    a: 'left',
    d: 'right',
    w: 'forward',
    s: 'back',
    Shift: 'run',
    ' ': 'jump',
    q: 'q',
    e: 'e',
  };
  const key = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  window.addEventListener('keydown', (e) => {
    if (
      e.defaultPrevented ||
      paused ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.target.closest?.('input,textarea,select')
    )
      return;
    const k = key(e);
    if (k === ' ' && e.target.closest?.('button,a,summary')) return;
    if (k === 'f' && !e.repeat) {
      interact();
      return;
    }
    if (Object.hasOwn(controls, k)) {
      e.preventDefault();
      if (!e.repeat) press(controls[k]);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(controls[key(e)]));
  window.addEventListener('blur', clear);
  document.querySelectorAll('[data-key]').forEach((b) => {
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      b.classList.add('pressed');
      press(b.dataset.key);
    };
    b.onlostpointercapture = () => {
      keys.delete(b.dataset.key);
      b.classList.remove('pressed');
    };
    b.onclick = (e) => {
      if (e.detail === 0) {
        press(b.dataset.key);
        keys.delete(b.dataset.key);
      }
    };
  });
  button.onclick = interact;
  function steer(e) {
    if (e.pointerId !== pad.id) return;
    const r = stick.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dz = e.clientY - r.top - r.height / 2;
    const range = r.width * 0.36,
      scale = Math.max(range, Math.hypot(dx, dz));
    pad.x = dx / scale;
    pad.z = dz / scale;
    stick.firstElementChild.style.transform =
      'translate(' + pad.x * range + 'px,' + pad.z * range + 'px)';
  }
  stick.onpointerdown = (e) => {
    if (pad.id !== null) return;
    pad.id = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    steer(e);
  };
  stick.onpointermove = steer;
  stick.onlostpointercapture = (e) => {
    if (e.pointerId === pad.id) {
      pad.x = pad.z = 0;
      pad.id = null;
      stick.firstElementChild.style.transform = '';
    }
  };
  canvas.onpointerdown = (e) => {
    host.focus({ preventScroll: true });
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    yaw = drag.yaw - (e.clientX - drag.x) * 0.006;
    pitch = T.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.015, -2, 4);
    manualUntil = performance.now() + 1400;
    task('look');
  };
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === drag?.id) drag = null;
  };
  const down = (k) => Number(keys.has(k));
  function draw(time) {
    const dt = Math.min(0.05, (time - previous) / 1000);
    previous = time;
    if (keys.has('q') || keys.has('e')) {
      yaw += (down('q') - down('e')) * 1.6 * dt;
      manualUntil = time + 1400;
      task('look');
    }
    const manual = !!drag || time < manualUntil;
    const ix = pad.x + down('right') - down('left'),
      iz = pad.z + down('back') - down('forward');
    const run = keys.has('run') || Math.hypot(pad.x, pad.z) > 0.9;
    const v = movementVector(ix, iz, movement.resolve(ix, iz, yaw, manual));
    const speed = movementSpeed(run, jump.phase),
      ease = 1 - Math.exp(-dt * (ix || iz ? 15 : 20));
    velocity.x += (v.x * speed - velocity.x) * ease;
    velocity.z += (v.z * speed - velocity.z) * ease;
    if (!ix && !iz && velocity.length() < 0.3) velocity.set(0, 0, 0);
    const p = player.position;
    const dest = movePlayer(
      p,
      { x: velocity.x * dt, z: velocity.z * dt },
      stage.obstacles,
      (x, z) => Math.hypot(x, z) < 15.25,
    );
    const distance = Math.hypot(dest.x - p.x, dest.z - p.z),
      moving = distance > 0.0001;
    if (moving) {
      task('move');
      if (run) task('run');
      const delta = Math.atan2(velocity.x, velocity.z) - player.rotation.y;
      player.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 14);
    }
    walking = moving ? walking + dt : 0;
    jump = jumpStep(jump, dt);
    p.set(dest.x, jump.y, dest.z);
    avatar.animate(
      dt,
      moving,
      run,
      jump.phase,
      reduced.matches,
      dt ? distance / dt : 0,
    );
    if (chip.visible) {
      if (!reduced.matches) chip.rotation.y = time * 0.002;
      if (Math.hypot(p.x, p.z - chip.position.z) < 1.08 && p.y < 1.45) {
        chip.visible = false;
        task('chip');
      }
    }
    const index = stage.marks.findIndex(
      (m) => Math.hypot(m.x - p.x, m.z - p.z) < 3.25,
    );
    if (index !== near) {
      near = index;
      button.disabled = index < 0;
      button.textContent =
        room === 'tutorial' || room === 'lobby'
          ? '入る'
          : room === 'contact'
            ? '選ぶ'
            : '調べる';
      document
        .querySelectorAll('.directory a')
        .forEach((a, i) =>
          a.classList.toggle('near', room === 'lobby' && index === i),
        );
    }
    yaw = followYaw(
      yaw,
      player.rotation.y,
      dt,
      moving && walking > 0.3 && !manual && !reduced.matches,
    );
    const boom = camera.aspect < 0.8 ? 10.5 : 9;
    target.copy(p);
    target.y += 2.35;
    offset
      .set(Math.sin(yaw) * boom, 3.35 + pitch, Math.cos(yaw) * boom)
      .add(target);
    camera.position.lerp(
      offset,
      first || reduced.matches ? 1 : 1 - Math.exp(-10 * dt),
    );
    camera.lookAt(target);
    first = false;
    // Hide only exhibits between the eye and the avatar when orbiting behind them.
    const dx = camera.position.x - p.x,
      dz = camera.position.z - p.z;
    for (const m of stage.marks) {
      const x = m.x * 1.25 - p.x,
        z = m.z * 1.25 - p.z;
      const t = (x * dx + z * dz) / (dx * dx + dz * dz || 1);
      m.object.visible = !(
        t > 0 &&
        t < 1.2 &&
        Math.hypot(x - t * dx, z - t * dz) < 2.9
      );
    }
    lighting.follow(p, stage.marks[near], dt);
    renderer.render(world, camera);
    frame = requestAnimationFrame(draw);
  }
  function pause(value) {
    paused = value;
    cancelAnimationFrame(frame);
    clear();
    if (!value) {
      resize();
      previous = performance.now();
      frame = requestAnimationFrame(draw);
    }
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    pause(true);
    fail();
  });
  return { enter, focus, pause, setColor: rebuild };
}
