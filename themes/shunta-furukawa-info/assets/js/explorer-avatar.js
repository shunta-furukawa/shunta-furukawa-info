import { WALK_SPEED, RUN_SPEED } from './explorer-physics.js';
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
  // Blending rotations shortens the step but can also push the heel through
  // the floor. Check the two outsole pivots only during a gait transition.
  const ankles = ['AnkleL', 'AnkleR'].map((name) => body.getObjectByName(name));
  const unit = 3.23 / 854;
  const origin = new T.Vector3();
  const sole = new T.Vector3();
  function clearFloor() {
    player.getWorldPosition(origin);
    let low = 0;
    for (const foot of ankles) {
      foot.updateWorldMatrix(true, false);
      for (const z of [-44, 112]) {
        sole.set(0, -77 * unit, z * unit).applyMatrix4(foot.matrixWorld);
        low = Math.min(low, sole.y - origin.y);
      }
    }
    body.position.y = -low;
  }
  let previous = 'Idle';
  function animate(dt, moving, running, jumpPhase, reduced, speed = running ? RUN_SPEED : WALK_SPEED) {
    // Slow the cadence as velocity eases in/out, including analog input and sliding.
    const pace = Math.min(1, speed / (running ? RUN_SPEED : WALK_SPEED));
    const stride = Math.min(1, Math.sqrt(pace));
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
    const locomotion = pose === 'Walk' || pose === 'Run';
    for (const action of actions.values()) {
      const goal = locomotion
        ? action === active
          ? stride
          : action === actions.get('Idle')
            ? 1 - stride
            : 0
        : Number(action === active);
      if (action === actions.get('Walk') || action === actions.get('Run')) {
        // Both clips follow the same foot phase during the crossfade.
        action.timeScale = locomotion ? (stride * action.getClip().duration) / active.getClip().duration : 0;
      }
      const weight = T.MathUtils.lerp(action.weight, goal, blend);
      action.setEffectiveWeight(Math.abs(weight - goal) < 0.001 ? goal : weight);
      action.paused = action.weight === 0 || (reduced && pose === 'Idle');
    }
    if (reduced && pose === 'Idle') active.time = 0;
    body.scale.y = !reduced && (jumpPhase === 'launch' || jumpPhase === 'land') ? 0.94 : 1;
    mixer.update(dt);
    body.position.y = 0;
    if (active.weight < 1 && jumpPhase === 'ground') clearFloor();
  }
  function setAccent(color) {
    for (const material of accent) material.color.set(color);
  }
  return { player, body, animate, setAccent };
}
