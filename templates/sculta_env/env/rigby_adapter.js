// Rigby2D adapter: animation data only, no renderer. It poses a Rigby2D rig at an exact time (frame / fps, never a
// running clock), walks the rig through the runtime's own drawSkeletonGeometry (regions, meshes and linked meshes with
// their deform, IK, skins, draw order keys and clipping attachments, all as the Rigby2D editor draws them), reports the
// animation events crossed between two times, and the rig-space bounds of the drawn pose. A renderer (rigby_card.js)
// only turns the triangles it emits into pixels.
import { Pose, drawSkeletonGeometry, imageLookup, geometryCache } from '../../rigby2d_core/core/index.js';

export class RigbyAdapter {
  /** sk: a Rigby2D Skeleton; images: { name: image }; clips: [{ anim, at (s), loop }] */
  constructor(sk, images, clips) {
    this.sk = sk; this.pose = new Pose(sk); this.lookup = imageLookup(images); this.cache = geometryCache();
    this.clips = clips.map(c => ({ ...c, a: this.anim(c.anim) }));
  }
  anim(name) { const a = this.sk.animations.find(x => x.name === name); if (!a) throw new Error(`rig has no animation '${name}': ${this.sk.animations.map(x => x.name).join(', ')}`); return a; }
  static time(frame, fps) { return frame / fps; }   // the only clock: a frame number, so every render of a frame is the same
  /** offsets: [[bone, dy], ...] rig units added to those bones' local y after the animation (feet raised by IK onto the ground) */
  poseAt(a, t, offsets) { this.pose.reset(this.sk); this.pose.apply(this.sk, a, t, 1); if (offsets) for (const [b, dy] of offsets) this.pose.local[b].y += dy; this.pose.updateWorld(this.sk); return this.pose; }
  setup() { this.pose.reset(this.sk); this.pose.updateWorld(this.sk); return this.pose; }
  rootX(a, t) { return this.poseAt(a, t).world[0].tx; }
  local(c, lt) { return c.loop ? lt % c.a.duration : Math.min(lt, c.a.duration); }
  // clip active at t, its local time, and the root-motion distance (rig units) walked since t = 0
  clipAt(t) {
    let dist = 0, cur = this.clips[0], i = 0;
    for (let k = 0; k < this.clips.length; k++) { const c = this.clips[k], next = this.clips[k + 1]; if (t < c.at) break; cur = c; i = k;
      if (next && t >= next.at) dist += this.travel(c, next.at - c.at); }
    const lt = Math.max(0, t - cur.at); return { c: cur, i, lt, dist: dist + this.travel(cur, lt) };
  }
  travel(c, lt) { const d = c.a.duration, x0 = this.rootX(c.a, 0);
    if (!c.loop) return this.rootX(c.a, Math.min(lt, d)) - x0;
    return Math.floor(lt / d) * (this.rootX(c.a, d) - x0) + this.rootX(c.a, lt % d) - x0; }
  /** Pose the rig at t; returns { c, at (clip time), dist, rootX, box: drawn bounds, low: lowest drawn point (rig units, 0 = floor) }. */
  sample(t, offsets) { const s = this.clipAt(t), at = this.local(s.c, s.lt); this.poseAt(s.c.a, at, offsets); const box = this.bounds(); return { ...s, at, rootX: this.pose.world[0].tx, box, low: box[1] }; }
  /** emit(image, blend, positions, uvs, triangles, light, dark) for every drawn piece of the current pose, in draw order. */
  geometry(emit) { drawSkeletonGeometry(this.sk, this.pose, this.lookup, emit, { cache: this.cache }); }
  /** [minX, minY, maxX, maxY] of everything drawn in the current pose (rig units, Y up). */
  bounds() { const b = [Infinity, Infinity, -Infinity, -Infinity];
    this.geometry((img, bl, p) => { for (let k = 0; k < p.length; k += 2) { if (p[k] < b[0]) b[0] = p[k]; if (p[k] > b[2]) b[2] = p[k]; if (p[k + 1] < b[1]) b[1] = p[k + 1]; if (p[k + 1] > b[3]) b[3] = p[k + 1]; } });
    return b; }
  /** Events keyed in (t0, t1], loops unrolled: [{ time (s, film time), name, int, float, string }]. */
  events(t0, t1) {
    const out = [];
    for (let k = 0; k < this.clips.length; k++) {
      const c = this.clips[k], end = this.clips[k + 1]?.at ?? Infinity, d = c.a.duration;
      const keys = (c.a.events || []).filter(e => e.time <= d); if (!keys.length || t1 < c.at || t0 >= end) continue;
      const n0 = c.loop && d > 0 ? Math.max(0, Math.floor((t0 - c.at) / d)) : 0, n1 = c.loop && d > 0 ? Math.floor((Math.min(t1, end) - c.at) / d) : 0;
      for (let n = n0; n <= n1; n++) for (const e of keys) { const ft = c.at + e.time + n * d;
        if (ft > t0 && ft <= t1 && ft < end) out.push({ ...e, time: ft, clip: c.anim }); }
    }
    return out.sort((x, y) => x.time - y.time);
  }
}
