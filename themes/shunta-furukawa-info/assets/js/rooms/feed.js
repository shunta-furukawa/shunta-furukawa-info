export function exhibit({ box, i, color, light }) {
  const x = 0;

  for (let j = -5; j <= 5; j++) {
    const h = 1.15 + 0.8 * Math.cos(j * 1.8 + i);
    box(x + j * 0.27, 2.32, -2, 0.15, h, 0.3, j % 2 ? light : color);
  }
}
