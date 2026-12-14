export function exhibit({ box, color, ink, rail }) {
  const x = 0;

  for (let j = 0; j < 4; j++) {
    box(x, 1.35 + j * 0.62, -2.21, 2.9, 0.56, 1.42, rail);
    for (let n = 0; n < 8; n++)
      box(x - 1.15 + n * 0.23, 1.35 + j * 0.62, -1.48, 0.1, 0.26, 0.1, ink);
    box(x + 1, 1.35 + j * 0.62, -1.48, 0.4, 0.08, 0.1, color);
  }
}
