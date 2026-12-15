// Gate normals point into the destination. Crossing a narrow plane, rather
// than entering the wider interaction radius, keeps the side paths usable.
export function gatesFor(room, marks) {
  const gates = [];
  marks.forEach((mark, index) => {
    if (room === 'lobby') {
      const { x, z } = mark.object.position;
      const nx = Math.sin(mark.angle),
        nz = -Math.cos(mark.angle);
      gates.push({
        x: x - 1.24 * nx,
        z: z - 1.24 * nz,
        nx,
        nz,
        half: 1.32,
        index,
      });
    } else if (room === 'tutorial') {
      // Just in front of the solid door.
      gates.push({
        x: mark.x,
        z: mark.z - 0.38,
        nx: 0,
        nz: -1,
        half: 1.5,
        index,
      });
    } else if (mark.exit) {
      gates.push({
        x: mark.x,
        z: mark.object.position.z - 1.35,
        nx: 0,
        nz: 1,
        half: 1.65,
        index: -2,
      });
    }
  });
  return gates;
}

export function crossing(gates, from, to) {
  for (const { x, z, nx, nz, half, index } of gates) {
    const start = (from.x - x) * nx + (from.z - z) * nz;
    const end = (to.x - x) * nx + (to.z - z) * nz;
    if (start >= 0 || end < 0) continue;
    const t = -start / (end - start);
    const dx = from.x + (to.x - from.x) * t - x,
      dz = from.z + (to.z - from.z) * t - z;
    if (Math.abs(dx * nz - dz * nx) <= half) return index;
  }
  return null;
}
