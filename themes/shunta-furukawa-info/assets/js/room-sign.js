// The HUD and canvas lettering share the same local Latin face. A canvas
// doesn't repaint when fonts arrive, so wait before building any room.
// Each lazy room has its own bundle. Resolve the HUD style in each bundle.
function hudType() {
  const style = getComputedStyle(document.getElementById('place'));
  return {
    family: style.fontFamily,
    weight: style.fontWeight,
    tracking: parseFloat(style.letterSpacing) / parseFloat(style.fontSize),
  };
}
export async function loadLettering() {
  const { family, weight } = hudType();
  await document.fonts
    .load(weight + ' 32px ' + family, 'LOBBY')
    .catch(() => {});
}
export function lettering(c, text, x, y, width, size) {
  const { family, weight, tracking } = hudType();
  c.save();
  c.translate(x, y);
  c.transform(1, 0, Math.tan((-7 * Math.PI) / 180), 1, 0, 0);
  c.font = weight + ' ' + size + 'px ' + family;
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const glyphs = Array.from(text);
  const widths = glyphs.map((letter) => c.measureText(letter).width);
  const gap = size * tracking;
  const span = widths.reduce((a, b) => a + b, 0) + gap * (glyphs.length - 1);
  const scale = Math.min(1, width / span);
  c.scale(scale, scale);
  const metrics = c.measureText('H');
  const baseline = metrics.actualBoundingBoxAscent / 2;
  let left = -span / 2;
  glyphs.forEach((g, i) => {
    c.fillText(g, left + widths[i] / 2, baseline);
    left += widths[i] + gap;
  });
  c.restore();
}
