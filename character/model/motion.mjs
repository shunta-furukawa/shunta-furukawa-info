// Rigid pivots keep the graphic strokes attached to their garment or limb.
// Pose the two-link legs from an ankle target and roll the shoe from heel to toe.
import {
  AnimationClip,
  QuaternionKeyframeTrack,
  VectorKeyframeTrack,
  Quaternion,
  Euler,
  Vector3
} from 'three';
import { unit } from './geometry.mjs';

import { WALK_SPEED, RUN_SPEED } from '../../themes/shunta-furukawa-info/assets/js/explorer-physics.js';
const tau = 2 * Math.PI;
const upper = Math.hypot(146, 7),
  lower = Math.hypot(157, 7);
function legPose(z, lift, drop) {
  const down = 303 - lift - drop;
  const reach = Math.min(upper + lower, Math.hypot(down, z));
  const knee = Math.acos(Math.min(1, (reach ** 2 - upper ** 2 - lower ** 2) / (2 * upper * lower)));
  const hip = -Math.atan2(z, down) - Math.atan2(lower * Math.sin(knee), upper + lower * Math.cos(knee));
  return [hip + Math.atan2(7, 146), knee - Math.atan2(7, 146) - Math.atan2(7, 157)];
}
// Cubic Hermite rails: [cycle fraction, value, slope per cycle].
// Consecutive contacts are half a cycle apart.
function curve(t, keys) {
  const i = keys.findIndex(([at]) => at >= t);
  if (i <= 0) return keys[i === 0 ? 0 : keys.length - 1][1];
  const [a, x, m = 0] = keys[i - 1],
    [b, y, n = 0] = keys[i],
    u = (t - a) / (b - a);
  return x + (y - x) * u * u * (3 - 2 * u) + (b - a) * u * (1 - u) * (m * (1 - u) - n * u);
}
const walkPeriod = 0.86,
  runPeriod = 0.56;
function foot(t, run) {
  const contact = run ? 0.22 : 0.6;
  const travel = (run ? RUN_SPEED * runPeriod : WALK_SPEED * walkPeriod) / unit;
  const start = run ? 69 : 108;
  const pitch = run
    ? curve(t, [
        [0, -0.065],
        [0.035, 0],
        [0.09, 0],
        [0.22, 1.03, 6],
        [0.36, 1.39],
        [0.56, 0.95, -4],
        [0.82, 0.02, -1],
        [0.94, -0.085],
        [1, -0.065]
      ])
    : curve(t, [
        [0, -0.25],
        [0.095, 0],
        [0.35, 0],
        [0.5, 0.31, 4],
        [0.6, 0.87, 3],
        [0.66, 0.92],
        [0.81, 0.04, -3],
        [0.94, -0.3],
        [1, -0.25]
      ]);
  // Keep the active end of the outsole still in world space through heel
  // strike, flat support and toe-off. Switch pivots only with a level sole.
  function planted(p, angle) {
    const pivot = angle < 0 ? -44 : 112;
    const z = start - travel * p + 44 + pivot * (1 - Math.cos(angle)) + 77 * Math.sin(angle);
    const lift = 77 * (Math.cos(angle) - 1) + pivot * Math.sin(angle);
    return [z, lift, angle];
  }
  if (t <= contact) return planted(t, pitch);
  const [z0, h0] = planted(contact, run ? 1.03 : 0.87);
  const [z1, h1] = planted(0, run ? -0.065 : -0.25);
  // Recovery: fold the heel up first, drive the knee forward, then extend
  // and start drawing the shoe backwards before touching the ground.
  const z = run
    ? curve(t, [
        [contact, z0, -810],
        [0.32, -219],
        [0.54, -51, 1040],
        [0.72, 108, 780],
        [0.87, 158],
        [0.955, 144, -670],
        [1, z1, -travel]
      ])
    : curve(t, [
        [contact, z0, -280],
        [0.64, z0 - 5],
        [0.79, 8, 1400],
        [0.94, 147],
        [1, z1, -travel]
      ]);
  const lift = run
    ? curve(t, [
        [contact, h0, 490],
        [0.39, 211],
        [0.57, 144, -470],
        [0.78, 95, -360],
        [0.92, 56, -550],
        [1, h1]
      ])
    : curve(t, [
        [contact, h0, 45],
        [0.68, 88],
        [0.82, 24, -240],
        [0.92, 18, -90],
        [1, h1]
      ]);
  return [z, lift, pitch];
}
const quat = (x = 0, y = 0, z = 0) => new Quaternion().setFromEuler(new Euler(x, y, z));
function pose(mode, t) {
  const run = mode === 'Run',
    still = mode === 'Idle',
    jump = mode === 'Jump';
  const phase = t * tau;
  if (still || jump) {
    const lean = still ? 0.012 * Math.sin(phase) : 0.1;
    const rotation = { Pelvis: quat(), Chest: quat(lean), Head: quat(-0.86 * lean) };
    for (const [s, id] of [
      [1, 'L'],
      [-1, 'R']
    ]) {
      rotation['Hip' + id] = quat(jump ? -0.56 - 0.34 * s : 0);
      rotation['Knee' + id] = quat(jump ? 1.09 + 0.16 * s : 0);
      rotation['Ankle' + id] = quat(jump ? -0.08 : 0, s * (still ? 0.12 : 0.045));
      rotation['Shoulder' + id] = quat(jump ? -0.94 + s * 0.19 : 0, 0, jump ? s * 0.28 : 0);
      rotation['Elbow' + id] = quat(jump ? -0.36 : 0);
    }
    return { rotation, drop: 0, sway: 0 };
  }
  const step = t % 0.5;
  const drop = run
    ? curve(step, [
        [0, 24, 285],
        [0.104, 49],
        [0.23, 12, -320],
        [0.35, -7],
        [0.5, 24, 285]
      ])
    : curve(step, [
        [0, 25, 100],
        [0.065, 27],
        [0.255, 6],
        [0.405, 25, 70],
        [0.5, 25, 100]
      ]);
  const sway = (run ? 4 : 11) * Math.sin(phase + (run ? 0.64 : -0.17));
  const twist = Math.cos(phase + (run ? 0.64 : 0.18));
  const pelvis = quat(0, -(run ? 0.14 : 0.105) * twist, -0.038 * Math.sin(phase + 0.22));
  const lean = run ? 0.178 + 0.024 * Math.sin(phase * 2 - 0.85) : 0.042 + 0.012 * Math.sin(phase * 2 - 0.37);
  const chest = quat(lean, (run ? 0.16 : 0.091) * Math.cos(phase + 0.08), 0.038 * Math.sin(phase - 0.36));
  const head = quat(lean * 0.13, 0.022 * twist, 0.008 * Math.sin(phase));
  const inverse = pelvis.clone().invert();
  const rotation = {
    Pelvis: pelvis,
    Chest: inverse.clone().multiply(chest),
    Head: chest.clone().invert().multiply(head)
  };
  for (const [s, id] of [
    [1, 'L'],
    [-1, 'R']
  ]) {
    const p = (t + (s < 0 ? 0.5 : 0)) % 1;
    const [z, lift, pitch] = foot(p, run);
    const hip = new Vector3(s * 41, 0, 0).applyQuaternion(pelvis);
    const [a, b] = legPose(z - hip.z, lift, drop - hip.y);
    // Bring the supporting foot under the centre of mass.
    const inward = (-s * (run ? 43 : 26) - sway) / 303;
    const leg = quat(0, 0, inward);
    rotation['Hip' + id] = inverse.clone().multiply(leg).multiply(quat(a));
    rotation['Knee' + id] = quat(b);
    rotation['Ankle' + id] = quat(-a - b)
      .multiply(leg.invert())
      .multiply(quat(pitch, s * 0.035));
    const arm = run
      ? curve(p, [
          [0, 0.99, -1.7],
          [0.22, 0.22, -5],
          [0.445, -0.52],
          [0.66, 0.13, 5],
          [0.925, 1.07],
          [1, 0.99, -1.7]
        ])
      : curve(p, [
          [0, 0.54],
          [0.25, 0.1, -2],
          [0.5, -0.295],
          [0.78, 0.157, 2],
          [1, 0.54]
        ]);
    const bend = run
      ? curve(p, [
          [0, -0.98, 1],
          [0.105, -0.93],
          [0.47, -1.54],
          [0.73, -1.26, 0.95],
          [1, -0.98, 1]
        ])
      : curve(p, [
          [0, -0.29, 0.5],
          [0.17, -0.21],
          [0.56, -0.55],
          [0.83, -0.38, 0.64],
          [1, -0.29, 0.5]
        ]);
    rotation['Shoulder' + id] = quat(arm, -s * (run ? 0.15 : 0.065), s * (run ? 0.08 : 0.025));
    rotation['Elbow' + id] = quat(bend);
  }
  return { rotation, drop, sway };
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
    for (const [joint, q] of Object.entries(rotation)) {
      if (!keys.has(joint)) keys.set(joint, []);
      keys.get(joint).push(...q.toArray());
    }
  }
  const tracks = [new VectorKeyframeTrack('Pelvis.position', times, hips)];
  for (const [joint, values] of keys)
    tracks.push(new QuaternionKeyframeTrack(joint + '.quaternion', times, values));
  return new AnimationClip(name, duration, tracks);
}
export const clips = (model) => [
  clip(model, 'Idle', 3.6, 12),
  clip(model, 'Walk', walkPeriod, 56),
  clip(model, 'Run', runPeriod, 64),
  clip(model, 'Jump', 1, 1)
];
