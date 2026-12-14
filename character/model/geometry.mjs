// The origin in the A front view is (320, 871). +Z points out of the page.
// Author in pixels, export in game units with local pivots and Y pointing up.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const unit = 3.23 / 854;
export const point = (x, y, z) => new T.Vector3(x, 871 - y, z).multiplyScalar(unit);
export const palette = {
  outline: 0x08080a,
  ink: 0x08080a,
  cloth: 0x17171d,
  fold: 0x292930,
  graphite: 0x414044,
  silver: 0x969696,
  white: 0xfdfffe,
  accent: 0xff3b8d
};
const materials = Object.fromEntries(
  Object.entries(palette).map(([name, color]) => [
    name,
    new T.MeshBasicMaterial({ name, color, side: name === 'outline' ? T.FrontSide : T.DoubleSide })
  ])
);
const origins = new WeakMap();
export function joint(parent, name, x = 0, y = 871, z = 0) {
  const node = new T.Group();
  node.name = name;
  const pivot = point(x, y, z);
  origins.set(node, pivot);
  node.position.copy(pivot);
  if (parent) {
    node.position.sub(origins.get(parent));
    parent.add(node);
  }
  return node;
}
export function add(node, color, geometry) {
  const offset = origins.get(node);
  if (color === 'outline') {
    const indices = geometry.index.array;
    for (let i = 0; i < indices.length; i += 3) [indices[i], indices[i + 1]] = [indices[i + 1], indices[i]];
  }
  geometry.translate(-offset.x, -offset.y, -offset.z);
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal'); // KHR_materials_unlit
  const mesh = new T.Mesh(geometry, materials[color]);
  node.add(mesh);
  return mesh;
}
// Merge only pieces with the same pivot and swatch. The articulated hierarchy
// and the independently tintable parts must survive export.
export function batch(root) {
  const joints = [];
  root.traverse((o) => {
    if (o.isGroup) joints.push(o);
  });
  for (const node of joints) {
    const meshes = node.children.filter((c) => c.isMesh);
    for (const mat of new Set(meshes.map((m) => m.material))) {
      const parts = meshes.filter((m) => m.material === mat);
      const geo = mergeGeometries(parts.map((m) => m.geometry));
      const combined = new T.Mesh(geo, mat);
      combined.name = node.name + '_' + mat.name;
      node.remove(...parts);
      node.add(combined);
    }
  }
}
export function grid(node, color, columns, rows, sample) {
  const positions = [],
    indices = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= columns; i++) {
      const p = point(...sample(i / columns, j / rows));
      positions.push(p.x, p.y, p.z);
      if (i && j) {
        const d = j * (columns + 1) + i,
          a = d - columns - 2;
        indices.push(a, d - 1, d, a, d, a + 1);
      }
    }

  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  return add(node, color, g);
}
export function oval(node, color, x, y, z, w, h, d, n = 16) {
  const g = new T.SphereGeometry(1, n, Math.ceil(n * 0.65));
  g.scale(w * unit, h * unit, d * unit);
  g.translate(...point(x, y, z).toArray());
  return add(node, color, g);
}
export function line(node, color, path, r, steps = 14, sides = 7) {
  const curve = new T.CatmullRomCurve3(path.map((p) => point(...p)));
  return add(node, color, new T.TubeGeometry(curve, steps, r * unit, sides));
}
export const mix = (a, b, t) => a + (b - a) * t;
export function bez(points, t) {
  const [a, b, c, d] = points,
    u = 1 - t;
  return a.map((v, i) => v * u ** 3 + 3 * b[i] * t * u * u + 3 * c[i] * t * t * u + d[i] * t ** 3);
}
// Sections are [y, half width, half depth, z, x]. A superellipse gives the
// soles and backpack rounded corners without the highlights of hard bevels.
export function loft(node, color, sections, n = 20, power = 1) {
  const pow = (v) => Math.sign(v) * Math.abs(v) ** power;
  const sample = (u, v) => {
    const [y, w, d, z = 0, x = 0] = sections[Math.round(v * (sections.length - 1))];
    return [x + w * pow(Math.sin(u * 2 * Math.PI)), y, z + d * pow(Math.cos(u * 2 * Math.PI))];
  };
  return grid(node, color, n, sections.length - 1, sample);
}
