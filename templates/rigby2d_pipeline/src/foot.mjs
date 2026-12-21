// FootContactController.
// Sole anchor of a foot = the lowest vertex of that foot's slot (configured per character), per frame, in card pixels.
// Contact = the sole is within `eps` of the lowest sole height of the whole shot (the animation's ground line).
// While a foot is planted its world point is locked: the character root is solved FROM the planted foot
// (root = anchor - cardX * soleX), so the foot cannot slide even while the card turns to follow the camera.
// The root height comes from raycasting the terrain under each planted sole (highest wins, so no foot goes into the ground).
import * as THREE from 'three';

export class FootContactController {
  /** @param {{ slot: string, depth?: number, far?: boolean }[]} feet */
  constructor(feet, { epsFrac = 0.012 } = {}) {
    this.feet = feet; this.epsFrac = epsFrac;
  }

  /** Picks each foot's anchor vertex once per shot: the vertex of the foot slot that is lowest on average (a fixed
   *  vertex index, so the anchor doesn't jump between heel and toe as the sole rocks). */
  pickAnchors(allParts) {
    this.anchorIdx = this.feet.map((f) => {
      const sum = [];
      for (const parts of allParts) {
        const p = parts.find((q) => q.slotName === f.slot); if (!p) continue;
        for (let k = 0; k < p.positions.length; k += 2) sum[k / 2] = (sum[k / 2] ?? 0) + p.positions[k + 1];
      }
      let best = 0; sum.forEach((v, i) => { if (v < sum[best]) best = i; });
      return best;
    });
  }

  /** Per foot: x of the anchor vertex, y of the lowest vertex (the sole), in card pixels; null if the foot isn't drawn. */
  soles(parts) {
    return this.feet.map((f, fi) => {
      const p = parts.find((q) => q.slotName === f.slot);
      if (!p) return null;
      let y = Infinity;
      for (let k = 1; k < p.positions.length; k += 2) y = Math.min(y, p.positions[k]);
      const i = this.anchorIdx?.[fi] ?? 0;
      return { x: p.positions[2 * i] ?? p.positions[0], y };
    });
  }

  /** Ground line and contact flags for all frames: soles[n][foot]. */
  contacts(soles, heightPx) {
    const near = this.feet.map((f, i) => (f.far ? -1 : i)).filter((i) => i >= 0);
    let ground = Infinity;
    for (const s of soles) for (const i of near) if (s[i]) ground = Math.min(ground, s[i].y);
    const eps = this.epsFrac * heightPx;
    this.groundPx = ground; this.epsPx = eps;
    // far feet have their own ground line (drawn higher in side-view art)
    const farGround = Math.min(...soles.flatMap((s) => this.feet.map((f, i) => (f.far && s[i] ? s[i].y : Infinity))));
    this.farGroundPx = farGround;
    // down = near the ground line AND not moving forward on the card (a planted foot slides back as the body passes over it)
    return soles.map((s, n) => s.map((p, i) => {
      if (!p || p.y > (this.feet[i].far ? farGround : ground) + eps) return false;
      const q = soles[n + 1]?.[i] ?? soles[n - 1]?.[i];
      const dx = soles[n + 1] ? q.x - p.x : p.x - q.x;
      return dx <= 0.5;
    }));
  }

  /**
   * Solves the root for one frame. cardX: world unit vector of the card's +x (facing included); s: metres per pixel.
   * state carries anchors between frames. Returns { root, planted, events }.
   */
  solve(n, sole, contact, prevContact, cardX, s, terrain, state) {
    const events = [];
    const near = this.feet.map((f, i) => i).filter((i) => !this.feet[i].far);
    const all = this.feet.map((f, i) => i);
    const planted = near.filter((i) => contact[i]);
    // near feet hold the root; far feet (side-view art) only when no near foot is down
    const holders = planted.length ? planted : all.filter((i) => this.feet[i].far && contact[i]);
    for (const i of all) if (!holders.includes(i)) state.anchor[i] = null;
    const solveFrom = (ids) => {
      let r = new THREE.Vector3(), ws = 0;
      for (const i of ids) {
        const lineY = this.feet[i].far ? this.farGroundPx : this.groundPx;
        const w = Math.max(1e-3, 1 - (sole[i].y - lineY) / this.epsPx) ** 2; // fades out while the foot lifts
        r.addScaledVector(new THREE.Vector3(state.anchor[i].x - cardX.x * sole[i].x * s, 0, state.anchor[i].z - cardX.z * sole[i].x * s), w); ws += w;
      }
      return ws ? r.multiplyScalar(1 / ws) : null;
    };
    const held = holders.filter((i) => state.anchor[i]);
    let root = n > 0 ? solveFrom(held) : null;
    if (!root) root = state.root ? state.root.clone().add(state.vel ?? new THREE.Vector3()) : state.start.clone();
    root.y = 0;
    // feet touching down now get their anchor from this frame's root (so they agree with the feet already down)
    for (const i of holders) if (!state.anchor[i]) {
      state.anchor[i] = new THREE.Vector3(root.x + cardX.x * sole[i].x * s, 0, root.z + cardX.z * sole[i].x * s);
      if (n > 0) events.push({ frame: n, foot: this.feet[i].slot, type: 'contact', far: !!this.feet[i].far });
    }
    if (state.root) state.vel = root.clone().sub(state.root).setY(0);
    // the lowest planted sole touches the ground exactly (no float); airborne frames keep the animation's ground line
    const pts = (planted.length ? planted : near).map((i) => ({ i, x: root.x + cardX.x * sole[i].x * s, z: root.z + cardX.z * sole[i].x * s }));
    const line = planted.length ? Math.min(...planted.map((i) => sole[i].y)) : this.groundPx;
    let y = -Infinity;
    for (const p of pts) y = Math.max(y, terrain.raycast(p.x, p.z) - (planted.length ? sole[p.i].y : line) * s);
    root.y = y;
    state.root = root;
    return { root, planted, events };
  }
}
