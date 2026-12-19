// Cinematic camera: plays a shot list on a PerspectiveCamera. Deterministic: call update(t, dt) once per frame in order.
// Shot: { start, end, type, from: { pos, target, fov }, to: { pos, target, fov }, ease, blend, follow, offset, look, lead, handheld }
//   static  hold `from`                         dolly  move pos (and target) from -> to
//   pan     pos fixed, target from -> to        tilt   same as pan, for vertical target moves
//   zoom    fov from -> to (pos, target fixed)  orbit  circle from.pos -> to.pos around the target, radius and height eased
//   follow  track a character: camera = character + offset (default behind-side), aimed at character + look,
//           spring-smoothed (no snap), leading the move by `lead` seconds of its velocity
// blend: seconds to travel smoothly from wherever the previous shot left the camera (0 or absent = cut)
// frame: [character ids] kept whole on screen by pulling the camera back (follow shots keep their character by default; false = off)
// handheld: amplitude in metres of a slow breathing drift (0 = locked off); from.roll / to.roll: dutch angle (deg); sway: roll drift (deg)
// whipOut: { dur, dist } push forward fast at the end of the shot; whipIn: { dur, dist } arrive from a fast push (zoom blur on both)
import * as THREE from 'three';
import { FramingController } from './framing.js';

export const EASE = {
  linear: t => t, in: t => t * t * t, out: t => 1 - Math.pow(1 - t, 3),
  inOut: t => t * t * (3 - 2 * t), smoother: t => t * t * t * (t * (t * 6 - 15) + 10),
};
const V = (a) => new THREE.Vector3(...a);
const noise1 = (x) => Math.sin(x * 1.3) * 0.6 + Math.sin(x * 2.9 + 1.7) * 0.3 + Math.sin(x * 5.3 + 0.4) * 0.1;

export class CineCamera {
  // characters: (id) => ({ position: Vector3, velocity: Vector3, height }) or null
  constructor(camera, shots, characters = () => null, collide = null) {
    this.collide = collide;   // collide(from, to): metres free from `from` toward `to` before the set (main.js raycasts); the framing pull-back stops there
    this.cam = camera; this.shots = [...shots].sort((a, b) => a.start - b.start); this.chars = characters;
    this.state = { pos: new THREE.Vector3(), target: new THREE.Vector3(), fov: camera.fov }; this.active = null; this.blendFrom = null; this.inited = false; this.blur = 0; this.framing = new FramingController();
  }
  duration() { return this.shots.length ? Math.max(...this.shots.map(s => s.end)) : 6; }
  shotAt(t) { let s = this.shots[0]; for (const x of this.shots) if (t >= x.start) s = x; return s; }
  // where the shot wants the camera at time t (before blending and smoothing)
  desired(s, t) {
    const u = Math.min(1, Math.max(0, (t - s.start) / Math.max(1e-6, s.end - s.start))), e = (EASE[s.ease] || EASE.smoother)(u);
    const f = s.from || {}, to = s.to || f, out = { pos: V(f.pos || [0, 1.6, 6]), target: V(f.target || [0, 1, 0]), fov: f.fov || 40 };
    switch (s.type) {
      case 'static': break;
      case 'pan': case 'tilt': out.target.lerp(V(to.target || f.target), e); break;
      case 'zoom': out.fov += ((to.fov || out.fov) - out.fov) * e; break;
      case 'orbit': { const c = V(to.target || f.target), a = V(f.pos).sub(c), b = V(to.pos || f.pos).sub(c);
        const a0 = Math.atan2(a.x, a.z), a1 = Math.atan2(b.x, b.z); let da = a1 - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
        const ang = a0 + da * e, rad = THREE.MathUtils.lerp(Math.hypot(a.x, a.z), Math.hypot(b.x, b.z), e), y = THREE.MathUtils.lerp(a.y, b.y, e);
        out.pos.set(c.x + Math.sin(ang) * rad, c.y + y, c.z + Math.cos(ang) * rad); out.target.copy(V(f.target)).lerp(c, e); out.fov += ((to.fov || out.fov) - out.fov) * e; break; }
      case 'follow': { const ch = this.chars(s.follow); if (!ch) break;
        const lead = ch.velocity.clone().multiplyScalar(s.lead ?? 0.4), off = V(s.offset || [0, 0.4, 5]).multiplyScalar(ch.height / 1.75);
        out.target.copy(ch.position).add(V(s.look || [0, ch.height * 0.62, 0])).add(lead); out.pos.copy(ch.position).add(lead).add(off); out.fov = (to.fov || f.fov || 38); break; }
      default: /* dolly */ out.pos.lerp(V(to.pos || f.pos), e); out.target.lerp(V(to.target || f.target), e); out.fov += ((to.fov || out.fov) - out.fov) * e;
    }
    return out;
  }
  update(t, dt = 1 / 24) {
    if (this.lastT !== undefined && t < this.lastT) { this.inited = false; this.framing = new FramingController(); }   // time went back (a seek): start the springs fresh, so a frame never depends on what was rendered before
    this.lastT = t;
    const s = this.shotAt(t); if (!s) return;
    const want = this.desired(s, t);
    if (s !== this.active) {   // new shot: remember where we were so `blend` can carry the move across the join
      this.blendFrom = this.inited && s.blend ? { pos: this.state.pos.clone(), target: this.state.target.clone(), fov: this.state.fov } : null;
      this.active = s; if (!s.blend || !this.inited) { this.state.pos.copy(want.pos); this.state.target.copy(want.target); this.state.fov = want.fov; }
    }
    if (this.blendFrom && t - s.start < s.blend) {
      const k = EASE.smoother((t - s.start) / s.blend);
      want.pos.lerpVectors(this.blendFrom.pos, want.pos, k); want.target.lerpVectors(this.blendFrom.target, want.target, k); want.fov = THREE.MathUtils.lerp(this.blendFrom.fov, want.fov, k);
    }
    // follow shots are spring-smoothed so the camera trails and settles; scripted moves are already eased curves
    const k = s.type === 'follow' ? 1 - Math.exp(-dt * (s.stiffness || 3.5)) : 1;
    this.state.pos.lerp(want.pos, this.inited ? k : 1); this.state.target.lerp(want.target, this.inited ? k : 1); this.state.fov += (want.fov - this.state.fov) * (this.inited ? k : 1); this.inited = true;
    const hh = s.handheld ?? 0.012, p = this.state.pos.clone().add(new THREE.Vector3(noise1(t * 0.7) * hh, noise1(t * 0.5 + 9) * hh * 0.7, noise1(t * 0.6 + 4) * hh * 0.5));
    // framing: follow shots (or any shot with `frame: [ids]`; `frame: false` = off) keep every drawn part of those characters inside the safe frame
    const keep = (s.frame === false ? [] : (s.frame || (s.type === 'follow' && s.follow ? [s.follow] : []))).map(this.chars).filter(c => c && c.rig && c.group.visible);
    const fr = this.framing.update(t, dt, p, this.state.target, this.state.fov, this.cam.aspect, keep, s.end), aim = this.state.target.clone(); let fov = this.state.fov;
    this.pullBack = fr.back;
    if (fr.back || fr.shift) { const fw = aim.clone().sub(p).normalize(), side = fw.clone().cross(new THREE.Vector3(0, 1, 0)).normalize();
      const away = p.clone().sub(aim).setY(0).normalize(); p.addScaledVector(side, fr.shift); aim.addScaledVector(side, fr.shift);
      // never back into a wall or a tree: stop 0.3 m before the set and widen the lens for the rest of the pull-back
      let back = fr.back; if (this.collide && back > 0) { const free = Math.max(0, this.collide(p, p.clone().addScaledVector(away, back + 0.3)) - 0.3); if (free < back) {
        const d0 = p.distanceTo(aim); fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(fov) / 2) * (d0 + back) / (d0 + free))); back = free; } }
      p.addScaledVector(away, back); }
    // whip push: the end of a shot accelerates forward into the next one, the next shot arrives decelerating; blur follows the speed
    const fwd = this.state.target.clone().sub(this.state.pos).normalize(); this.blur = 0;
    if (s.whipOut && t > s.end - s.whipOut.dur) { const k = (t - (s.end - s.whipOut.dur)) / s.whipOut.dur; p.addScaledVector(fwd, s.whipOut.dist * k * k * k); this.blur = k * k; }
    if (s.whipIn && t < s.start + s.whipIn.dur) { const k = (t - s.start) / s.whipIn.dur; p.addScaledVector(fwd, -s.whipIn.dist * Math.pow(1 - k, 3)); this.blur = Math.max(this.blur, (1 - k) * (1 - k)); }
    this.cam.position.copy(p); this.cam.fov = fov; this.cam.updateProjectionMatrix(); this.cam.lookAt(aim);
    // roll: a set dutch angle eased from -> to, plus a slow sway (degrees)
    const u = Math.min(1, Math.max(0, (t - s.start) / Math.max(1e-6, s.end - s.start))), r0 = (s.from && s.from.roll) || 0, r1 = (s.to && s.to.roll !== undefined) ? s.to.roll : r0;
    const roll = r0 + (r1 - r0) * EASE.smoother(u) + (s.sway || 0) * noise1(t * 0.45 + 2);
    if (roll) this.cam.rotateZ(THREE.MathUtils.degToRad(roll));
  }
}
