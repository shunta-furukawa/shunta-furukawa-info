import * as T from './vendor/three.module.js';
import { createAvatar } from './explorer-avatar.js';
import { WALK_SPEED, RUN_SPEED } from './explorer-physics.js';
import { batchStatic } from './world-shapes.js';

// The skyline is painted once, behind the playable 3D platform.
function paint(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function skyline(accent, room) {
  return paint(1440, 1200, (c, w, h) => {
    let seed = 83;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    const gradient = c.createLinearGradient(0, 0, 0, 950);
    gradient.addColorStop(0, '#11102e');
    gradient.addColorStop(0.41, '#503675');
    gradient.addColorStop(0.69, accent);
    gradient.addColorStop(0.89, '#ffc49e');
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const x = random() * w,
        y = random() * 550,
        s = random() * 3;
      c.fillStyle = '#fdf0ffe0';
      c.fillRect(x, y, s, s);
      if (i % 14 === 0) {
        c.fillRect(x - 6, y, 14, 2);
        c.fillRect(x, y - 6, 2, 14);
      }
    }
    const x = room === 'feed' ? 360 : 995,
      y = 376;
    const glow = c.createRadialGradient(x, y, 152, x, y, 338);
    glow.addColorStop(0, '#ffad9270');
    glow.addColorStop(1, '#ff718300');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.save();
    c.beginPath();
    c.arc(x, y, 157, 0, Math.PI * 2);
    c.clip();
    const sun = c.createLinearGradient(0, y - 157, 0, y + 157);
    sun.addColorStop(0, '#fff8da');
    sun.addColorStop(1, '#ffb297');
    c.fillStyle = sun;
    c.fillRect(0, 0, w, y + 20);
    for (let j = 0; j < 8; j++)
      c.fillRect(x - 160, y + 23 + j * 19, 320, 15 - 1.6 * j);
    c.restore();
    for (let layer = 0; layer < 3; layer++) {
      for (let left = -30; left < w;) {
        const width = 36 + Math.floor(random() * 105),
          roof = 602 + layer * 106 - random() * (180 + 50 * layer);
        c.fillStyle = ['#714578', '#442e63', '#231f44'][layer];
        c.fillRect(left, roof, width, h);
        c.fillRect(left + width * 0.16, roof - 14, width * 0.5, 16);
        if (random() > 0.6) {
          c.fillRect(left + 10, roof - 73, 3, 74);
          c.fillStyle = accent;
          c.fillRect(left + 8, roof - 74, 7, 7);
        }
        for (let u = left + 10; u < left + width - 8; u += 14)
          for (let v = roof + 18; v < 875; v += 24) {
            c.fillStyle =
              random() > 0.74
                ? random() > 0.5
                  ? '#ffc397'
                  : accent
                : '#a59cfc33';
            c.fillRect(u, v, 7, 10);
          }
        left += width + 4;
      }
    }
  });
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
  const group = new T.Group(),
    mats = new Map();
  function mesh(geometry, tone, x, y, z) {
    if (!mats.has(tone))
      mats.set(
        tone,
        tone.isTexture
          ? new T.MeshBasicMaterial({ map: tone })
          : new T.MeshStandardMaterial({ color: tone, roughness: 0.78 }),
      );
    const o = new T.Mesh(geometry, mats.get(tone));
    o.position.set(x, y, z);
    group.add(o);
    return o;
  }
  const ink = 0x17182d,
    rail = 0x444569,
    light = 0xfff6ea;
  const box = (x, y, z, w, h, d, col) =>
    mesh(new T.BoxGeometry(w, h, d), col, x, y, z);
  const tutorial = room === 'tutorial',
    doors = room === 'lobby' || tutorial;
  const marks = tutorial ? [3.9] : labels.map((_, i) => i * 5.6);
  const end = marks.at(-1) || 0,
    mid = tutorial ? 0 : end / 2,
    length = tutorial ? 22 : end + 20;
  box(mid, -0.54, 0, length, 1, 7.5, ink);
  for (let i = 0; i < length / 2; i++) {
    const x = mid - length / 2 + 1 + i * 2;
    box(x, -0.05, 0, 1.97, 0.1, 7.44, i % 2 ? 0x535373 : 0x50506f);
    box(x, -0.61, 3.76, 1.88, 0.7, 0.09, rail);
    box(x, -0.61, 3.82, 1.48, 0.44, 0.06, ink);
    box(x, 0.62, -3.4, 0.08, 1.24, 0.08, ink);
    box(x, 0.012, 1.2, 0.8, 0.018, 0.06, light);
    if (i % 3 === 0) box(x, -0.56, 3.87, 1, 0.08, 0.08, color);
  }
  for (const y of [0.46, 1.17]) box(mid, y, -3.4, length, 0.085, 0.085, rail);
  for (const z of [-1.45, 2.88])
    box(mid, 0.015, z, length, 0.025, 0.074, color);
  box(mid, -0.16, 3.78, length, 0.08, 0.08, color);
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
  if (tutorial) {
    sign(-3.05, 4.45, -2.5, 5.42, 1.94, '00   /   TRAINING', 'START   →');
    for (const x of [-5.22, -0.87]) box(x, 1.97, -2.68, 0.18, 3.94, 0.22, ink);
  }
  marks.forEach((x, i) => {
    const title = labels[i] || 'LOBBY';
    const tone =
      room === 'lobby'
        ? document
            .querySelectorAll('.directory a')
            [i].style.getPropertyValue('--tint')
        : color;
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
    for (let j = -1; j <= 1; j++)
      box(x + j * 0.26, 0.02, 0.66, 0.13, 0.03, 0.36, color);
  });
  return { group: batchStatic(group), marks, end };
}
export async function createStage(host, modelURL, { inspect, task, fail }) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const world = new T.Scene(),
    camera = new T.OrthographicCamera(-7, 7, 6, -6, 0.1, 120);
  const { player, animate, setAccent } = await createAvatar(modelURL).catch(
    (e) => {
      renderer.dispose();
      throw e;
    },
  );
  // Reuse the active harbor character color without writing game progress.
  function restoreAccent() {
    try {
      const saved = JSON.parse(localStorage.getItem('shunta-save-slots-v1'));
      const color = saved?.slots?.[saved.active]?.color;
      if (/^#[0-9a-f]{6}$/i.test(color)) setAccent(color);
    } catch {}
  }
  restoreAccent();
  window.addEventListener('pageshow', restoreAccent);
  host.appendChild(renderer.domElement);
  world.add(player, new T.HemisphereLight(0xfffaff, 0xaaa6ff, 1.85));
  const sun = new T.DirectionalLight(0xffede1, 2.35);
  sun.position.set(-6, 9, 4);
  world.add(sun);
  const shadow = new T.Mesh(
    new T.CircleGeometry(0.87, 36),
    new T.MeshBasicMaterial({
      color: 0x121227,
      transparent: true,
      opacity: 0.65,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.y = 0.48;
  world.add(shadow);
  const chip = new T.Mesh(
    new T.OctahedronGeometry(0.42),
    new T.MeshStandardMaterial({ color: 0xffc346, emissive: 0x8a3704 }),
  );
  world.add(chip);
  const keys = new Set(),
    button = document.getElementById('inspect');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let room,
    stage,
    near = -1,
    paused = false,
    frame = 0,
    previous = 0,
    vy = 0,
    x = 0,
    y = 0,
    speed = 0,
    heading = 0,
    goal = null,
    cam = 0,
    half = 0;
  function resize() {
    const w = Math.max(1, host.clientWidth),
      h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    const span = Math.max(10.5, (14.3 * h) / w);
    half = (span * w) / h / 2;
    camera.left = -half;
    camera.right = half;
    camera.top = span / 2;
    camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    const map = world.background;
    if (map) {
      const aspect = w / h / 1.2;
      map.repeat.set(Math.min(1, aspect), Math.min(1, 1 / aspect));
      map.offset.set((1 - map.repeat.x) / 2, (1 - map.repeat.y) / 2);
    }
  }
  new ResizeObserver(resize).observe(host);
  function clear() {
    keys.clear();
    goal = null;
    speed = 0;
    document
      .querySelectorAll('.pressed')
      .forEach((b) => b.classList.remove('pressed'));
  }
  function enter(id, labels, color) {
    clear();
    room = id;
    if (stage) {
      world.remove(stage.group);
      dispose(stage.group);
      world.background.dispose();
    }
    world.background = skyline(color, id);
    stage = build(id, labels, color);
    world.add(stage.group);
    x = id === 'tutorial' ? -3.6 : id === 'lobby' ? 5.6 : -1.36;
    if (id === 'contact') x = 0;
    cam = id === 'tutorial' ? 0 : id === 'lobby' ? x : x + 1.36;
    player.rotation.y = heading = 0;
    y = vy = 0;
    near = -2;
    chip.visible = id === 'tutorial';
    resize();
  }
  function focus(index) {
    if (stage.marks[index] !== undefined) {
      clear();
      cam = stage.marks[index];
      x = cam - 1.36;
      heading = 0;
    }
  }
  function interact() {
    if (near >= 0 && !paused) inspect(near);
  }
  function press(k) {
    if (paused) return;
    if (k === 'jump' && y === 0) {
      vy = 7.8;
      task('jump');
    }
    if (k === 'left' || k === 'right') goal = null;
    keys.add(k);
  }
  const controls = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    a: 'left',
    d: 'right',
    Shift: 'run',
    ' ': 'jump',
    ArrowUp: 'jump',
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
        const k = b.dataset.key;
        if (k === 'left' || k === 'right')
          goal = x + (k === 'left' ? -1 : 1) * 2;
        else {
          press(k);
          keys.delete(k);
        }
      }
    };
  });
  button.onclick = interact;
  host.onclick = (e) => {
    const at =
      cam +
      (((e.clientX - host.getBoundingClientRect().left) / host.clientWidth) *
        2 -
        1) *
        half;
    const index = stage.marks.findIndex((m) => Math.abs(at - m) < 2.1);
    if (index >= 0 && index === near) interact();
    else
      goal =
        index >= 0
          ? stage.marks[index] -
            (room === 'tutorial' || room === 'lobby' ? 0 : 1.36)
          : at;
  };
  function draw(time) {
    const dt = Math.min(0.04, (time - previous) / 1000);
    previous = time;
    const run = keys.has('run');
    const direction =
      goal === null
        ? Number(keys.has('right')) - Number(keys.has('left'))
        : Math.sign(goal - x);
    const last = x;
    speed +=
      (direction * (run ? RUN_SPEED : WALK_SPEED) - speed) *
      (1 - Math.exp(-dt * 17));
    x += speed * dt;
    if (
      goal !== null &&
      (Math.abs(goal - x) < 0.06 || (goal - x) * (goal - last) <= 0)
    ) {
      x = goal;
      speed = 0;
      goal = null;
    }
    const limit = room === 'tutorial' ? -5 : -2;
    x = T.MathUtils.clamp(x, limit, stage.end + 2);
    if (last === x && direction) goal = null;
    const moving = Math.abs(x - last) > 0.001;
    if (moving) {
      task('move');
      if (run) task('run');
      heading = (Math.sign(x - last) * Math.PI) / 2;
    } else if (!direction) heading = 0;
    if (y > 0 || vy > 0) {
      vy -= 20 * dt;
      y = Math.max(0, y + vy * dt);
    }
    player.position.set(x, y, 0.32);
    player.rotation.y +=
      (heading - player.rotation.y) * (1 - Math.exp(-dt * 15));
    animate(
      dt,
      moving,
      run,
      y > 0 ? 'air' : 'ground',
      reduced.matches,
      dt ? Math.abs(x - last) / dt : 0,
    );
    shadow.position.set(x, 0.044, 0.32);
    if (chip.visible) {
      chip.position.set(
        0,
        1.1 + (reduced.matches ? 0 : 0.13 * Math.sin(time * 0.004)),
        0.35,
      );
      chip.rotation.y = reduced.matches ? 0.4 : time * 0.002;
      if (Math.abs(x) < 0.72 && y < 1.4) {
        chip.visible = false;
        task('chip');
      }
    }
    const index = stage.marks.findIndex((m) => Math.abs(x - m) < 1.9);
    if (near !== index) {
      near = index;
      button.disabled = index < 0;
      button.textContent =
        room === 'lobby' || room === 'tutorial'
          ? '入る'
          : room === 'contact'
            ? '選ぶ'
            : '調べる';
      document
        .querySelectorAll('.directory a')
        .forEach((a, i) =>
          a.classList.toggle('near', i === index && room === 'lobby'),
        );
    }
    const target = room === 'tutorial' ? 0 : room === 'lobby' ? x : x + 1.36;
    cam += (target - cam) * (reduced.matches ? 1 : 1 - Math.exp(-dt * 10));
    camera.position.set(cam, 8.3, 23);
    camera.lookAt(cam, 2.3, 0);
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
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    pause(true);
    fail();
  });
  return { enter, focus, pause };
}
