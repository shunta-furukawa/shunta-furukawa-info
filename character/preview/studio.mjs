import * as T from '../../themes/shunta-furukawa-info/assets/js/vendor/three.module.js';
import gles from 'node-gles-webgl2';
import { PNG } from 'pngjs';

export function studio(width, height, aa = 2) {
  const w = width * aa,
    h = height * aa;
  const gl = gles.createWebGLRenderingContext({ width: w, height: h, majorVersion: 3, minorVersion: 0 });
  const canvas = {
    width: w,
    height: h,
    style: {},
    addEventListener() {},
    removeEventListener() {},
    getContext() {
      return gl;
    }
  };
  gl.canvas = canvas;
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  renderer.setSize(w, h, false);
  const scene = new T.Scene();
  const light = new T.DirectionalLight(0xffffff, 2.1);
  light.position.set(-0.5, 0.83, 0.72);
  scene.add(light, new T.AmbientLight(0xffffff, 1.7));
  renderer.setClearColor(0xdde0e5);
  const raw = new Uint8Array(w * h * 4);
  function frame(camera) {
    renderer.render(scene, camera);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, raw);
    const error = gl.getError();
    if (error !== gl.NO_ERROR) throw Error('WebGL error ' + error);
    const png = new PNG({ width, height });
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const out = 4 * (y * width + x);
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let j = 0; j < aa; j++)
            for (let i = 0; i < aa; i++) sum += raw[4 * ((h - 1 - y * aa - j) * w + x * aa + i) + c];
          png.data[out + c] = Math.round(sum / (aa * aa));
        }
        png.data[out + 3] = 255;
      }
    return png;
  }
  function ortho(mid = 1.62, span = 3.5) {
    const half = span * 0.5,
      hw = (half * width) / height;
    const camera = new T.OrthographicCamera(-hw, hw, half, -half, 0.1, 20);
    camera.position.set(0, mid, 6);
    return camera;
  }
  return { scene, renderer, gl, frame, ortho };
}
