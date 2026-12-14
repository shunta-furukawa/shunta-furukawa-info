export function exhibit({ T, box, mesh, i, color, light }) {
  const x = 0;

  mesh(new T.TorusGeometry(1.02, 0.105, 8, 48), color, x, 2.56, -2.18);
  box(x, 2.85, -2, 0.08, 0.68, 0.1, light);
  const angle = (i * Math.PI) / 3;
  box(
    x + 0.3 * Math.cos(angle),
    2.56 + 0.3 * Math.sin(angle),
    -2,
    0.66,
    0.08,
    0.1,
    light,
  ).rotation.z = angle;
}
