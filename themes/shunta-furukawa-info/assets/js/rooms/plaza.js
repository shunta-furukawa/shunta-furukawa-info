import { lettering } from '../room-sign.js';
import { createSet } from './set.js';

// Common entrance, walk camera and painted signs for the two leisure areas.
export function plaza({ T, model, color, paint }, arcade) {
  const set = createSet(T, model, color);
  const {
    group,
    obstacles,
    mesh,
    put,
    basic,
    marks,
    ground,
    white,
    pink,
    trim,
    ink,
  } = set;
  const dark = 0x11111e;
  const exit = put('Gate', 0, 0, arcade ? 18 : 17.6);
  exit.rotation.y = Math.PI;
  function sign(parent, word, w, h, y, z, tint = false) {
    const map = paint(768, 160, (c) => {
      c.textAlign = 'center';
      c.fillStyle = 'white';
      lettering(c, word, 384, 80, 725, 125);
    });
    const board = mesh(
      new T.PlaneGeometry(w, h),
      basic({ map, transparent: true }),
      0,
      y,
      z,
      parent,
    );
    if (tint) board.material.color = pink.color;
    return board;
  }
  sign(exit, 'LOBBY', 3.82, 0.79, 4, 0.34);
  const shadow = ground(
    new T.PlaneGeometry(31, 30),
    new T.ShadowMaterial({ opacity: 0.29 }),
    0,
    0.04,
    2,
  );
  shadow.receiveShadow = true;
  const pad = new T.CircleGeometry(1.38, 36),
    rim = new T.RingGeometry(1.25, 1.39, 36);
  function spot(x, z, object, radius) {
    const { position: p } = object;
    obstacles.push({ x: p.x, z: p.z, r: radius });
    ground(pad, ink, x, 0.053, z);
    const ring = ground(rim, pink, x, 0.072, z);
    const mark = { x, z, object, ring };
    marks.push(mark);
    return mark;
  }
  function finish() {
    marks.push({ x: 0, z: 15.4, object: exit, exit: true });
  }
  const eye = new T.Vector3(),
    target = new T.Vector3(),
    aim = new T.Vector3();
  const limit = new T.Vector3(16.5, 12, 18.9),
    min = new T.Vector3(-16.5, 3, -13);
  let first = true,
    intro = true,
    elapsed = 0;
  function cameraView(
    { camera, p, yaw, pitch, dt, moving, manual, reduced },
    reveal = false,
  ) {
    if (moving || manual) intro = false;
    if (!reduced) elapsed += dt;
    const wide = intro || reveal;
    if (wide) {
      eye.set(0, arcade ? 6.4 : 7.4, 21.7);
      aim.set(0, arcade ? 4.42 : 4.65, 0);
    } else {
      aim.copy(p);
      aim.y += 2.05;
      eye
        .set(Math.sin(yaw) * 9, 3.8 + pitch, Math.cos(yaw) * 9)
        .add(aim)
        .clamp(min, limit);
    }
    const ease = first || reduced ? 1 : 1 - Math.exp(-dt * 5);
    first = false;
    const fov = wide
      ? T.MathUtils.clamp(
          (360 / Math.PI) * Math.atan((arcade ? 0.674 : 0.598) / camera.aspect),
          46,
          114,
        )
      : camera.aspect < 0.8
        ? 65
        : 52;
    camera.fov += (fov - camera.fov) * ease;
    camera.updateProjectionMatrix();
    camera.position.lerp(eye, ease);
    target.lerp(aim, ease);
    camera.lookAt(target);
    const dx = camera.position.x - p.x,
      dz = camera.position.z - p.z;
    for (const m of marks) {
      const x = m.object.position.x - p.x,
        z = m.object.position.z - p.z,
        t = (dx * x + dz * z) / (dx * dx + dz * dz || 1);
      m.object.visible =
        !(m.exit && wide) &&
        !(
          t > 0 &&
          t < 1.2 &&
          Math.hypot(x - t * dx, z - t * dz) < (arcade ? 3 : 2.4)
        );
    }
    return elapsed;
  }
  const room = {
    group,
    obstacles,
    marks,
    pick: set.pick,
    spawn: [1.65, 7.4, 0],
    fog: new T.Fog(dark, 56, 108),
    tint(value) {
      pink.color.set(value);
      trim.color.set(value);
    },
  };
  return { room, sign, spot, finish, cameraView, ...set };
}
