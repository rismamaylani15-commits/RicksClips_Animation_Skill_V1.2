// Phase 1: one Rigby2D character loaded into three.js.
// Proof: the three.js character (CharacterMesh) is drawn pixel-for-pixel against Rigby2D's own reference
// WebGL renderer (vendor/rigby2d-webgl, unmodified) on the same headless GL, for several walk frames.
import * as THREE from 'three';
import createGL from 'gl';
import { RigbyAdapter } from '../src/adapter.mjs';
import { CharacterMesh } from '../src/charmesh.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { WebGLRenderer as RigbyGL } from '../vendor/rigby2d-webgl/renderer.js';
import { loadShot, rel, savePNG, check } from './common.mjs';

export default async function phase1(out) {
  const R = [];
  const shot = loadShot(); const c = shot.character;
  const A = new RigbyAdapter({ skeleton: rel(c.skeleton), atlas: rel(c.atlas), fps: shot.fps, hideSlots: c.hideSlots });
  check(R, 'skeleton loaded (bones, slots, animations)', A.sk.bones.length > 0 && A.animations.includes(c.animation), `${A.sk.bones.length} bones, ${A.sk.slots.length} slots, anims ${A.animations.join(', ')}`);
  A.play(c.animation);
  const W = 540, H = 960, cam = { x: 0, y: 540, zoom: 0.3 };

  // Reference: Rigby2D's renderer.
  const rgl = createGL(W, H, { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: true, alpha: true });
  const ref = new RigbyGL(rgl);
  const pages = new Map(A.pages.map((p) => [p.name, { width: p.width, height: p.height, data: p.data }]));
  const atlas = { ...A.atlas, pages: A.atlas.pages.map((p) => ({ ...p, pma: true })) };
  const refTex = ref.atlasTextures(atlas, pages);

  // Ours: three.js, orthographic camera with the same pixel mapping.
  const r3 = makeRenderer(W, H, { antialias: false });
  r3.outputColorSpace = THREE.LinearSRGBColorSpace;
  r3.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const ch = new CharacterMesh(A, { pxToM: 1, mipmaps: false });
  scene.add(ch.root);
  const ortho = new THREE.OrthographicCamera(cam.x - W / 2 / cam.zoom, cam.x + W / 2 / cam.zoom, cam.y + H / 2 / cam.zoom, cam.y - H / 2 / cam.zoom, -10, 10);

  let worst = 0, worstCov = 0;
  for (const n of [0, 12, 24, 43, 60, 86]) {
    const f = A.frameAt(n);
    ref.begin(W, H, cam); rgl.viewport(0, 0, W, H); rgl.clearColor(0, 0, 0, 0); rgl.clear(rgl.COLOR_BUFFER_BIT);
    ref.drawSkeleton(A.sk, A.pose, refTex, { skip: (i) => A.hide.has(A.slotName(i)) }); ref.end();
    const a = new Uint8Array(W * H * 4); rgl.readPixels(0, 0, W, H, rgl.RGBA, rgl.UNSIGNED_BYTE, a);
    const flip = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) flip.set(a.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    ch.setFrame(f); ch.card.scale.set(1, 1, 1); ch.root.updateMatrixWorld(true);
    r3.render(scene, ortho); const b = r3.readFrame();
    let sum = 0, cov = 0, px = 0;
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.abs(flip[i] - b[i]) + Math.abs(flip[i + 1] - b[i + 1]) + Math.abs(flip[i + 2] - b[i + 2]) + Math.abs(flip[i + 3] - b[i + 3]);
      sum += d; if ((flip[i + 3] > 8) !== (b[i + 3] > 8)) cov++; if (flip[i + 3] > 8) px++;
    }
    const mean = sum / (W * H * 4); worst = Math.max(worst, mean); worstCov = Math.max(worstCov, cov / Math.max(1, px));
    if (n === 43) { savePNG(`${out}/frame43_rigby_reference.png`, W, H, flip); savePNG(`${out}/frame43_threejs.png`, W, H, b); }
  }
  check(R, 'three.js draw matches Rigby2D reference renderer', worst < 1.0 && worstCov < 0.002, `worst mean diff ${worst.toFixed(3)}/255 per channel, worst coverage mismatch ${(worstCov * 100).toFixed(3)}% of character pixels`);
  // Frame accuracy: stepping to frame n twice (and rewinding) gives the identical pose.
  const p1 = JSON.stringify(Array.from(A.frameAt(50).parts[3].positions)); A.frameAt(10);
  const p2 = JSON.stringify(Array.from(A.frameAt(50).parts[3].positions));
  check(R, 'deterministic frame timing (rewind gives same pose)', p1 === p2, 'frame 50 compared after rewinding');
  return R;
}
