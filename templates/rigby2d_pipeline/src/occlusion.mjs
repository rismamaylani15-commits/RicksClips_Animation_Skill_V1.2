// DepthOcclusionController: the character is a set of flat parts inside the depth buffer of the three.js world.
//   - opaque world (terrain, trees, buildings, vehicles) draws first and writes depth; each character part is depth-tested
//     against it, so a trunk in front cuts the character exactly where it crosses (per-part meshes, per-pixel depth);
//   - the character then writes its own depth (alpha-tested pass), so anything transparent drawn later sorts against it;
//   - transparent world objects are ordered per frame: farther than the character -> drawn before it, nearer -> after.
//     That keeps the character's soft alpha edges correct over glass, smoke, water (no sorting errors, no halo).
import * as THREE from 'three';
import { CHAR_RENDER_ORDER } from './charmesh.mjs';

export class DepthOcclusionController {
  constructor(scene, character) { this.scene = scene; this.character = character; }

  /** Transparent world meshes (not the character, not helpers). */
  transparents() {
    const out = [];
    this.scene.traverse((o) => { if (o.isMesh && !o.userData.characterPart && !o.userData.shadowPart && o.material?.transparent) out.push(o); });
    return out;
  }

  /** Per frame, after the camera and character are placed. Returns [{ name, behind, renderOrder }]. */
  update(camera) {
    const view = camera.getWorldDirection(new THREE.Vector3());
    const camPos = camera.position;
    const charDepth = this.character.card.getWorldPosition(new THREE.Vector3()).sub(camPos).dot(view);
    const nParts = this.character.parts.length;
    return this.transparents().map((o) => {
      const c = new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      const behind = c.sub(camPos).dot(view) > charDepth;
      o.renderOrder = behind ? CHAR_RENDER_ORDER - 10 : CHAR_RENDER_ORDER + 2 * nParts + 10;
      return { name: o.name, behind, renderOrder: o.renderOrder };
    });
  }
}
