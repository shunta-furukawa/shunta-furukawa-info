import { joint, batch, oval, line, loft, grid, mix } from './geometry.mjs';
import { buildHead } from './head.mjs';

function jacket(chest) {
  loft(chest, 'cloth', [
    [209, 0, 0],
    [216, 60, 44],
    [243, 100, 60],
    [275, 99, 63],
    [350, 82, 60],
    [425, 88, 68],
    [449, 79, 62],
    [459, 0, 0]
  ]);
  loft(chest, 'ink', [
    [441, 78, 61],
    [450, 81, 65],
    [476, 80, 58],
    [476, 0, 0]
  ]);
  loft(chest, 'graphite', [
    [441, 78, 61],
    [447, 81, 65],
    [453, 81, 66]
  ]);
  oval(chest, 'white', 0, 225, 26, 47, 19, 34);
  oval(chest, 'silver', 0, 217, 30, 40, 20, 37);
  // Flat straps wrap over the shoulders, connecting to the pack.
  for (const s of [-1, 1]) {
    const strap = [
      [64, 386, 48],
      [70, 320, 53],
      [71, 264, 56],
      [63, 227, 29],
      [57, 219, -21],
      [51, 238, -64],
      [49, 286, -74]
    ];
    grid(chest, 'graphite', 2, strap.length - 1, (u, v) => {
      const [x, y, z] = strap[Math.round(v * (strap.length - 1))];
      return [s * (x + 20 * u - 10), y, z];
    });
    oval(chest, 'ink', 70 * s, 316, 55, 15, 14, 5, 12);
    oval(chest, 'graphite', 70 * s, 316, 59, 10, 9, 3, 12);
    oval(chest, 'ink', 70 * s, 316, 62, 7, 4, 2, 10);
    line(
      chest,
      'white',
      [
        [s * 28, 236, 60],
        [s * 28, 263, 67],
        [s * 27, 319, 66]
      ],
      4
    );
    oval(chest, 'white', s * 27, 319, 66, 4, 4, 4, 8);
  }
  grid(chest, 'ink', 10, 5, (u, v) => {
    const x = (2 * u - 1) * (40 + 24 * v * v);
    return [x, 383 + 56 * v, 70 + 3 * v - 0.004 * x * x];
  });
  line(
    chest,
    'white',
    [
      [-63, 433, 57],
      [-47, 407, 63],
      [-40, 383, 65],
      [0, 383, 71],
      [40, 383, 65],
      [47, 407, 63],
      [63, 433, 57]
    ],
    2.3,
    36
  );
  // Worn high enough to stay clear of the moving hips. Back faces -Z.
  line(
    chest,
    'ink',
    [
      [-16, 281, -82],
      [-14, 247, -82],
      [14, 247, -82],
      [16, 281, -82]
    ],
    6
  );
  loft(
    chest,
    'ink',
    [
      [268, 0, 0, -81],
      [269, 42, 19, -81],
      [278, 54, 27, -81],
      [292, 57, 30, -81],
      [399, 57, 30, -81],
      [412, 47, 26, -81],
      [418, 30, 20, -81],
      [419, 0, 0, -81]
    ],
    28,
    0.38
  );
  loft(
    chest,
    'graphite',
    [
      [277, 0, 0, -104],
      [278, 39, 8, -104],
      [288, 52, 13, -104],
      [303, 54, 14, -104],
      [394, 53, 14, -104],
      [410, 41, 12, -104],
      [411, 0, 0, -104]
    ],
    24,
    0.4
  );
  loft(
    chest,
    'ink',
    [
      [290, 0, 0, -113],
      [291, 32, 6, -113],
      [301, 44, 9, -113],
      [390, 43, 10, -113],
      [402, 35, 8, -113],
      [403, 0, 0, -113]
    ],
    24,
    0.35
  );
  grid(chest, 'accent', 40, 1, (u, v) => {
    const a = u * 2 * Math.PI,
      r = 18 + 6 * v;
    return [r * Math.cos(a), 337 + r * Math.sin(a), -125];
  });
}
function sleeve(chest, s, id) {
  const arm = joint(chest, 'Shoulder' + id, 94 * s, 265, 0);
  const lower = joint(arm, 'Elbow' + id, 119 * s, 368, 3);
  const sections = (rows) => rows.map(([y, w, d, x, z = 0]) => [y, w, d, z, s * x]);
  loft(
    arm,
    'cloth',
    sections([
      [228, 0, 0, 85],
      [234, 20, 22, 90],
      [246, 28, 32, 92],
      [260, 31, 35, 93],
      [275, 33, 36, 95],
      [312, 32, 34, 104],
      [369, 29, 32, 119, 3],
      [395, 8, 12, 119, 4],
      [397, 0, 0, 119]
    ])
  );
  // Shoulder piping and two parallel wraps slope down towards the torso.
  grid(arm, 'white', 16, 2, (u, v) => {
    const a = mix(-1.48, 1.48, u);
    return [s * (94 + 33 * Math.cos(a)), 239 + 32 * Math.cos(a) + 9 * v, 37 * Math.sin(a)];
  });
  for (const y of [310, 329]) {
    grid(arm, 'accent', 24, 1, (u, v) => {
      const a = u * 2 * Math.PI,
        t = y + 11 * v - 7 * Math.sin(a);
      return [s * (104 + 0.256 * (t - 312) + 34 * Math.sin(a)), t, 1 + 36.8 * Math.cos(a)];
    });
  }
  loft(
    lower,
    'cloth',
    sections([
      [339, 0, 0, 118, 3],
      [349, 25, 28, 117, 3],
      [370, 30, 33, 119, 3],
      [419, 33, 35, 123, 10],
      [442, 29, 30, 122, 13],
      [458, 19, 23, 119, 15],
      [461, 0, 0, 119, 15]
    ])
  );
  for (const dir of [-1, 1])
    line(
      lower,
      'white',
      [
        [140 * s, 365, dir * 25 + 3],
        [145 * s, 416, dir * 29 + 10],
        [140 * s, 442, dir * 25 + 13],
        [128 * s, 454, dir * 22 + 15]
      ],
      2.8,
      14
    );
  loft(
    lower,
    'ink',
    sections([
      [448, 20, 24, 119, 15],
      [456, 25, 26, 119, 15],
      [482, 22, 23, 119, 19],
      [483, 0, 0, 119, 19]
    ])
  );
  // Palm, opposing thumb and four curled fingers.
  oval(lower, 'outline', 120 * s, 504, 20, 20, 34, 19);
  oval(lower, 'white', 120 * s, 504, 20, 17, 31, 16);
  line(
    lower,
    'outline',
    [
      [110 * s, 497, 24],
      [104 * s, 512, 28],
      [104 * s, 526, 25]
    ],
    8
  );
  oval(lower, 'outline', 104 * s, 526, 25, 8, 8, 8, 10);
  line(
    lower,
    'white',
    [
      [110 * s, 497, 24],
      [104 * s, 512, 28],
      [104 * s, 526, 25]
    ],
    6
  );
  oval(lower, 'white', 104 * s, 526, 25, 6, 6, 6, 10);
  line(
    lower,
    'outline',
    [
      [s * 129, 511, 20],
      [s * 126, 535, 22],
      [s * 112, 549, 22]
    ],
    8,
    10,
    8
  );
  oval(lower, 'outline', s * 112, 549, 22, 8, 8, 8, 10);
  for (let i = 0; i < 4; i++) {
    const z = 7 + 8.4 * i,
      end = 542 + [3, 7, 8, 5][i];

    line(
      lower,
      'white',
      [
        [s * 129, 511, z],
        [s * 126, 535, z + 2],
        [s * 112, end, z + 2]
      ],
      4.7,
      8,
      6
    );
    oval(lower, 'white', s * 112, end, z + 2, 4.7, 4.7, 4.7, 8);
  }
}
function trousers(root, s, id) {
  const thigh = joint(root, 'Hip' + id, s * 41, 491, 0);
  const knee = joint(thigh, 'Knee' + id, s * 53, 637, 7);
  const foot = joint(knee, 'Ankle' + id, s * 67, 794, 0);
  const cut = (rows) => rows.map(([y, w, d, x, z = 0]) => [y, w, d, z, s * x]);
  loft(
    thigh,
    'graphite',
    cut([
      [449, 0, 0, 38],
      [466, 35, 41, 35],
      [493, 42, 49, 40],
      [553, 40, 44, 47],
      [603, 36, 38, 52, 5],
      [638, 33, 35, 53, 7],
      [659, 22, 21, 53, 7],
      [668, 0, 0, 53, 7]
    ])
  );
  loft(
    knee,
    'graphite',
    cut([
      [605, 0, 0, 53, 7],
      [618, 27, 30, 53, 7],
      [639, 33, 36, 53, 7],
      [660, 35, 36, 56, 4],
      [721, 34, 33, 64, -4],
      [751, 30, 29, 68, -4],
      [767, 21, 23, 67, -2],
      [769, 0, 0, 67]
    ])
  );
  grid(knee, 'fold', 6, 4, (u, v) => {
    const a = 0.28 + 1.03 * u;
    return [s * (56 + 4 * u + 36 * Math.sin(a)), 637 + 45 * u + 37 * v * u, 4 + 38 * Math.cos(a)];
  });
  grid(thigh, 'fold', 8, 3, (u, v) => {
    const a = -0.9 * u + 0.45 * v * u;
    return [s * (47 + 3 * u + 41 * Math.sin(a)), 565 + 66 * u - 8 * v * u, 4 + 45 * Math.cos(a)];
  });
  loft(
    knee,
    'ink',
    cut([
      [753, 25, 26, 67, -3],
      [764, 26, 28, 67, -2],
      [789, 21, 23, 67],
      [790, 0, 0, 67]
    ])
  );
  loft(
    foot,
    'white',
    cut([
      [774, 20, 20, 67],
      [806, 21, 22, 67],
      [812, 0, 0, 67]
    ])
  );
  // A flat sole and shaped toe box; bevel the profile at the heel.
  loft(
    foot,
    'ink',
    cut([
      [795, 0, 0, 67],
      [797, 25, 38, 67, 1],
      [808, 30, 53, 68, 11],
      [831, 34, 75, 70, 28],
      [846, 37, 83, 71, 34],
      [867, 37, 83, 71, 34],
      [871, 33, 78, 71, 34],
      [871, 0, 0, 71, 34]
    ]),
    24,
    0.65
  );
  loft(
    foot,
    'white',
    cut([
      [848, 37.5, 84, 71, 34],
      [851, 38, 84, 71, 34],
      [865, 38, 84, 71, 34],
      [867, 37, 84, 71, 34]
    ]),
    24,
    0.65
  );
  for (let i = 0; i < 3; i++) {
    const y = 809 + i * 9,
      z = 65 + i * 19;
    line(
      foot,
      'white',
      [
        [s * 53, y + 1, z - 7],
        [s * 70, y - 1, z],
        [s * 86, y + 1, z - 7]
      ],
      2.7,
      9
    );
  }
  oval(foot, 'accent', 70 * s, 824, -45, 8, 23, 7, 12);
}
export function model() {
  const root = joint(null, 'Rig');
  const pelvis = joint(root, 'Pelvis', 0, 491);
  const chest = joint(pelvis, 'Chest', 0, 456);
  const head = joint(chest, 'Head', 0, 222);
  buildHead(head);
  jacket(chest);
  oval(pelvis, 'graphite', 0, 482, 0, 78, 43, 47);
  for (const s of [-1, 1]) {
    const id = s === 1 ? 'L' : 'R';
    sleeve(chest, s, id);
    trousers(pelvis, s, id);
  }
  batch(root);
  return root;
}
