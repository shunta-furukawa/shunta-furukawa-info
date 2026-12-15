import { plaza } from './plaza.js';

const cabinets = {
  'playroom-beat': [
    0,
    'BEAT LINE',
    [
      '     ### ',
      '     # ##',
      '     #  #',
      '     #   ',
      '   ###   ',
      '  ####   ',
      '   ##    ',
    ],
  ],
  'playroom-harbor': [
    -1,
    'HARBOR',
    [
      '    #    ',
      '   ## #  ',
      '  ### ## ',
      ' #### ###',
      '    #    ',
      '#########',
      ' ####### ',
    ],
  ],
  'playroom-stars': [
    1,
    'STAR DROP',
    [
      '    #    ',
      '   ###   ',
      '#########',
      ' ####### ',
      '  #####  ',
      '  ## ##  ',
      ' ##   ## ',
    ],
  ],
};
export function build(options) {
  const { T, items } = options;
  const {
    room,
    put,
    mesh,
    ground,
    sign,
    pink,
    white,
    spot,
    finish,
    cameraView,
  } = plaza(options, true);
  const hall = put('Hall', 0, 0, 0);
  sign(hall, 'PLAY !', 12.3, 2.75, 10.17, -10.94, true);
  const lights = [];
  const square = new T.PlaneGeometry(0.43, 0.12);
  for (let i = -7; i <= 7; i++)
    lights.push(mesh(square, pink, i, 7.935, -11.16));
  const displays = [];
  for (const item of items) {
    if (item.hash === '#contact') {
      const mail = put('Mail', -9.1, 0, 4.9);
      mail.rotation.y = 1.11;
      sign(mail, 'MAIL', 2.9, 0.61, 4, 0);
      const marker = spot(-6.58, 6.3, mail, 1.52);
      marker.action = '連絡先';
      continue;
    }
    const [side, title, pattern] = cabinets[item.id];
    const cab = put('Cab', side * 8.36, 0, side ? -3.4 : -7.5);
    cab.rotation.y = -side * 0.42;
    sign(cab, title, 4.72, 0.83, 6.67, 1.58);
    const vertices = [];
    pattern.forEach((row, i) =>
      [...row].forEach((cell, j) => {
        if (cell === ' ') return;
        const x = (j - 4) * 0.383,
          y = (3 - i) * 0.375;
        for (const [u, v] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, -1],
          [1, 1],
          [-1, 1],
        ])
          vertices.push(x + 0.177 * u, y + 0.174 * v, 0);
      }),
    );
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    const icon = mesh(geo, pink, 0, 4.46, 1, cab);
    const mark = spot(6.61 * side, side ? 0.78 : -3.08, cab, 2.85);
    mark.action = '遊ぶ';
    const arrow = ground(
      new T.PlaneGeometry(0.64, 0.64),
      white,
      mark.x,
      0.084,
      mark.z,
    );
    arrow.rotation.z = Math.PI / 4;
    displays.push({ icon, mark });
  }
  finish();
  return {
    ...room,
    walkable: (x, z) => Math.abs(x) < 12.68 && z > -10.25 && z < 17,
    hint: 'ネオンゲーム街　ゲーム機を選ぼう。ピンクのポストは連絡先',
    view(state) {
      const t = cameraView(state);
      lights.forEach(
        (light, i) =>
          (light.material = Math.floor(t * 5 + i) % 3 ? pink : white),
      );
      displays.forEach(({ icon, mark }, i) => {
        const selected = room.marks[state.near] === mark;
        mark.ring.material = icon.material = selected ? white : pink;
        icon.position.y = 4.46 + 0.095 * Math.sin(3 * t + i);
      });
    },
  };
}
