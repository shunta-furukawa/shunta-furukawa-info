import { icon } from './keepsakes.js';
import { reveal } from './room-reveal.js';
import { gatesFor, crossing } from './room-gates.js';
import { lettering, loadLettering } from './room-sign.js';
import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { createAvatar } from './explorer-avatar.js';
import { RUN_SPEED, movementVector, movePlayer } from './explorer-physics.js';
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
function gallery(room, labels, color, exhibit) {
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
  const tutorial = room === 'tutorial';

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
  function placard(code, title) {
    return paint(768, 288, (c, w, h) => {
      c.fillStyle = '#101125';
      c.fillRect(0, 0, w, h);
      c.textAlign = 'center';
      c.fillStyle = color;
      lettering(c, code, w / 2, 65, w - 58, 48);
      c.fillStyle = 'white';
      lettering(c, title, w / 2, 178, w - 76, 94);
    });
  }
  function sign(x, y, z, width, height, code, title) {
    return mesh(
      new T.PlaneGeometry(width, height),
      placard(code, title),
      x,
      y,
      z,
    ).material;
  }

  const contents = tutorial
    ? ['LOBBY']
    : labels.map((item) =>
        item.dataset.locked === 'true' ? '？？？' : item.dataset.stop,
      );
  contents.forEach((title, i) => {
    const angle = (i - (contents.length - 1) / 2) * 0.69;
    const sin = Math.sin(angle),
      cos = Math.cos(angle);
    parent = new T.Group();
    parent.position.set(9 * sin, 0, -9 * cos);
    parent.rotation.y = -angle;
    const x = 0;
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
    if (!tutorial) {
      box(x, 0.48, -2.17, 3.8, 0.97, 1.94, ink);
      box(x, 0.98, -2.17, 3.9, 0.09, 2, color);
    }
    exhibit({
      T,
      box,
      mesh,
      sign,
      i,
      id: labels[i]?.id,
      color,
      light,
      ink,
      rail,
      title,
      code,
    });
    if (!tutorial) {
      marks[i].sign = sign(x, 4.97, -1.96, 4.6, 1.72, code, title);
    }

    batchStatic(parent);
    if (labels[i]?.dataset.locked !== undefined) {
      const stone = mesh(new T.OctahedronGeometry(0.49), color, 0, 1.25, 0);
      stone.scale.y = 1.28;
      const outline = mesh(new T.OctahedronGeometry(0.5), light, 0, 0, 0);
      outline.material = new T.MeshBasicMaterial({
        color: light,
        wireframe: true,
      });
      stone.add(outline);
      marks[i].stone = stone;
      stone.visible = labels[i].dataset.locked === 'true';
      // Changes in collection status need only one new sign texture.
      marks[i].sync = () => {
        const locked = labels[i].dataset.locked === 'true';
        if (stone.visible === locked) return;
        stone.visible = locked;
        const material = marks[i].sign;
        material.map.dispose();
        material.map = placard(
          code,
          locked ? '？？？' : labels[i].dataset.stop,
        );
      };
    }
    group.add(parent);
  });

  if (!tutorial) {
    parent = new T.Group();
    parent.position.set(0, 0, 11);
    parent.rotation.y = Math.PI;
    for (const side of [-1, 1]) box(side * 2.1, 2, -1, 0.36, 4, 0.38, color);
    sign(0, 4.52, -1, 4.8, 1.7, 'EXIT', 'LOBBY');
    ring(1.54, 0.1, 0.024, color);
    batchStatic(parent);
    group.add(parent);
    marks.push({ x: 0, z: 11, angle: Math.PI, object: parent, exit: true });
  }
  const ray = new T.Raycaster();
  function pick(camera, x, y) {
    ray.setFromCamera({ x, y }, camera);
    const hit = ray
      .intersectObjects(
        marks.filter((m) => m.object.visible).map((m) => m.object),
        true,
      )
      .find((hit) => hit.object.visible && hit.object.parent.visible);
    if (!hit) return -1;
    const mark = marks.find(
      (m) => m.object === hit.object.parent || m.stone === hit.object.parent,
    );
    return mark?.exit ? -2 : marks.indexOf(mark);
  }
  return { group, marks, obstacles, pick };
}

export async function createStage(
  host,
  modelURL,
  { inspect, task, fail, hint },
) {
  const letteringReady = loadLettering();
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
  await letteringReady;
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

  let active, accent, galleryExhibit;
  const night = world.background,
    nightFog = world.fog;
  const transit = document.getElementById('transit');
  const container = host.parentElement;
  const setBusy = (value) => {
    transit.hidden = !value;
    container.setAttribute('aria-busy', String(value));
    if (value) transit.querySelector('strong').textContent = room.toUpperCase();
  };
  function removeStage() {
    if (!stage) return;
    world.background = night;
    world.fog = nightFog;
    world.remove(stage.group);
    stage.background?.dispose();
    stage.dispose?.();
    dispose(stage.group);
    stage = undefined;
    renderer.renderLists.dispose();
  }
  function leave() {
    active?.abort();
    active = null;
    pause(true);
    removeStage();
    galleryExhibit = undefined;
    button.disabled = true;
    delete container.dataset.loaded;
    setBusy(false);
  }
  function setColor(color) {
    accent = color;
    lighting.setAccent(color);
    avatar.setAccent(color);
    chip.material.color.set(color);
    if (!stage) return;
    if (stage.tint) stage.tint(color);
    else {
      removeStage();
      stage = gallery(room, labels, accent, galleryExhibit);
      stage.gates = gatesFor(room, stage.marks);
      world.add(stage.group);
    }
  }
  function refreshItems() {
    if (!stage) return;
    near = -3;
    button.disabled = true;
    for (const mark of stage.marks) mark.sync?.();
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
    near = -3;
    button.disabled = true;
  }

  // Only the latest navigation can publish a scene. GLTF parsing can outlive fetch.
  async function enter(section, items, color, previousId) {
    leave();
    room = section.id;
    camera.fov = 52;
    labels = items;
    setColor(color);
    setBusy(true);
    active = new AbortController();
    const { signal } = active;
    try {
      const module = await import(section.dataset.src);
      if (signal.aborted) return;
      let next;
      if (section.dataset.model) {
        const res = await fetch(section.dataset.model, { signal });
        if (!res.ok) throw new Error('Scene HTTP ' + res.status);
        const gltf = await new GLTFLoader().parseAsync(
          await res.arrayBuffer(),
          '',
        );
        if (signal.aborted) {
          dispose(gltf.scene);
          return;
        }
        next = module.build({
          T,
          paint,
          itemMap(id) {
            const map = new T.CanvasTexture(icon(id));
            map.colorSpace = T.SRGBColorSpace;
            const atlas = document.getElementById('item-atlas');
            if (!atlas.naturalWidth)
              atlas.addEventListener(
                'load',
                () => {
                  if (!signal.aborted) map.needsUpdate = true;
                },
                { once: true },
              );
            return map;
          },
          model: gltf.scene,
          previousId,
          profile: document.getElementById('profile'),
          items,
          color: accent,
        });
      } else {
        galleryExhibit = module.exhibit;
        next = gallery(room, labels, accent, galleryExhibit);
      }
      stage = next;
      stage.gates = gatesFor(room, stage.marks);
      if (stage.background) world.background = stage.background;
      if (stage.fog) world.fog = stage.fog;
      world.add(stage.group);
      chip.visible = room === 'tutorial';
      if (stage.spawn) place(...stage.spawn);
      else if (room === 'tutorial') place(0, 5, 0);
      else place(0, 0, stage.marks[0].angle);
      if (stage.hint) hint(stage.hint);
      else if (
        room !== 'lobby' &&
        labels.some((item) => item.dataset.locked === 'true')
      )
        hint('アイテムに近づいて「拾う」');
      pause(false);
    } catch (error) {
      if (signal.aborted) return;
      console.warn(error);
      leave();
      fail();
    }
  }
  function interact() {
    if (!paused && !frozen && near !== -3) inspect(near);
  }
  function press(k) {
    if (paused || frozen) return;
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
    ' ': 'jump',
    q: 'q',
    e: 'e',
  };
  const key = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  window.addEventListener('keydown', (e) => {
    if (
      e.defaultPrevented ||
      frozen ||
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
    const range = r.width * 0.31;
    const distance = Math.hypot(dx, dz);
    const active = distance > r.width * 0.075;
    pad.x = active ? dx / distance : 0;
    pad.z = active ? dz / distance : 0;
    const travel = Math.min(distance, range);
    stick.firstElementChild.style.transform =
      'translate(' + pad.x * travel + 'px,' + pad.z * travel + 'px)';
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
    if (paused) return;
    host.focus({ preventScroll: true });
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch };
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId !== drag?.id) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6)
      drag.moved = true;
    yaw = drag.yaw - (e.clientX - drag.x) * 0.006;
    pitch = T.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * 0.015, -2, 4);
    manualUntil = performance.now() + 1400;
    task('look');
  };
  canvas.onpointerup = (e) => {
    if (!stage?.pick || paused || drag?.id !== e.pointerId || drag.moved)
      return;
    const r = canvas.getBoundingClientRect();
    const hit = stage.pick(
      camera,
      ((e.clientX - r.left) / r.width) * 2 - 1,
      1 - ((e.clientY - r.top) / r.height) * 2,
    );
    if (hit === -1) return;
    if (hit === -4) {
      if (document.getElementById('profile').dataset.locked === 'false') return;
      if (near === -1) inspect(-1);
      else hint('コンパスのそばで調べよう');
      return;
    }
    if (labels[hit]?.dataset.locked === 'true' && hit !== near) {
      hint(
        'アイテムに近づいて「' +
          (stage.action || (stage.operate ? '起動' : '拾う')) +
          '」',
      );
      return;
    }
    inspect(hit);
  };
  canvas.onlostpointercapture = (e) => {
    if (e.pointerId === drag?.id) drag = null;
  };
  const down = (k) => Number(keys.has(k));
  function draw(time) {
    if (paused || !stage) return;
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
    const v = movementVector(ix, iz, movement.resolve(ix, iz, yaw, manual));
    const speed = RUN_SPEED,
      ease = 1 - Math.exp(-dt * (ix || iz ? 15 : 20));
    velocity.x += (v.x * speed - velocity.x) * ease;
    velocity.z += (v.z * speed - velocity.z) * ease;
    if (!ix && !iz && velocity.length() < 0.3) velocity.set(0, 0, 0);
    const p = player.position;
    const dest = movePlayer(
      p,
      { x: velocity.x * dt, z: velocity.z * dt },
      stage.obstacles,
      stage.walkable ?? ((x, z) => Math.hypot(x, z) < (stage.radius ?? 15.25)),
    );
    const gate = crossing(stage.gates, p, dest);
    if (gate !== null) {
      pause(true);
      inspect(gate);
      return;
    }
    const distance = Math.hypot(dest.x - p.x, dest.z - p.z),
      moving = distance > 0.0001;
    if (moving) {
      task('move');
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
      true,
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
    if (!reduced.matches)
      for (const { stone } of stage.marks) {
        if (!stone?.visible) continue;
        stone.position.y = 1.3 + 0.12 * Math.sin(time * 0.003);
      }
    const found = stage.marks.findIndex(
      (m) => Math.hypot(m.x - p.x, m.z - p.z) < 3.25,
    );
    // -3 is out of reach, -2 is the lobby exit and -1 opens the compass.
    const index = stage.marks[found]?.exit
      ? -2
      : found >= 0
        ? found
        : room === 'lobby' &&
            document.getElementById('profile').dataset.locked === 'true' &&
            Math.hypot(p.x, p.z) < 7
          ? -1
          : -3;
    if (index !== near) {
      near = index;
      button.disabled =
        index === -3 ||
        labels[index]?.dataset.locked === 'false' ||
        stage.gates.some((gate) => gate.index === index);
      button.textContent =
        index === -2
          ? 'ロビーへ'
          : index === -1
            ? '調べる'
            : room === 'lobby'
              ? (labels[index]?.querySelector('strong')?.textContent || '') +
                'へ'
              : room === 'tutorial'
                ? '入る'
                : labels[index]?.dataset.locked === 'true'
                  ? stage.operate
                    ? stage.action || '起動'
                    : '拾う'
                  : labels[index]?.dataset.locked === 'false'
                    ? '取得済み'
                    : stage.marks[index]?.action || '調べる';
      if (!button.disabled) document.getElementById('hint').hidden = true;
    }
    yaw = followYaw(
      yaw,
      player.rotation.y,
      dt,
      moving && walking > 0.3 && !manual && !reduced.matches,
    );
    if (stage.view)
      stage.view({
        camera,
        p,
        yaw,
        pitch,
        dt,
        first,
        moving,
        manual,
        reduced: reduced.matches,
        near,
        time,
      });
    else {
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
    }
    first = false;
    for (const { stone } of stage.marks)
      if (stone?.visible) {
        stone.quaternion.copy(camera.quaternion);
        if (!reduced.matches) stone.rotateZ(0.07 * Math.sin(time * 0.002));
      }
    lighting.follow(p, stage.marks[near], dt);
    renderer.render(world, camera);
    if (!transit.hidden) {
      setBusy(false);
      container.dataset.loaded = room;
    }
    if (frozen) pause(true);
    else frame = requestAnimationFrame(draw);
  }
  let frozen = false;
  function freeze(value) {
    frozen = value;
    if (stage && transit.hidden && paused !== value) pause(value);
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
  return {
    enter,
    leave,
    setColor,
    refreshItems,
    freeze,
    reveal(id) {
      const origin =
        id === 'profile'
          ? new T.Vector3(0, 2.68, 0)
          : stage.marks[labels.findIndex((item) => item.id === id)].stone
              .position;
      return reveal({
        renderer,
        world,
        camera,
        player,
        stage,
        id,
        color: accent,
        origin,
        reduced: reduced.matches,
        dispose,
      });
    },
    get receipt() {
      return stage?.receipt;
    },
    get operate() {
      return stage?.operate;
    },
  };
}
