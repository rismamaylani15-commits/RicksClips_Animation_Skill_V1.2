// RigbyAdapter: loads a Rigby2D export (.json or .skel + .atlas + page PNGs) with the official
// Rigby2D runtime (vendor/rigby2d-core, unmodified) and turns each frame into renderer-free data:
// parts in draw order with world-space (pixel, Y up) vertices, page UVs, two-color tint, blend mode,
// slot and bone names. Clipping, meshes, weights, IK, physics, skins, draw order and events are done
// by the runtime itself (drawSkeletonGeometry / AnimationState), nothing here re-implements them.
// Time is deterministic: frame n is reached by stepping exactly 1/fps from t=0.
import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import { AnimationState, Pose, parseAtlas, readSkeletonJson, isSkeletonBinary, readSkeletonBinary, atlasLookup, drawSkeletonGeometry } from '../vendor/rigby2d-core/index.js';

const nextPow2 = (n) => 2 ** Math.ceil(Math.log2(n));

export class RigbyAdapter {
  /** @param {{ skeleton: string, atlas: string, fps?: number, skin?: string, hideSlots?: string[] }} o */
  constructor(o) {
    this.fps = o.fps ?? 30;
    const bytes = new Uint8Array(fs.readFileSync(o.skeleton));
    const json = isSkeletonBinary(bytes) ? readSkeletonBinary(bytes) : JSON.parse(new TextDecoder().decode(bytes));
    this.sk = readSkeletonJson(json, path.basename(o.skeleton)).skeleton;
    if (o.skin) this.sk.skin = o.skin;
    this.atlas = parseAtlas(fs.readFileSync(o.atlas, 'utf8'));
    this.pages = this.atlas.pages.map((p) => loadPage(path.join(path.dirname(o.atlas), p.name), p));
    this.hide = new Set(o.hideSlots ?? []);
    this.lookup = atlasLookup(this.atlas, (page) => {
      const i = this.atlas.pages.indexOf(page);
      return { id: i, width: page.width, height: page.height };
    });
    this.pose = new Pose(this.sk);
    this.state = new AnimationState();
    this.events = [];
    this.state.addListener({ event: (entry, e) => this.events.push({ name: e.name, time: this.time, data: e }) });
    this.frame = -1;
    this.time = 0;
  }

  get animations() { return this.sk.animations.map((a) => a.name); }
  slotName(i) { return this.sk.slots[i]?.name; }
  boneOfSlot(i) { return this.sk.bones[this.sk.slots[i]?.bone]?.name; }

  /** Starts an animation from frame 0 (call before stepping). */
  play(name, loop = true) {
    this.state.stop();
    this.pose.setToSetup?.(this.sk);
    this.state.play(this.sk, name, loop, 0);
    this.anim = { name, loop };
    this.frame = -1;
    this.time = 0;
    this.events = [];
  }

  /** Advances to frame n (n >= current, forward only, fixed steps) and returns the frame's parts.
   *  ik: { boneName: dyPx | {x, y} } moves IK target bones (skeleton pixels) after the animation is applied, then the
   *  runtime re-solves the world (its own IK, physics with no extra time step) - used to put feet on uneven terrain. */
  frameAt(n, ik = null) {
    if (n < this.frame) this.play(this.anim.name, this.anim.loop); // rewind deterministically
    while (this.frame < n) {
      const dt = this.frame < 0 ? 0 : 1 / this.fps;
      this.frame++;
      this.time = this.frame / this.fps;
      this.state.update(this.sk, dt);
    }
    this.state.apply(this.sk, this.pose);
    if (ik) {
      for (const [name, d] of Object.entries(ik)) {
        const i = this.sk.bones.findIndex((b) => b.name === name);
        if (i < 0) throw new Error(`IK target bone "${name}" not in skeleton`);
        if (typeof d === 'number') this.pose.local[i].y += d; else { this.pose.local[i].x += d.x; this.pose.local[i].y += d.y; }
      }
      this.pose.updateWorld(this.sk);
    }
    return { frame: n, time: this.time, parts: this.parts() };
  }

  /** Current pose as parts in draw order. Arrays are copied (the runtime reuses its own). */
  parts() {
    const out = [];
    let slot = -1;
    drawSkeletonGeometry(this.sk, this.pose, this.lookup, (tex, blend, positions, uvs, triangles, light, dark) => {
      const name = this.slotName(slot);
      const page = this.pages[tex.id];
      const u = Float32Array.from(uvs);
      for (let k = 0; k < u.length; k += 2) { u[k] *= page.uScale; u[k + 1] *= page.vScale; }
      out.push({ order: out.length, slot, slotName: name, bone: this.boneOfSlot(slot), page: tex.id, blend,
        positions: Float32Array.from(positions), uvs: u, triangles: Uint16Array.from(triangles),
        light: [...light], dark: dark ? [...dark] : [0, 0, 0, 0] });
    }, { between: (s) => { slot = s; }, skip: (i) => this.hide.has(this.slotName(i)) });
    return out;
  }

  /** Runtime events fired in (t0, t1]. */
  eventsBetween(t0, t1) { return this.events.filter((e) => e.time > t0 && e.time <= t1); }
}

/** Reads a page PNG, premultiplies alpha (clean filtered edges, no halo) and pads it to a power of two (mipmaps on WebGL1). */
function loadPage(file, page) {
  const png = PNG.sync.read(fs.readFileSync(file));
  const W = nextPow2(png.width), H = nextPow2(png.height);
  const data = new Uint8Array(W * H * 4);
  const s = png.data;
  const premult = !page.pma;
  for (let y = 0; y < png.height; y++) {
    for (let x = 0; x < png.width; x++) {
      const i = (y * png.width + x) * 4, j = (y * W + x) * 4, a = s[i + 3];
      if (premult) {
        data[j] = (s[i] * a + 127) / 255; data[j + 1] = (s[i + 1] * a + 127) / 255; data[j + 2] = (s[i + 2] * a + 127) / 255;
      } else { data[j] = s[i]; data[j + 1] = s[i + 1]; data[j + 2] = s[i + 2]; }
      data[j + 3] = a;
    }
  }
  return { name: page.name, width: W, height: H, data, uScale: png.width / W, vScale: png.height / H };
}
