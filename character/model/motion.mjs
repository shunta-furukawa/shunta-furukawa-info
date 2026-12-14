// Rigid pivots keep the graphic strokes attached to their garment or limb.
// Pose the two-link legs from an ankle target so the soles stay level in stance.
import { AnimationClip, QuaternionKeyframeTrack, VectorKeyframeTrack, Quaternion, Euler } from 'three';
import { unit } from './geometry.mjs';

const tau = 2 * Math.PI;
const upper = Math.hypot(146, 7),
  lower = Math.hypot(157, 7);
function legPose(z, lift, drop, pitch) {
  const down = 303 - lift - drop;
  const reach = Math.min(upper + lower, Math.hypot(down, z));
  const knee = Math.acos(Math.min(1, (reach ** 2 - upper ** 2 - lower ** 2) / (2 * upper * lower)));
  const hip = -Math.atan2(z, down) - Math.atan2(lower * Math.sin(knee), upper + lower * Math.cos(knee));
  return [
    hip + Math.atan2(7, 146),
    knee - Math.atan2(7, 146) - Math.atan2(7, 157),
    pitch - hip - knee + Math.atan2(7, 157)
  ];
}
function pose(mode, t) {
  const run = mode === 'Run',
    still = mode === 'Idle',
    jump = mode === 'Jump';
  const sin = Math.sin(tau * t),
    cos = Math.cos(tau * t);
  const drop = still || jump ? 0 : run ? 54 - 61 * sin * sin : 33 - 21 * sin * sin;
  const lean = still ? 0.012 * sin : jump ? 0.1 : run ? 0.155 : 0.04;
  const rotation = {
    Chest: [lean, still ? 0 : 0.095 * cos, still || jump ? 0 : -0.027 * sin],
    Head: [-0.86 * lean, still ? 0 : -0.08 * cos, still || jump ? 0 : 0.023 * sin]
  };
  for (const [s, id] of [
    [1, 'L'],
    [-1, 'R']
  ]) {
    const w = sin * s,
      stride = cos * s;
    // Move the planted foot fastest at mid-stance. Delay the arm reversal
    // slightly so both limbs do not stop at exactly the same time.
    const travel = stride * (1 + (run ? 0.23 : 0.29) * w * w);
    const swing = s * Math.cos(tau * t - 0.14);
    const airborne = Math.max(0, -w);
    const lift = airborne ** 2 * (run ? 118 : 42);
    const angles = still
      ? [0, 0, 0]
      : jump
        ? [-0.56 - 0.34 * s, 1.09 + 0.16 * s, -0.08]
        : legPose((run ? 172 : 135) * travel, lift, drop, airborne ** 2 * (run ? 0.59 : 0.22));
    rotation['Hip' + id] = [angles[0], 0, 0];
    rotation['Knee' + id] = [angles[1], 0, 0];
    rotation['Ankle' + id] = [angles[2], s * (still ? 0.12 : 0.045), 0];
    rotation['Shoulder' + id] = [
      still ? 0 : jump ? -0.94 + s * 0.19 : (run ? 0.57 : 0.33) * swing + (run ? 0.33 : 0.105),
      0,
      s * (jump ? 0.28 : still ? 0 : 0.06)
    ];
    rotation['Elbow' + id] = [
      still ? 0 : jump ? -0.36 : run ? -1.07 - 0.14 * swing : -0.3 - 0.09 * swing,
      0,
      0
    ];
  }
  return { rotation, drop, sway: still || jump ? 0 : sin * (run ? 3 : 6) };
}
function clip(model, name, duration, steps) {
  const times = [],
    keys = new Map(),
    hips = [];
  const start = model.getObjectByName('Pelvis').position;
  for (let i = 0; i <= steps; i++) {
    const { rotation, drop, sway } = pose(name, i === steps ? 0 : i / steps);
    times.push((duration * i) / steps);
    hips.push(start.x + sway * unit, start.y - drop * unit, start.z);
    for (const [joint, angles] of Object.entries(rotation)) {
      if (!keys.has(joint)) keys.set(joint, []);
      keys.get(joint).push(...new Quaternion().setFromEuler(new Euler(...angles)).toArray());
    }
  }
  const tracks = [new VectorKeyframeTrack('Pelvis.position', times, hips)];
  for (const [joint, values] of keys)
    tracks.push(new QuaternionKeyframeTrack(joint + '.quaternion', times, values));
  return new AnimationClip(name, duration, tracks);
}
export const clips = (model) => [
  clip(model, 'Idle', 3.6, 12),
  clip(model, 'Walk', 0.55, 32),
  clip(model, 'Run', 0.39, 32),
  clip(model, 'Jump', 1, 1)
];
