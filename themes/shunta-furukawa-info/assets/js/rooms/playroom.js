export function exhibit({ T, box, mesh, color, light, ink, rail }) {
  const x = 0;

  box(x, 2.28, -2, 2.64, 2.65, 1.1, rail);
  box(x, 2.56, -1.39, 2.25, 1.5, 0.2, ink);
  for (let j = 0; j < 5; j++)
    box(
      x - 0.83 + j * 0.4,
      2.37 + 0.22 * Math.sin(j * 2),
      -1.24,
      0.2,
      0.22,
      0.2,
      color,
    );
  box(x, 1.55, -1.15, 2.74, 0.26, 0.86, ink);
  for (let j = -1; j <= 1; j++)
    mesh(
      new T.SphereGeometry(0.14, 10, 8),
      j ? color : light,
      x + 0.59 * j,
      1.72,
      -1.07,
    );
}
