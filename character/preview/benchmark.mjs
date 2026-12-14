// Character-only frame time with synchronous GPU completion. Excludes readback.
import * as T from '../../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { studio } from './studio.mjs';
import { loadAvatar } from '../../tests/helpers/load-avatar.mjs';
const { scene, renderer, gl } = studio(390, 844, 1);
const { player, animate } = await loadAvatar();
scene.add(player);
const camera = new T.PerspectiveCamera(52, 390 / 844, 0.1, 180);
camera.position.set(0, 7.8, 10.5);
camera.lookAt(0, 1.6, 0);
const times = [];
for (let frame = -30; frame < 120; frame++) {
  const start = performance.now();
  animate(1 / 60, true, true, 'ground', false);
  renderer.render(scene, camera);
  gl.finish();
  if (frame >= 0) times.push(performance.now() - start);
}
if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL error');
times.sort((a, b) => a - b);
console.log(gl.getParameter(gl.RENDERER), renderer.info.render, {
  medianMs: (times[59] + times[60]) / 2,
  p95Ms: times[113]
});
