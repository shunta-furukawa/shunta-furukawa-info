import { plaza } from './plaza.js';
import { operate } from './tuner.js';

const stations = {
  'feed-x': { side: 0, label: 'X' },
  'feed-zenn': { side: -1, label: 'ZENN' },
  'feed-github': { side: 1, label: 'GITHUB' },
};
export function build(options) {
  const { T, items } = options;
  const {
    room,
    put,
    mesh,
    ground,
    sign,
    white,
    pink,
    ink,
    spot,
    finish,
    cameraView,
  } = plaza(options, false);
  put('Roof', 0, 0, 0);
  put('Sky', 0, 0, 0);
  const dish = put('Dish', 0, 7.9, -10);
  const waves = put('Waves', 0, 0, 0, dish);
  room.obstacles.push({ x: 0, z: -10, r: 4 });
  const stoneGeo = new T.OctahedronGeometry(0.51);
  const tuned = new Set();
  for (const item of items) {
    const { side, label } = stations[item.id];
    const x = side * 7.3,
      z = side ? 1 : -2.1;
    const radio = put('Radio', side * 8.94, 0, z - 3.22);
    radio.rotation.y = -side * 0.49;
    sign(radio, label, 3.52, 0.86, 2.76, 1.09);
    const mark = spot(x, z, radio, 2.15);
    const lamp = mesh(new T.PlaneGeometry(2.92, 0.14), ink, 0, 3.65, 0, radio);
    const stone = mesh(stoneGeo, pink, x, 1.3, z);
    stone.scale.y = 1.38;
    const check = ground(new T.PlaneGeometry(0.77, 0.77), white, x, 0.083, z);
    check.rotation.z = Math.PI / 4;
    mark.stone = stone;
    mark.sync = () => {
      const on = item.dataset.locked === 'false';
      if (on) tuned.add(item.id);
      else tuned.delete(item.id);
      lamp.material = on ? pink : ink;
      mark.ring.material = on ? white : pink;
      stone.visible = !on;
      check.visible = on;
    };
    mark.sync();
  }
  finish();
  let scan = 0,
    bearing = 0;
  return {
    ...room,
    operate,
    action: '受信',
    walkable: (x, z) => Math.hypot(x, z - 2) < 16.5,
    hint:
      tuned.size === 3
        ? '全局受信　持ち物から読み返せます'
        : '星空通信局　光る石のそばで「受信」',
    receipt(id) {
      bearing = stations[id].side * 0.54;
      scan = 2.7;
      return tuned.size === 3
        ? '全局受信！　アンテナが点灯しました'
        : '受信成功　' + tuned.size + ' / 3';
    },
    view(state) {
      if (state.moving || state.manual || state.reduced) scan = 0;
      scan = Math.max(0, scan - state.dt);
      const t = cameraView(state, scan > 0);
      dish.rotation.x = -0.49;
      dish.rotation.y = scan > 0 ? bearing : 0.46 * Math.sin(t * 0.6);
      waves.visible = scan > 0 || tuned.size === 3;
      waves.scale.setScalar(1 + 0.055 * Math.sin(4 * t));
    },
  };
}
