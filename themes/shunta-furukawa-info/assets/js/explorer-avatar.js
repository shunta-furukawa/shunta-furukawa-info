import * as T from './vendor/three.module.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// Only this outer wrapper changes world position or heading. GLB animation
// channels stay relative to their own pivots, including through a save restore.
export async function createAvatar(source) {
  const loader = new GLTFLoader();
  const gltf =
    source instanceof ArrayBuffer ? await loader.parseAsync(source, '') : await loader.loadAsync(source);
  const body = gltf.scene;
  const player = new T.Group();
  player.name = 'explorer';
  player.add(body);
  player.rotation.y = Math.PI;

  const accent = new Set();
  body.traverse((part) => {
    if (!part.isMesh) return;
    part.castShadow = true;
    if (part.material.name === 'accent') accent.add(part.material);
  });
  if (!accent.size) throw new Error('Missing avatar accent material');
  const mixer = new T.AnimationMixer(body);
  const actions = new Map();
  for (const name of ['Idle', 'Walk', 'Run', 'Jump']) {
    const clip = T.AnimationClip.findByName(gltf.animations, name);
    if (!clip) throw new Error('Missing avatar animation ' + name);
    const action = mixer.clipAction(clip);
    action.setEffectiveWeight(name === 'Idle' ? 1 : 0).play();
    actions.set(name, action);
  }
  let previous = 'Idle';
  function animate(dt, moving, running, jumpPhase, reduced) {
    const pose = jumpPhase === 'air' ? 'Jump' : moving ? (running ? 'Run' : 'Walk') : 'Idle';
    const active = actions.get(pose);
    if (pose !== previous) {
      const last = actions.get(previous);
      // Match supporting legs when changing speeds.
      if (moving && previous !== 'Idle' && previous !== 'Jump') {
        active.time = (last.time / last.getClip().duration) * active.getClip().duration;
      } else {
        active.time = 0;
      }
      previous = pose;
    }
    const blend = reduced || pose === 'Jump' ? 1 : 1 - Math.exp(-22 * dt);
    for (const action of actions.values()) {
      const goal = action === active ? 1 : 0;
      const weight = T.MathUtils.lerp(action.weight, goal, blend);
      action.setEffectiveWeight(Math.abs(weight - goal) < 0.001 ? goal : weight);
      action.paused = action.weight === 0 || (reduced && pose === 'Idle');
    }
    if (reduced && pose === 'Idle') active.time = 0;
    body.scale.y = !reduced && (jumpPhase === 'launch' || jumpPhase === 'land') ? 0.94 : 1;
    mixer.update(dt);
  }
  function setAccent(color) {
    for (const material of accent) material.color.set(color);
  }
  return { player, body, animate, setAccent };
}
