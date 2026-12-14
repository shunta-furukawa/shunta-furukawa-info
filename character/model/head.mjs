// All landmarks in this file are in logo.jpg coordinates (399 x 399).
import { grid, oval, bez, mix } from './geometry.mjs';
const s = 0.775;
const toA = (x, y, z) => [(x - 199) * s, 17 + (y - 42) * s, z * s];
const rows = [
  [72, 0, 0, 6],
  [80, 40, 38, 12],
  [104, 64, 57, 15],
  [142, 72, 68, 16],
  [177, 69, 73, 17],
  [194, 67, 74, 18],
  [211, 64, 73, 19],
  [226, 60, 70, 20],
  [241, 53, 65, 22],
  [253, 44, 58, 24],
  [266, 31, 47, 29],
  [277, 19, 33, 37],
  [282, 11, 23, 44],
  [284, 0, 0, 56]
];
function section(y) {
  const i = rows.findIndex((r) => r[0] >= y);
  if (i <= 0) return rows[i < 0 ? rows.length - 1 : 0];
  const a = rows[i - 1],
    b = rows[i],
    t = (y - a[0]) / (b[0] - a[0]);
  return a.map((v, k) => mix(v, b[k], t));
}
function nose(x, y) {
  return 10 * Math.exp(-((x - 199) ** 2 / 91 + (y - 222) ** 2 / 94));
}
function skin(x, y) {
  const [, w, d, z] = section(y);
  return z + d * Math.sqrt(Math.max(0, 1 - ((x - 199) / (w || 1)) ** 2)) + nose(x, y);
}
export function buildHead(head) {
  const surface = (color, n, m, fn) => grid(head, color, n, m, (u, v) => toA(...fn(u, v)));
  // Join two cubic rails, retaining a curved depth across every stroke.
  function stroke(color, top, bottom, depth, steps = 18, width = 5) {
    surface(color, steps, width, (u, v) => {
      const [a, b] = bez(top, u),
        [c, d] = bez(bottom, u);
      const x = mix(a, c, v),
        y = mix(b, d, v);
      return [x, y, depth(x, y, u, v)];
    });
  }
  // Recessed inner hood, white binding, narrow outer ink lip, grey rear inset.
  const shell = [
    [0, 0, 5],
    [92, 122, 3],
    [103, 131, 14],
    [106, 136, 18],
    [113, 141, 20],
    [122, 146, 11],
    [129, 150, 8],
    [126, 147, 0],
    [124, 144, -7],
    [116, 137, -14],
    [118, 131, -46],
    [110, 120, -69],
    [98, 92, -91],
    [81, 75, -106],
    [50, 46, -117],
    [0, 0, -122]
  ];
  const hood = (u, i) => {
    const j = Math.floor(i),
      t = i - j;
    const [rx, ry, z] = shell[j].map((b, k) => {
        if (!t) return b;
        const a = shell[j - 1][k],
          c = shell[j + 1][k],
          d = shell[Math.min(j + 2, 15)][k];
        return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
      }),
      a = 2 * Math.PI * u,
      co = Math.cos(a);
    return [
      199 + rx * Math.sin(a) * (1 - 0.1 * co),
      192 - ry * co - 22 * Math.max(0, -co) ** 3 - 15 * Math.max(0, -co) ** 7 * (1 - i / 15),
      z + (co * 21 + Math.max(0, -co) ** 2 * 83) * Math.min(i / 3.9, 1, (15 - i) / 8)
    ];
  };
  for (const [color, a, b] of [
    ['ink', 0, 1],
    ['graphite', 1, 2],
    ['ink', 2, 3],
    ['white', 3, 5],
    ['ink', 5, 6],
    ['white', 6, 9],
    ['ink', 9, 10],
    ['ink', 10, 11],
    ['cloth', 11, 15]
  ]) {
    surface(color, 48, (a >= 9 ? 4 : 1) * (b - a), (u, v) => hood(u, a + v * (b - a)));
  }
  // Crescent sewn into the back panel, widest just below the crown.
  surface('graphite', 48, 6, (u, v) => {
    const a = mix(-0.27, 0.27, u),
      t = Math.sin(Math.PI * u);

    const w = (0.06 + 0.76 * v) * t;

    const p = hood(a, 10 + 2 * w);
    p[2] -= 1.5;
    return p;
  });
  // The lip frames both the front opening and the chase-camera silhouette.
  surface('ink', 56, 8, (u, v) => {
    const [x, y, z] = hood(u, 6),
      a = u * 2 * Math.PI,
      b = v * 2 * Math.PI;
    return [x + 2.7 * Math.sin(a) * Math.cos(b), y - 2.7 * Math.cos(a) * Math.cos(b), z + 2.7 * Math.sin(b)];
  });
  // A reversed shell supplies a constant ink contour even on white backgrounds.
  for (const pad of [0, 3.3])
    surface(pad ? 'outline' : 'white', 56, 42, (u, v) => {
      const y = mix(72, 284, v),
        [, w, d, z] = section(y),
        a = 2 * Math.PI * u;
      const x = 199 + w * Math.sin(a);
      return [
        x + pad * Math.sin(a),
        y + pad * (v * 2 - 1),
        z + (d + pad) * Math.cos(a) + (Math.cos(a) > 0 ? nose(x, y) : 0)
      ];
    });
  for (const side of [-1, 1]) {
    const e = 199 + side * 75;
    oval(head, 'outline', ...toA(e, 196, 32), 16 * s, 25 * s, 13 * s);
    oval(head, 'white', ...toA(e, 196, 32), 13 * s, 22 * s, 10 * s);
    oval(head, 'silver', ...toA(e + side * 3, 196, 39), 8 * s, 13 * s, 4 * s);
    oval(head, 'white', ...toA(e - side * 2, 201, 41), 5 * s, 10 * s, 2 * s);
    const x = 199 + side * 34;
    const mirror = (arr) => arr.map(([dx, y]) => [x + side * dx, y]);
    const mark = (a, b) => stroke('ink', mirror(a), mirror(b), (x, y) => skin(x, y) + 1.4);
    mark(
      [
        [-21, 176],
        [-22, 162],
        [4, 156],
        [24, 173]
      ],
      [
        [-21, 176],
        [-6, 169],
        [8, 166],
        [24, 173]
      ]
    );
    mark(
      [
        [-22, 195],
        [-18, 173],
        [7, 167],
        [23, 192]
      ],
      [
        [-22, 195],
        [-9, 183],
        [6, 181],
        [23, 192]
      ]
    );
    surface('ink', 24, 4, (u, v) => {
      const a = u * Math.PI * 2,
        px = x + 11.5 * v * Math.cos(a),
        y = 189 + 11.7 * v * Math.sin(a);
      return [px, y, skin(px, y) + 1.7];
    });
  }
  stroke(
    'ink',
    [
      [186, 222],
      [194, 228],
      [203, 228],
      [211, 222]
    ],
    [
      [186, 222],
      [188, 238],
      [209, 238],
      [211, 222]
    ],
    (x, y) => skin(x, y) + 1.7
  );
  stroke(
    'ink',
    [
      [170, 239],
      [187, 247],
      [210, 248],
      [227, 239]
    ],
    [
      [170, 239],
      [181, 257],
      [214, 259],
      [227, 239]
    ],
    (x, y) => skin(x, y) + 1.6
  );
  stroke(
    'silver',
    [
      [194, 260],
      [197, 260],
      [201, 260],
      [204, 260]
    ],
    [
      [194, 260],
      [197, 262],
      [201, 262],
      [204, 260]
    ],
    (x, y) => skin(x, y) + 1.2,
    8,
    2
  );
  // Hair behind the quiff covers the temples as the head turns.
  surface('ink', 40, 14, (u, v) => {
    const a = 2 * Math.PI * u,
      edge = 185 - 72 * Math.max(0, Math.cos(a)) ** 2;
    const y = 59 + (edge - 59) * v,
      r = Math.sqrt(Math.max(0, 1 - ((y - 144) / 85) ** 2));
    return [199 + 78 * Math.sin(a) * r, y, 11 + 86 * Math.cos(a) * r];
  });
  // Keep the hairline shadow on the cheek as the camera turns.
  stroke(
    'silver',
    [
      [131, 181],
      [171, 178],
      [216, 161],
      [243, 128]
    ],
    [
      [131, 205],
      [178, 201],
      [222, 174],
      [243, 136]
    ],
    (x, y) => skin(x, y) + 0.65,
    28
  );
  stroke(
    'ink',
    [
      [171, 166],
      [178, 173],
      [185, 183],
      [186, 194]
    ],
    [
      [171, 166],
      [172, 185],
      [183, 192],
      [186, 194]
    ],
    (x, y) => skin(x, y) + 3
  );
  // Solid curved quiff. Front and underside converge along the two rolled tips.
  const hair = (x, y) =>
    113 -
    0.0057 * (x - 177) ** 2 -
    0.0056 * (y - 147) ** 2 -
    0.011 * Math.max(0, x - 214) ** 2 * Math.max(0, Math.min(1, (y - 115) / 65));
  const highlight = (k) => (x, y) => hair(x, y) + k;
  function lock(top, bottom) {
    stroke('ink', top, bottom, hair, 32, 14);
    stroke(
      'ink',
      top,
      bottom,
      (x, y, u, v) => hair(x, y) - 58 * Math.sin(v * Math.PI) * Math.sin(u * Math.PI),
      32,
      12
    );
  }
  lock(
    [
      [90, 154],
      [156, 137],
      [206, 109],
      [246, 113]
    ],
    [
      [90, 154],
      [117, 214],
      [222, 192],
      [246, 113]
    ]
  );
  lock(
    [
      [82, 104],
      [147, 136],
      [148, 15],
      [250, 82]
    ],
    [
      [82, 104],
      [93, 186],
      [234, 168],
      [250, 82]
    ]
  );
  lock(
    [
      [234, 82],
      [288, 69],
      [289, 140],
      [265, 182]
    ],
    [
      [234, 82],
      [239, 144],
      [270, 135],
      [265, 182]
    ]
  );
  stroke(
    'white',
    [
      [111, 114],
      [146, 83],
      [174, 36],
      [240, 81]
    ],
    [
      [111, 114],
      [146, 92],
      [174, 49],
      [240, 81]
    ],
    highlight(3),
    28
  );
  stroke(
    'graphite',
    [
      [107, 116],
      [148, 110],
      [177, 40],
      [244, 83]
    ],
    [
      [107, 116],
      [148, 117],
      [198, 73],
      [244, 83]
    ],
    highlight(1.7),
    28,
    6
  );
  stroke(
    'graphite',
    [
      [119, 129],
      [178, 153],
      [205, 94],
      [245, 89]
    ],
    [
      [119, 129],
      [162, 182],
      [237, 133],
      [245, 89]
    ],
    highlight(1.5),
    28,
    7
  );
  stroke(
    'white',
    [
      [83, 104],
      [119, 128],
      [132, 93],
      [163, 80]
    ],
    [
      [83, 104],
      [103, 134],
      [140, 119],
      [163, 80]
    ],
    highlight(3),
    22
  );
  stroke(
    'white',
    [
      [123, 127],
      [160, 137],
      [191, 123],
      [226, 104]
    ],
    [
      [123, 127],
      [157, 146],
      [201, 131],
      [226, 104]
    ],
    highlight(3),
    24
  );
  stroke(
    'white',
    [
      [89, 152],
      [111, 176],
      [130, 177],
      [146, 178]
    ],
    [
      [89, 152],
      [108, 184],
      [135, 188],
      [146, 178]
    ],
    highlight(2),
    18
  );
  stroke(
    'white',
    [
      [90, 115],
      [97, 129],
      [111, 139],
      [126, 143]
    ],
    [
      [90, 115],
      [98, 135],
      [106, 144],
      [126, 143]
    ],
    highlight(2),
    12
  );
  stroke(
    'graphite',
    [
      [255, 95],
      [281, 109],
      [283, 133],
      [275, 158]
    ],
    [
      [255, 95],
      [258, 122],
      [274, 132],
      [275, 158]
    ],
    highlight(1.5)
  );
  stroke(
    'white',
    [
      [256, 94],
      [284, 108],
      [286, 137],
      [282, 158]
    ],
    [
      [256, 94],
      [277, 112],
      [281, 133],
      [282, 158]
    ],
    highlight(3)
  );
}
