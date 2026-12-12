// ctx.glb(file, opts): load a model (.glb, e.g. a prop made with Sculta) into a set, in the kit's look.
//   file: path relative to the episode folder ('props/lamp.glb')
//   opts: at [x, y, z] plan metres (Z up, like every set) · rot (degrees about the vertical) · scale · role (default: 'metal' for metallic parts, else 'prop')
//         look: 'kit' (default: toon for plain parts, ctx.pbr.metal for metallic ones, so the model matches the set) | 'raw' (keep the file's own PBR materials)
// Returns the THREE.Group, already added to the scene. Every mesh casts and receives shadows, and keeps the file's material name in userData.mat
// so --export-lock hands it to the Blender look pass.
import { GLTFLoader } from './vendor/GLTFLoader.js';

export function makeGlb(THREE, scene, dir, ctx) {
  const loader = new GLTFLoader();
  return async function glb(file, opts = {}) {
    const g = (await loader.loadAsync(dir + file)).scene, look = opts.look || 'kit';
    g.traverse(m => {
      if (!m.isMesh) return;
      const src = m.material, hex = '#' + src.color.getHexString(), metal = (src.metalness ?? 0) > .5;
      m.userData.mat = src.name || undefined; m.userData.role = opts.role || (metal ? 'metal' : 'prop');
      if (look === 'kit') m.material = metal ? ctx.pbr.metal('iron', { color: hex, rough: src.roughness, rust: 0, toon: hex }) : ctx.toon(hex);
      m.castShadow = m.receiveShadow = true;
    });
    const s = opts.scale ?? 1; g.scale.setScalar(s);
    g.position.copy(ctx.B2T(opts.at || [0, 0, 0])); g.rotation.y = (opts.rot || 0) * Math.PI / 180;
    g.name = opts.name || file.replace(/^.*\//, '').replace(/\.glb$/, '');
    scene.add(g); return g;
  };
}
