import * as T from './vendor/three.module.js';
import { icon, portrait } from './keepsakes.js';

function texture(c) {
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function mesh(parent, geometry, props, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(
    geometry,
    new T.MeshBasicMaterial({ toneMapped: false, ...props }),
  );
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
// One model unit spans the width of the badge. The print, case, strap and
// rivet are separate so the side and back remain visible during the turn.
function badge(parent, color) {
  const shape = new T.Shape();
  shape.moveTo(-0.46, -0.31);
  shape.lineTo(0.46, -0.31);
  shape.lineTo(0.5, -0.27);
  shape.lineTo(0.5, 0.27);
  shape.lineTo(0.46, 0.31);
  shape.lineTo(-0.46, 0.31);
  shape.lineTo(-0.5, 0.27);
  shape.lineTo(-0.5, -0.27);
  shape.closePath();
  mesh(
    parent,
    new T.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelSize: 0.014,
      bevelThickness: 0.012,
      bevelSegments: 2,
    }),
    { color: 0x9998ac },
    0,
    -0.06,
    -0.02,
  );
  const front = new T.ShapeGeometry(shape);
  const { position, uv } = front.attributes;
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) + 0.5, position.getY(i) / 0.62 + 0.5);
  mesh(parent, front, { map: texture(portrait()) }, 0, -0.06, 0.039);
  mesh(parent, new T.BoxGeometry(0.122, 0.19, 0.092), { color }, 0, 0.33, 0);
  mesh(
    parent,
    new T.TorusGeometry(0.043, 0.018, 8, 20, Math.PI),
    { color },
    0,
    0.422,
    0,
  ).rotation.y = Math.PI / 2;
  mesh(
    parent,
    new T.SphereGeometry(0.023, 12, 8),
    { color: 0xffffff },
    0,
    0.33,
    0.047,
  );
  mesh(parent, new T.BoxGeometry(1, 0.045, 0.012), { color }, 0, -0.24, -0.034);
}
function burst(color) {
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const g = c.getContext('2d');
  g.translate(384, 384);
  const gradient = g.createRadialGradient(0, 0, 30, 0, 0, 376);
  gradient.addColorStop(0, 'white');
  gradient.addColorStop(0.26, color + '89');
  gradient.addColorStop(1, color + '00');
  g.fillStyle = gradient;
  g.fillRect(-384, -384, 768, 768);
  for (let i = 0; i < 36; i++) {
    g.rotate(Math.PI / 18);
    g.fillStyle = i % 3 ? '#ffffff38' : color + '89';
    const r = 220 + 145 * Math.sin(i * 17) ** 2;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-7, r * 0.59);
    g.lineTo(0, r);
    g.lineTo(7, r * 0.59);
    g.fill();
    if (i % 3 === 0) {
      g.fillStyle = '#fff';
      g.fillRect(-2, r - 13, 4, 26);
      g.fillRect(-10, r - 2, 20, 4);
    }
  }
  g.strokeStyle = '#ffffff8a';
  for (const r of [178, 186, 253]) {
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.stroke();
  }
  return texture(c);
}
// Render on the existing context. Stop rendering once the reward settles.
export function reveal({
  renderer,
  world,
  camera,
  player,
  stage,
  id,
  color,
  origin,
  reduced,
  dispose,
}) {
  const scene = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 20);
  lens.position.z = 10;
  const prize = new T.Group();
  scene.add(prize);
  const card = id === 'profile';
  if (card) badge(prize, color);
  else
    mesh(prize, new T.PlaneGeometry(1, 1), {
      map: texture(icon(id)),
      transparent: true,
      side: T.DoubleSide,
    });
  const shade = mesh(
    scene,
    new T.PlaneGeometry(2, 2),
    { color: 0x090819, transparent: true, depthWrite: false },
    0,
    0,
    -3,
  );
  const halo = mesh(
    scene,
    new T.PlaneGeometry(3.4, 3.4),
    { map: burst(color), transparent: true, depthWrite: false },
    0,
    0,
    -2,
  );
  shade.renderOrder = -2;
  halo.renderOrder = -1;
  const start = performance.now(),
    angle = stage.needle?.rotation.y,
    base = camera.zoom,
    near = camera.near;
  // Frame the compass from the side of the player, even on a return trip.
  const eye = camera.position.clone(),
    facing = camera.quaternion.clone();
  const shot = camera.clone();
  const bearing = Math.atan2(player.position.x, player.position.z) + 0.16;
  shot.position.set(16 * Math.sin(bearing), 5.8, 16 * Math.cos(bearing));
  shot.lookAt(0, 4.45, 0);
  const visible = stage.needle?.visible;
  if (card) stage.needle.visible = true;
  let frame, closing, finish;
  function draw(now) {
    const t = reduced ? 1 : Math.min(1, (now - start) / 1150);
    const u = closing ? (reduced ? 1 : Math.min(1, (now - closing) / 490)) : 0;
    const a = 1 - (1 - Math.max(0, (t - 0.21) / 0.79)) ** 3;
    const w = camera.aspect;
    lens.left = -w;
    lens.right = w;
    lens.updateProjectionMatrix();
    if (card) {
      const mix = reduced ? 0 : Math.min(1, t * 2) * (1 - u);
      camera.position.lerpVectors(eye, shot.position, mix);
      camera.quaternion.copy(facing).slerp(shot.quaternion, mix);
      camera.near = near + 4.5 * mix; // Keep the two garden sculptures behind the near plane.
      camera.zoom = base * (1 + 0.05 * mix);
      camera.updateMatrixWorld();
      camera.updateProjectionMatrix();
      stage.needle.rotation.y = angle + Math.PI * 2 * a;
    }
    const from = origin.clone().project(camera);
    const to = player
      .localToWorld(new T.Vector3(0, 1.65, -0.42))
      .project(camera);
    const x = Math.min(0.85, Math.max(-0.85, from.x)),
      y = Math.min(0.5, Math.max(-0.5, from.y));
    prize.position.set(
      w * (x * (1 - a) + to.x * u * u),
      y * (1 - a) +
        0.26 * a +
        (to.y - 0.26) * u * u +
        0.15 * Math.sin(u * Math.PI),
      0,
    );
    prize.rotation.set(
      0.07,
      (1 - a) * 4.7 + 0.17 - u * 3,
      -0.085 + 0.06 * Math.sin(t * Math.PI),
    );
    const size = Math.min(w * 1.16, 0.82);
    prize.scale.setScalar(
      size * a * (1 - u * u) * (1 + 0.11 * Math.sin(t * Math.PI * 2) ** 2),
    );
    shade.scale.x = w;
    shade.material.opacity = 0.55 * a * (1 - u);
    halo.position.set(prize.position.x, prize.position.y, -2);
    halo.scale.setScalar(size * a * (1 - u));
    halo.rotation.z = t * 0.43;
    renderer.render(world, camera);
    renderer.autoClear = false;
    try {
      renderer.clearDepth();
      renderer.render(scene, lens);
    } finally {
      renderer.autoClear = true;
    }
    if (u === 1) finish();
    else if (t < 1 || closing) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
  return {
    pack(done) {
      cancelAnimationFrame(frame);
      closing = performance.now();
      finish = done;
      frame = requestAnimationFrame(draw);
    },
    stop() {
      cancelAnimationFrame(frame);
      camera.near = near;
      camera.zoom = base;
      camera.updateProjectionMatrix();
      if (card) {
        camera.position.copy(eye);
        camera.quaternion.copy(facing);
        stage.needle.rotation.y = angle;
        stage.needle.visible = visible;
      }
      dispose(scene);
    },
  };
}
