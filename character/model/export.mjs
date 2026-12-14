import { writeFile } from 'node:fs/promises';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { model } from './body.mjs';
import { clips } from './motion.mjs';

// Node's Blob supports arrayBuffer(), while r180 expects browser FileReader.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const rig = model();
const animations = clips(rig);
if (!animations.every((c) => c.validate())) throw Error('Invalid animation track');
const binary = await new GLTFExporter().parseAsync(rig, { binary: true, animations });
const dest = new URL('../../themes/shunta-furukawa-info/assets/models/explorer-a.glb', import.meta.url);
await writeFile(dest, new Uint8Array(binary));
console.log(dest.pathname, binary.byteLength);
