export function exhibit({ box, sign, color, ink, rail, title, code }) {
  const x = 0;

  box(x, 2.36, -2.45, 4.15, 4.72, 1.12, ink);
  for (const s of [-1, 1]) {
    box(x + s * 0.84, 2.04, -1.85, 1.57, 4, 0.14, rail);
    box(x + s * 1.78, 2.13, -1.62, 0.12, 4.22, 0.16, color);
    box(x + s * 0.85, 2.55, -1.75, 0.95, 0.6, 0.12, ink);
    box(x + s * 0.85, 2.55, -1.66, 0.72, 0.34, 0.06, color);
    box(x + s * 1.6, 0.018, -0.65, 0.13, 0.028, 2.14, color);
  }
  box(x, 4.25, -1.62, 3.67, 0.15, 0.16, color);
  box(x, 5.07, -2.01, 4.15, 1.59, 0.5, rail);
  sign(x, 5.07, -1.72, 4, 1.48, code, title);
}
