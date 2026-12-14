export function exhibit({ T, box, mesh, id, color, light, ink, rail }) {
  const x = 0;

  // Each exhibit has a distinct silhouette, even before opening the text.
  const key = id;
  const panel = (w, h) => {
    box(x, 2.56, -2, w, h, 0.4, ink);
    box(x, 2.56, -1.78, w - 0.22, h - 0.22, 0.08, rail);
  };
  if (key === 'works-live') {
    panel(3.3, 2.1);
    mesh(new T.CircleGeometry(0.73, 3), color, x, 2.56, -1.71);
    box(x, 1.31, -2, 0.27, 0.54, 0.21, light);
  } else if (key === 'works-scale') {
    for (let j = 0; j < 5; j++)
      box(
        x - 1.16 + j * 0.58,
        1.3 + j * 0.24,
        -2,
        0.41,
        0.54 + j * 0.48,
        0.7,
        j === 4 ? color : light,
      );
  } else if (key === 'works-delivery') {
    for (let j = -1; j <= 1; j++) {
      box(x + j, 2.56 + j * 0.76, -2, 0.75, 0.75, 0.75, j ? light : color);
      if (j < 1)
        box(x + j + 0.5, 2.94 + j * 0.76, -2, 0.2, 1.2, 0.14, rail).rotation.z =
          -0.92;
    }
  } else if (key === 'works-marketing') {
    mesh(new T.TorusGeometry(0.94, 0.33, 12, 36, 4.55), color, x, 2.53, -2);
    mesh(
      new T.TorusGeometry(0.94, 0.33, 12, 20, 1.47),
      light,
      x + 0.17,
      2.36,
      -2,
    ).rotation.z = 4.68;
  } else if (key === 'works-mobile') {
    panel(1.54, 2.7);
    for (let j = 0; j < 3; j++)
      box(
        x - 0.35 + j * 0.35,
        2.5 + 0.26 * Math.sin(j * 3.9),
        -1.68,
        0.25,
        0.25,
        0.13,
        color,
      );
    box(x, 1.58, -1.68, 0.42, 0.08, 0.1, light);
  } else {
    mesh(new T.OctahedronGeometry(1.2), color, x, 2.56, -2.18);
    mesh(
      new T.TorusGeometry(1.4, 0.036, 8, 42),
      light,
      x,
      2.56,
      -2.18,
    ).rotation.x = 1.08;
  }
}
