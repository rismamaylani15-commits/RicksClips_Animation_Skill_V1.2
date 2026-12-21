// CharacterBoundsController + CameraFramingController.
// Bounds: box of every drawn vertex of the character (head, tail, legs, accessories all included) per frame, in card
// pixels and in world space, with adaptive padding (grows with how fast the silhouette is changing) and overscan.
// Camera: perspective, aimed at the silhouette's centre. For every frame the distance needed to keep the whole padded
// silhouette inside the safe frame is solved exactly; the shot's distance curve is then a moving max + smoothing of
// those needs, and finally never below any frame's need, so nothing is clipped and the size changes slowly.
// Modes: static (one position for the whole shot), tracking (follows), cinematic (follows + slow orbit and push-in).
import * as THREE from 'three';

export class CharacterBoundsController {
  constructor({ padding = 0.06, overscan = 0.04 } = {}) { this.padding = padding; this.overscan = overscan; }
  /** Card-pixel box of all parts, plus the box of each key part group. */
  local(parts, keyParts = {}) {
    const box = (list) => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const p of list) for (let k = 0; k < p.positions.length; k += 2) {
        const x = p.positions[k], y = p.positions[k + 1];
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      return Number.isFinite(x0) ? { x0, y0, x1, y1 } : null;
    };
    const keys = {};
    for (const [k, slots] of Object.entries(keyParts)) keys[k] = box(parts.filter((p) => slots.includes(p.slotName)));
    return { all: box(parts), keys };
  }
  /** Padding per frame: base + overscan scaled by how fast the box grows (extreme moves get more room). */
  paddings(boxes, fps) {
    return boxes.map((b, n) => {
      const p = boxes[Math.max(0, n - 1)].all, c = b.all;
      const ext = Math.max(c.x1 - c.x0, c.y1 - c.y0);
      const change = (Math.abs(c.x0 - p.x0) + Math.abs(c.x1 - p.x1) + Math.abs(c.y0 - p.y0) + Math.abs(c.y1 - p.y1)) / ext * fps;
      return this.padding + this.overscan * Math.min(1, change / 0.5);
    });
  }
}

/** World corners of a card-pixel box (z = 0 on the card). */
export function boxCorners(b, card) {
  return [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]].map(([x, y]) => new THREE.Vector3(x, y, 0).applyMatrix4(card.matrixWorld));
}

export class CameraFramingController {
  constructor(cfg, aspect) {
    this.cfg = { mode: 'tracking', pitchDeg: -6, yawDeg: 0, fovDeg: 40, safe: 0.9, orbitDeg: 20, push: 0.1, ...cfg };
    this.aspect = aspect;
    this.camera = new THREE.PerspectiveCamera(this.cfg.fovDeg, aspect, 0.1, 1000);
  }
  /** Camera yaw/elevation (radians) at time t (0..1 through the shot). */
  angles(u) {
    const c = this.cfg;
    const orbit = c.mode === 'cinematic' ? c.orbitDeg * (THREE.MathUtils.smootherstep(u, 0, 1) - 0.5) : 0;
    return { yaw: THREE.MathUtils.degToRad(c.yawDeg + orbit), elev: THREE.MathUtils.degToRad(-c.pitchDeg) };
  }
  basis({ yaw, elev }) {
    const back = new THREE.Vector3(Math.sin(yaw) * Math.cos(elev), Math.sin(elev), Math.cos(yaw) * Math.cos(elev)); // target -> camera
    const fwd = back.clone().negate();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    return { back, fwd, right, up };
  }
  /** Smallest distance that puts all points inside |ndc| <= limit (limit = safe - padding). */
  requiredDistance(points, target, ang, pad) {
    const { fwd, right, up } = this.basis(ang);
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.cfg.fovDeg / 2)), tanH = tanV * this.aspect;
    const lim = this.cfg.safe - pad;
    let d = 0;
    for (const P of points) {
      const r = P.clone().sub(target);
      const x = Math.abs(r.dot(right)), y = Math.abs(r.dot(up)), z = r.dot(fwd);
      d = Math.max(d, x / (lim * tanH) - z, y / (lim * tanV) - z);
    }
    return d;
  }
  /** Step 1: camera aim per frame (smoothed silhouette centre; one fixed point in static mode). */
  aim(targets, fps) {
    if (this.cfg.mode === 'static') {
      const mid = targets.reduce((a, t) => a.add(t), new THREE.Vector3()).multiplyScalar(1 / targets.length);
      return targets.map(() => mid.clone());
    }
    const sig = fps * 0.5;
    const xs = gauss(targets.map((t) => t.x), sig), ys = gauss(targets.map((t) => t.y), sig), zs = gauss(targets.map((t) => t.z), sig);
    return targets.map((_, i) => new THREE.Vector3(xs[i], ys[i], zs[i]));
  }
  /** Step 2: distance curve from per-frame needs (measured against the aim from step 1). Never below a frame's need. */
  distances(need, fps) {
    const N = need.length, c = this.cfg;
    if (c.mode === 'static') return need.map(() => Math.max(...need));
    const win = Math.round(fps * 0.5), sig = fps * 0.25;
    const movMax = need.map((_, i) => Math.max(...need.slice(Math.max(0, i - win), Math.min(N, i + win + 1))));
    let dist = gauss(movMax, sig);
    if (c.mode === 'cinematic') dist = dist.map((d, i) => d * (1 + c.push * (1 - i / Math.max(1, N - 1)))); // slow push-in
    return dist.map((v, i) => Math.max(v, need[i]));
  }
  place(target, dist, ang) {
    const { back } = this.basis(ang);
    this.camera.position.copy(target).addScaledVector(back, dist);
    this.camera.lookAt(target);
    this.camera.updateMatrixWorld(true);
    return this.camera;
  }
}

export function gauss(arr, sigma) {
  if (sigma <= 0) return arr.slice();
  const r = Math.ceil(sigma * 3), w = [];
  for (let k = -r; k <= r; k++) w.push(Math.exp(-(k * k) / (2 * sigma * sigma)));
  return arr.map((_, i) => {
    let s = 0, ws = 0;
    for (let k = -r; k <= r; k++) { const j = Math.min(arr.length - 1, Math.max(0, i + k)); s += arr[j] * w[k + r]; ws += w[k + r]; }
    return s / ws;
  });
}
