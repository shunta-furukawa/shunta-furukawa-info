// Blender exports static vertex colors and separate tintable *_Pink meshes.
export function createSet(T, model, color) {
  const group = new T.Group(),
    parts = new Map(),
    marks = [],
    obstacles = [];
  const basic = (options) =>
    new T.MeshBasicMaterial({ toneMapped: false, ...options });
  const plain = basic({ vertexColors: true, side: T.DoubleSide });
  const trim = basic({ vertexColors: true, side: T.DoubleSide, color });
  const ink = basic({ color: 0x272531 }),
    white = basic({ color: 0xffffff }),
    pink = basic({ color });
  for (const mesh of [...model.children]) {
    const key = mesh.name.replace(/_Pink$/, '');
    if (!parts.has(key)) parts.set(key, new T.Group());
    mesh.material.dispose();
    mesh.material = key === mesh.name ? plain : trim;
    parts.get(key).add(mesh);
  }
  function put(name, x, y, z, parent = group) {
    const o = parts.get(name).clone();
    o.name = name;
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function mesh(geometry, material, x, y, z, parent = group) {
    const o = new T.Mesh(geometry, material);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function ground(g, mat, x, y, z) {
    const o = mesh(g, mat, x, y, z);
    o.rotation.x = -Math.PI / 2;
    return o;
  }
  const ray = new T.Raycaster();
  function pick(camera, x, y) {
    ray.setFromCamera({ x, y }, camera);
    const targets = marks.flatMap((m) =>
      [m.object, m.stone].filter((o) => o?.visible),
    );
    const hit = ray.intersectObjects(targets, true)[0];
    if (!hit) return -1;
    let part = hit.object;
    while (part.parent !== group) part = part.parent;
    const index = marks.findIndex((m) => m.object === part || m.stone === part);
    return marks[index]?.exit ? -2 : index;
  }

  return {
    group,
    marks,
    obstacles,
    basic,
    ink,
    white,
    pink,
    trim,
    put,
    mesh,
    ground,
    pick,
  };
}

// The outer ring takes the player's accent. Keep whites and blacks in the
// printed artwork intact even when the theme is dark.
export function collectible(T, mesh, itemMap, id, pink, x, z) {
  const item = mesh(
    new T.PlaneGeometry(1.85, 1.85),
    new T.MeshBasicMaterial({
      map: itemMap?.(id) ?? null,
      alphaTest: 0.35,
      side: T.DoubleSide,
      toneMapped: false,
    }),
    x,
    1.3,
    z,
  );
  const rim = new T.Mesh(new T.RingGeometry(1, 1.04, 48), pink);
  rim.name = 'pickup-ring';
  rim.position.z = -0.05;
  item.add(rim);
  return item;
}
