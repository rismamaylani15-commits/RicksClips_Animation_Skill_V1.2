// Shot: puts everything together. Three separate updates per frame, all keyed to a deterministic time (frame / fps):
//   animation update (RigbyAdapter) -> scene update (root, card, camera, shadows) -> render update (renderer).
// simulate() runs the whole shot without drawing (foot contact, bounds, camera plan); pose(n) / render(n) draw any frame.
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { RigbyAdapter } from './adapter.mjs';
import { CharacterMesh } from './charmesh.mjs';
import { CharacterBoundsController, CameraFramingController, boxCorners } from './camera.mjs';
import { FootContactController } from './foot.mjs';
import { CharacterShadowController } from './shadow.mjs';
import { ColorMatchController, loadHDR, makeProceduralHDR } from './color.mjs';
import { Terrain, buildProps, simpleProp } from './world.mjs';
import { DepthOcclusionController } from './occlusion.mjs';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const abs = (p) => (path.isAbsolute(p) ? p : path.join(ROOT, p));

export class Shot {
  /** opts.stage: 'ground' (flat plane, phases 2-3), 'full' (terrain, props, HDRI). Flags turn parts off for tests. */
  static async create(cfg, opts = {}) { const s = new Shot(cfg, opts); await s.init(); return s; }
  constructor(cfg, opts = {}) {
    const { stage = 'full', shadows = true, color = true, props = true } = opts;
    this.cfg = cfg; this.opts = opts; this.stage = stage; this.useShadows = shadows; this.useColor = color; this.useProps = props;
    this.fps = cfg.fps; this.N = Math.round(cfg.seconds * cfg.fps);
    this.adjust = {}; // frame -> { dist, rootY }, filled by the frame QC's repairs
  }

  async init() {
    const c = this.cfg.character;
    this.adapter = new RigbyAdapter({ skeleton: abs(c.skeleton), atlas: abs(c.atlas), fps: this.fps, hideSlots: c.hideSlots, skin: c.skin });
    this.adapter.play(c.animation, true);
    const setup = new CharacterBoundsController().local(this.adapter.frameAt(0).parts).all;
    this.heightPx = setup.y1 - setup.y0;
    this.s = c.heightM / this.heightPx; // metres per pixel
    this.character = new CharacterMesh(this.adapter, { pxToM: this.s });
    this.scene = new THREE.Scene();
    this.scene.add(this.character.root);
    // world
    if (this.stage === 'ground') {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9aa58a }));
      plane.name = 'ground';
      const grid = new THREE.GridHelper(200, 200, 0x55604a, 0x7d8870); grid.position.y = 0.002;
      this.scene.add(plane, grid); this.scene.background = new THREE.Color(0xcfe3f2);
      this.terrain = { raycast: () => 0, height: () => 0, mesh: plane };
      this.sunDir = new THREE.Vector3(-0.5, 0.8, 0.4).normalize();
      for (const f of this.opts.occluders ?? []) {
        const o = simpleProp(f.kind); o.name = f.id; o.position.set(f.x, 0, f.z); o.rotation.y = f.rotY ?? 0;
        o.traverse((m) => { if (m.isMesh) { m.material = new THREE.MeshBasicMaterial({ color: m.material.color }); m.userData.occluder = true; m.userData.propId = f.id; } });
        this.scene.add(o);
      }
    } else {
      const w = this.cfg.world;
      this.terrain = new Terrain({ seed: w.seed, path: { z: c.start[1], halfWidth: 3 }, ...(w.materials ? { materials: abs(w.materials) } : {}) });
      this.scene.add(this.terrain.mesh);
      const hdrFile = abs(w.hdri);
      if (!fs.existsSync(hdrFile)) makeProceduralHDR(hdrFile);
      this.colorCtl = new ColorMatchController(loadHDR(hdrFile), { override: w.grade ?? {} });
      const { probe, sun } = this.colorCtl.lights();
      this.scene.add(probe, sun, sun.target, this.colorCtl.skyDome());
      this.sun = sun; this.sunDir = this.colorCtl.sunDir.clone();
      this.scene.fog = new THREE.Fog(this.colorCtl.horizon, 35, 130); // distance haze in the HDRI's horizon colour
      if (this.useProps) {
        const { group, manifest } = await buildProps(this.terrain, { seed: w.seed, fixed: w.props ?? [] });
        this.scene.add(group); this.props = group; this.manifest = manifest;
      }
    }
    this.camCtl = new CameraFramingController(this.cfg.camera, this.cfg.width / this.cfg.height);
    this.boundsCtl = new CharacterBoundsController(this.cfg.camera);
    this.foot = new FootContactController(c.feet);
    if (this.useShadows) {
      this.shadow = new CharacterShadowController(this.character, { feet: c.feet });
      this.scene.add(this.shadow.group);
    }
    this.occlusion = new DepthOcclusionController(this.scene, this.character);
  }

  /** Full pass with no drawing. Fills this.frames[n] = { time, parts, soles, contact, root, facing, ang, target, dist, events }. */
  simulate({ extraDist = {} } = {}) {
    const N = this.N, c = this.cfg.character, A = this.adapter;
    A.play(c.animation, true);
    const parts = [], boxes = [];
    for (let n = 0; n < N; n++) {
      const f = A.frameAt(n);
      parts.push(f.parts); boxes.push(this.boundsCtl.local(f.parts, c.keyParts));
    }
    this.foot.pickAnchors(parts);
    const soles = parts.map((p) => this.foot.soles(p));
    this.runtimeEvents = A.events.slice();
    const contact = this.foot.contacts(soles, this.heightPx);
    if (this.shadow) { this.shadow.groundPx = this.foot.groundPx; this.shadow.farGroundPx = Math.min(...soles.flatMap((s) => c.feet.map((f, i) => (f.far && s[i] ? s[i].y : Infinity)))); }
    const pads = this.boundsCtl.paddings(boxes, this.fps);
    const dirW = new THREE.Vector3(c.direction[0], 0, c.direction[1]).normalize();
    const state = { anchor: [], start: new THREE.Vector3(c.start[0], 0, c.start[1]) };
    const frames = [];
    const card = this.character.card;
    let cardYaw = null;
    const nearIdx = c.feet.map((f, i) => (f.far ? -1 : i)).filter((i) => i >= 0);
    // Feet with an IK target (Rigby2D IK constraint) follow uneven ground through the rig; the root path is solved on a
    // flat plane first, then lifted onto the terrain (feetOnTerrain). Without IK targets the root rides the highest foot.
    const useIK = c.feet.some((f) => f.ik);
    const FLAT = { raycast: () => 0 };
    for (let n = 0; n < N; n++) {
      const ang = this.camCtl.angles(n / Math.max(1, N - 1));
      const { right } = this.camCtl.basis(ang);
      const facing = dirW.dot(right) >= 0 ? 1 : -1;
      // Yaw-only billboard. With two feet down a turning card drags them (the root solve pivots it about the middle of
      // the planted feet), so then it turns only as fast as keeps that drag under 2 mm per frame; with fewer feet down
      // it catches up at up to 12x the camera's own turn rate.
      const held = nearIdx.filter((i) => contact[n][i] && contact[n - 1]?.[i]);
      let rate = 12 * Math.abs(ang.yaw - (this.camCtl.angles(Math.max(0, n - 1) / Math.max(1, N - 1)).yaw)) + 1e-9;
      if (held.length >= 2) {
        const xs = held.map((i) => soles[n][i].x * this.s);
        rate = Math.min(rate, 0.002 / Math.max(0.01, (Math.max(...xs) - Math.min(...xs)) / 2));
      }
      if (cardYaw === null) cardYaw = ang.yaw;
      else cardYaw += THREE.MathUtils.clamp(ang.yaw - cardYaw, -rate, rate);
      card.rotation.set(0, cardYaw, 0); card.scale.set(this.s * facing, this.s, this.s);
      const cardX = new THREE.Vector3(Math.cos(cardYaw) * facing, 0, -Math.sin(cardYaw) * facing);
      const { root, planted, events } = this.foot.solve(n, soles[n], contact[n], contact[n - 1], cardX, this.s, useIK ? FLAT : this.terrain, state);
      frames.push({ n, time: n / this.fps, parts: parts[n], soles: soles[n], contact: contact[n], planted, root: root.clone(), facing, ang, cardYaw, cardX, box: boxes[n], pad: pads[n], events });
    }
    if (useIK) this.feetOnTerrain(frames);
    for (const f of frames) {
      card.rotation.set(0, f.cardYaw, 0); card.scale.set(this.s * f.facing, this.s, this.s);
      this.character.root.position.copy(f.root); this.character.root.updateMatrixWorld(true);
      f.corners = boxCorners(f.box.all, card);
      f.center = f.corners.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(0.25);
    }
    // camera: aim, then distance needed per frame against that aim, then the smoothed clip-safe curve
    const aim = this.camCtl.aim(frames.map((f) => f.center), this.fps);
    const need = frames.map((f, n) => this.camCtl.requiredDistance(f.corners, aim[n], f.ang, f.pad) * (1 + (extraDist[n] ?? 0)));
    const dist = this.camCtl.distances(need, this.fps);
    frames.forEach((f, n) => { f.target = aim[n]; f.need = need[n]; f.dist = dist[n]; });
    this.frames = frames;
    return frames;
  }

  /**
   * Puts the feet on uneven terrain. The body rides a smoothed ground height under the near feet (no pops), and every foot's
   * IK target moves by (terrain under that foot - body ground), so a planted foot stays exactly on its spot of ground while
   * the body moves over it. Re-solved by the Rigby2D runtime (IK, physics); 3 passes remove the small IK residual.
   */
  feetOnTerrain(frames) {
    const c = this.cfg.character, A = this.adapter, s = this.s, T = this.terrain;
    const near = c.feet.map((f, i) => (f.far ? -1 : i)).filter((i) => i >= 0);
    const footXZ = (f, i) => ({ x: f.root.x + f.cardX.x * f.soles[i].x * s, z: f.root.z + f.cardX.z * f.soles[i].x * s });
    const hb = frames.map((f) => near.reduce((a, i) => { const p = footXZ(f, i); return a + T.raycast(p.x, p.z); }, 0) / near.length);
    const sig = this.fps * 0.3, body = hb.map((_, n) => {
      let a = 0, w = 0;
      for (let k = Math.max(0, n - Math.ceil(3 * sig)); k <= Math.min(hb.length - 1, n + Math.ceil(3 * sig)); k++) { const g = Math.exp(-((k - n) ** 2) / (2 * sig * sig)); a += g * hb[k]; w += g; }
      return a / w;
    });
    A.play(c.animation, true);
    frames.forEach((f, n) => {
      // each foot keeps its x on the card (so a planted foot keeps its spot in the world) and moves to its ground height
      const want = c.feet.map((ft, i) => (ft.ik && f.soles[i] ? { bone: ft.ik, x: f.soles[i].x, y: f.soles[i].y + (T.raycast(footXZ(f, i).x, footXZ(f, i).z) - body[n]) / s } : null));
      const ik = {}; want.forEach((w, i) => { if (w) ik[w.bone] = { x: 0, y: w.y - f.soles[i].y }; });
      let parts, soles;
      for (let it = 0; it < 3; it++) {
        parts = A.frameAt(n, ik).parts; soles = this.foot.soles(parts);
        want.forEach((w, i) => { if (w && soles[i]) { ik[w.bone].x += w.x - soles[i].x; ik[w.bone].y += w.y - soles[i].y; } });
      }
      f.parts = parts; f.soles = soles; f.box = this.boundsCtl.local(parts, c.keyParts);
      f.root.y += body[n]; f.groundY = body[n];
    });
  }

  /** Scene update for frame n (animation data already simulated). */
  pose(n) {
    const f = this.frames[n];
    // per-frame corrections written by the frame QC (FrameQC.repair): camera distance factor, root height offset
    const adj = this.adjust[n] ?? {};
    this.character.setFrame({ parts: f.parts });
    this.character.root.position.copy(f.root); this.character.root.position.y += adj.rootY ?? 0;
    const cam = this.camCtl.place(f.target, f.dist * (adj.dist ?? 1), f.ang);
    this.character.card.rotation.set(0, f.cardYaw, 0);
    this.character.card.scale.set(this.s * f.facing, this.s, this.s);
    this.character.facing = f.facing;
    this.character.root.updateMatrixWorld(true);
    if (this.colorCtl && this.useColor) this.grade = this.colorCtl.apply(this.character, new THREE.Vector3(Math.sin(f.cardYaw), 0, Math.cos(f.cardYaw)));
    if (this.shadow) this.shadow.update(this.sunDir, (x, z) => this.terrain.raycast(x, z), f.soles, f.contact, this.s, this.heightPx);
    if (this.sun) { this.sun.target.position.copy(f.root); this.sun.position.copy(f.root).addScaledVector(this.sunDir, 60); this.sun.target.updateMatrixWorld(); }
    this.order = this.occlusion.update(cam);
    return cam;
  }

  render(renderer, n) {
    const cam = this.pose(n);
    renderer.render(this.scene, cam);
    return cam;
  }
}
