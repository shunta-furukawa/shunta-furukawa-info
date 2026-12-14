import * as T from '../../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
// Run with npm test. Update goldens only after inspecting the changed design.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { PNG } from 'pngjs';
import { studio } from './studio.mjs';
import { loadAvatar } from '../../tests/helpers/load-avatar.mjs';

const { player, animate } = await loadAvatar();
const { scene, frame, ortho, gl } = studio(480, 900, 2);
console.log(gl.getParameter(gl.RENDERER));
scene.add(player);
function check(name, png) {
  const file = new URL('../previews/' + name + '.png', import.meta.url);
  if (process.argv.includes('--update')) {
    writeFileSync(file, PNG.sync.write(png));
    return;
  }
  const reference = PNG.sync.read(readFileSync(file));
  assert.equal(reference.width, png.width);
  assert.equal(reference.height, png.height);
  let diff = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    if ([0, 1, 2].some((c) => Math.abs(reference.data[i + c] - png.data[i + c]) > 16)) diff++;
  }
  // Allow minor driver rasterization differences at edges.
  assert.ok(diff <= 0.001 * png.width * png.height, name + ': ' + diff + ' different pixels');
  console.log(name, diff);
}
let camera = ortho();
function sheet(name, views, setup) {
  const output = new PNG({ width: 480 * views.length, height: 900 });
  for (const [i, yaw] of views.entries()) {
    player.rotation.y = (yaw * Math.PI) / 180;
    if (setup) setup(i);
    PNG.bitblt(frame(camera), output, 0, 0, 480, 900, i * 480, 0);
  }
  check(name, output);
}
sheet('turnaround', [0, -45, -90, 180]);
camera = ortho(1.62, 4.25);
sheet('movement', [-35, -60, -70, -20], (i) => {
  for (let j = 0; j < [45, 48, 38, 10][i]; j++)
    animate(1 / 60, i > 0, i === 2, i === 3 ? 'air' : 'ground', false);
});

// Portrait framing from explorer-scene at neutral pitch, without the town.
const portrait = studio(390, 844, 1);
const avatar = await loadAvatar();
portrait.scene.add(avatar.player);
const chase = new T.PerspectiveCamera(52, 390 / 844, 0.1, 180);
chase.position.set(0, 7.8, 10.5);
chase.lookAt(0, 1.6, 0);
const strip = new PNG({ width: 1170, height: 844 });
for (const [i, angle] of [0, -45, 180].entries()) {
  avatar.player.rotation.y = (angle * Math.PI) / 180;
  if (i === 2) avatar.setAccent(0x007dbf);
  PNG.bitblt(portrait.frame(chase), strip, 0, 0, 390, 844, i * 390, 0);
}
check('portrait', strip);
