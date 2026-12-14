export const PINK = '#ff3b8d';
const slotKey = 'shunta-save-slots-v1';
const defaultKey = 'sf-rooms-color';
const valid = (value) => /^#[0-9a-f]{6}$/i.test(value);
export function initialColor() {
  try {
    const value = localStorage.getItem(defaultKey);
    if (valid(value)) return value;
  } catch {}
  return PINK;
}
export function currentColor() {
  try {
    const data = JSON.parse(localStorage.getItem(slotKey));
    const value = data?.slots?.[data.active]?.color;
    if (valid(value)) return value;
  } catch {}
  return initialColor();
}
// Never initialize a harbor slot or overwrite progress just to set the theme.
export function saveColor(color) {
  if (!valid(color)) return false;
  try {
    const data = JSON.parse(localStorage.getItem(slotKey));
    const slot = data?.slots?.[data.active];
    if (slot) {
      slot.color = color;
      localStorage.setItem(slotKey, JSON.stringify(data));
    } else localStorage.setItem(defaultKey, color);
    return true;
  } catch {
    return false;
  }
}
