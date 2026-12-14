import * as T from '../../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import { readFile } from 'node:fs/promises';
import { createAvatar } from '../../themes/shunta-furukawa-info/assets/js/explorer-avatar.js';

export const url = new URL('../../themes/shunta-furukawa-info/assets/models/explorer-a.glb', import.meta.url);
export async function loadAvatar() {
  const bytes = await readFile(url);
  return createAvatar(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
}

// Cast against the actual loaded GLB in the original logo's coordinate system.
// A face-only ray must still hit the visible landmark after batching.
export async function sampleHead() {
  const { player } = await loadAvatar();
  player.rotation.y = 0;
  player.updateMatrixWorld(true);
  const head = player.getObjectByName('Head');
  const scale = 3.23 / 854;
  return (x, y, back = false) => {
    const origin = new T.Vector3((x - 199) * 0.775 * scale, (854 - (y - 42) * 0.775) * scale, back ? -2 : 2);
    const ray = new T.Raycaster(origin, new T.Vector3(0, 0, back ? 1 : -1));
    const hit = ray.intersectObject(head, true)[0];
    return { color: hit?.object.material.name, depth: hit?.point.z };
  };
}
