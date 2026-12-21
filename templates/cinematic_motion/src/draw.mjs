// Draws one solved frame of the pirate as flat 2D ink art (Ricks Clips puppet look) on three
// layers: back (limbs on the far side), body (torso, head, centre limbs), front (near side).
// The 3D joint positions are flattened onto a card that faces the camera, so a planted foot
// stays where it is on the deck whatever the body or camera does. Limbs are smooth curves
// through the IK joints (no rigid bone pieces), the face sits on a sphere and turns with the head.
import { createCanvas } from '@napi-rs/canvas';
import { DIM } from './rig.mjs';
import { sub3, dot3, len3, clamp, lerp } from './motion/core.mjs';

export const CARD = { x0: -175, x1: 175, y0: -14, y1: 322, sc: 2 }; // card space (skeleton px) and pixels per px
export const CARD_W = (CARD.x1 - CARD.x0) * CARD.sc, CARD_H = (CARD.y1 - CARD.y0) * CARD.sc;
const INK = '#1c191d', RED = '#d6343b', WHITE = '#f7f2e8', SKIN = '#fbf8f1', SHOE = '#232023', DOT = '#fff4e0';
const LIMB = 5.6, OUT = 3.1, HAND_R = 6.6, HEAD_R = DIM.headR;
const LAYER_DEPTH = 4; // px of depth (toward camera) that sends a part to the front/back layer

export class CharacterPainter {
  constructor() {
    this.layers = ['back', 'body', 'front'].map((name) => { const c = createCanvas(CARD_W, CARD_H); return { name, c, g: c.getContext('2d') }; });
  }
  /** cam: {x, z} camera position on the deck (skeleton px). Returns {origin, R, toCam, layers}. */
  paint(fr, cam) {
    const O = { x: fr.pel.x, y: 0, z: fr.pel.z };
    const tc = { x: cam.x - O.x, y: 0, z: cam.z - O.z }; const l = Math.hypot(tc.x, tc.z); tc.x /= l; tc.z /= l;
    const R = { x: tc.z, y: 0, z: -tc.x };
    const P = (p) => ({ x: dot3(sub3(p, O), R), y: p.y, d: dot3(sub3(p, O), tc) });
    const J = Object.fromEntries(Object.entries(fr.J).map(([k, v]) => [k, P(v)]));
    const layerOf = (d) => (d > LAYER_DEPTH ? 2 : d < -LAYER_DEPTH ? 0 : 1);
    for (const L of this.layers) { L.g.setTransform(1, 0, 0, 1, 0, 0); L.g.clearRect(0, 0, CARD_W, CARD_H); L.g.setTransform(CARD.sc, 0, 0, -CARD.sc, -CARD.x0 * CARD.sc, CARD.y1 * CARD.sc); L.g.lineCap = 'round'; L.g.lineJoin = 'round'; }
    const g = (i) => this.layers[i].g;
    const facing = dot3(fr.F, R); // +1 profile to the right, 0 facing camera, -1 profile left
    const side = dot3(fr.L, R);   // how much the character's side runs across the picture (front/back view)
    // order inside each layer: legs, torso, tails, head, arms
    const legs = ['l', 'r'].map((s) => ({ s, d: (J['ankle_' + s].d + J['hip_' + s].d) / 2 }));
    const arms = ['l', 'r'].map((s) => ({ s, d: (J['wrist_' + s].d + J['elbow_' + s].d) / 2 }));
    for (const leg of legs.sort((a, b) => a.d - b.d)) this.leg(g(layerOf(leg.d)), J, leg.s, fr, P);
    this.torso(g(1), J, fr, facing, side);
    this.tails(g(1), J);
    this.head(g(1), J, fr, R, tc);
    for (const arm of arms.sort((a, b) => a.d - b.d)) this.arm(g(layerOf(arm.d)), J, arm.s, fr);
    return { origin: O, R, toCam: tc, layers: this.layers };
  }
  curve(g, a, k, b, w, color = INK) {
    // quadratic through the joint k (control = 2k - (a+b)/2): a bent rubber-hose limb, no corner
    const c = { x: 2 * k.x - (a.x + b.x) / 2, y: 2 * k.y - (a.y + b.y) / 2 };
    g.strokeStyle = color; g.lineWidth = w;
    g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(c.x, c.y, b.x, b.y); g.stroke();
  }
  leg(g, J, s, fr, P) {
    const hip = J['hip_' + s], knee = J['knee_' + s], ank = J['ankle_' + s], toe = J['toe_' + s];
    this.curve(g, { x: hip.x, y: hip.y + 4 }, knee, ank, LIMB);
    // shoe: heel behind the ankle, toe along the foot; short when the foot points at the camera
    let dx = toe.x - ank.x, dy = toe.y - ank.y; const l = Math.hypot(dx, dy) || 1;
    const shown = Math.max(l, 5); dx = (dx / l) * shown; dy = (dy / l) * shown;
    g.strokeStyle = SHOE; g.lineWidth = 8.5;
    g.beginPath(); g.moveTo(ank.x - dx * 0.22, ank.y - dy * 0.22 - 1); g.lineTo(ank.x + dx * 0.85, ank.y + dy * 0.85 - 1); g.stroke();
  }
  arm(g, J, s, fr) {
    const sh = J['shoulder_' + s], el = J['elbow_' + s], wr = J['wrist_' + s];
    this.curve(g, sh, el, wr, LIMB);
    g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = OUT;
    g.beginPath(); g.arc(wr.x, wr.y, HAND_R, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  torso(g, J, fr, facing, side) {
    const sq = fr.torso.sq;
    const wDepth = 44, wFront = 54; // bean-shaped body like the reference pirates
    const w = Math.hypot(wDepth * facing, wFront * Math.abs(side)) / Math.sqrt(sq); // volume kept under squash
    const B = { x: J.pelvis.x, y: J.pelvis.y - 14 }, M = J.spineMid, T = J.chestTop;
    const up = norm({ x: T.x - B.x, y: T.y - B.y }), n = { x: up.y, y: -up.x };
    const belly = 3 * facing; // a little tummy forward in profile
    const pts = (k) => [
      [B, 0.46 * w, 0], [lerp2(B, M, 0.5), 0.55 * w, 0.6], [M, 0.56 * w, 1], [lerp2(M, T, 0.55), 0.5 * w, 0.3], [T, 0.36 * w, 0],
    ].map(([p, hw, bl]) => ({ x: p.x + n.x * k * hw + (k > 0 === belly > 0 ? Math.abs(belly) * bl * Math.sign(n.x * k) : 0), y: p.y + n.y * k * hw }));
    const right = pts(1), left = pts(-1).reverse();
    const top = { x: T.x + up.x * 6, y: T.y + up.y * 6 };
    const path = () => {
      g.beginPath(); g.moveTo(right[0].x, right[0].y);
      smoothThrough(g, [...right, top, ...left]);
      g.closePath();
    };
    g.save(); path(); g.fillStyle = WHITE; g.fill(); g.clip();
    // stripes across the shirt, perpendicular to the spine
    g.strokeStyle = RED; g.lineWidth = 7;
    for (let k = 0; k < 7; k++) {
      const c = { x: B.x + up.x * (4 + k * 13), y: B.y + up.y * (4 + k * 13) };
      g.beginPath(); g.moveTo(c.x - n.x * 60, c.y - n.y * 60); g.lineTo(c.x + n.x * 60, c.y + n.y * 60); g.stroke();
    }
    g.restore();
    path(); g.strokeStyle = INK; g.lineWidth = OUT; g.stroke();
  }
  tails(g, J) {
    g.strokeStyle = RED; g.lineCap = 'round';
    for (const [a, b, c, w] of [['tail1', 'tail1T', 'tail2T', 6.5]]) {
      g.lineWidth = w + OUT * 2; g.strokeStyle = INK; this.poly(g, [J[a], J[b], J[c]]);
      g.lineWidth = w; g.strokeStyle = RED; this.poly(g, [J[a], J[b], J[c]]);
    }
    g.lineWidth = 4.2; g.strokeStyle = INK; this.poly(g, [J.tuft1, J.tuft1T, J.tuft2T]);
  }
  poly(g, p) { g.beginPath(); g.moveTo(p[0].x, p[0].y); smoothThrough(g, p.slice(0)); g.stroke(); }
  head(g, J, fr, R, tc) {
    const f = fr.face, C = J.head, hs = fr.torso.hsq;
    const rx = HEAD_R / Math.sqrt(hs), ry = HEAD_R * hs;
    // neck
    g.strokeStyle = INK; g.lineWidth = LIMB; g.beginPath(); g.moveTo(J.chestTop.x, J.chestTop.y); g.lineTo(J.neckTop.x, J.neckTop.y + 4); g.stroke();
    // head orientation (yaw from the deck, pitch = nod)
    const yaw = (f.yaw * Math.PI) / 180, pitch = (-f.pitch * Math.PI) / 180;
    const Ff = { x: Math.cos(yaw), y: 0, z: Math.sin(yaw) }, Lf = { x: Math.sin(yaw), y: 0, z: -Math.cos(yaw) };
    const dirOf = (yo, po) => { // feature direction on the head sphere (degrees: + yaw = character's left, + pitch = up)
      const y = (yo * Math.PI) / 180, p = (po * Math.PI) / 180 + pitch;
      return { x: Math.cos(p) * (Math.cos(y) * Ff.x + Math.sin(y) * Lf.x), y: Math.sin(p), z: Math.cos(p) * (Math.cos(y) * Ff.z + Math.sin(y) * Lf.z) };
    };
    const onHead = (d, r = 1) => ({ x: C.x + dot3(d, R) * rx * r, y: C.y + d.y * ry * r, vis: dot3(d, tc) });
    // back of the head knot (behind the head when it is on the far side)
    const knot = onHead(dirOf(180, 22), 0.95);
    const drawKnot = () => { g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = OUT; g.beginPath(); g.ellipse(knot.x, knot.y, 7, 6, 0, 0, Math.PI * 2); g.fill(); g.stroke(); };
    if (knot.vis < 0.2) drawKnot();
    // skull
    g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = OUT;
    g.beginPath(); g.ellipse(C.x, C.y, rx, ry, 0, 0, Math.PI * 2); g.fill();
    // bandana: the cap of the sphere above a tilted band line
    g.save(); g.beginPath(); g.ellipse(C.x, C.y, rx, ry, 0, 0, Math.PI * 2); g.clip();
    const band = [];
    for (let a = 0; a <= 360; a += 10) { const p = onHead(dirOf(a, 30)); if (p.vis > -0.05) band.push(p); }
    const pv = (1 + Math.sin(pitch)) * 0.5;
    g.fillStyle = RED; g.beginPath();
    g.moveTo(C.x - rx * 1.2, C.y + ry * (0.32 + 0.25 * Math.sin(pitch)));
    g.lineTo(C.x + rx * 1.2, C.y + ry * (0.32 + 0.25 * Math.sin(pitch)));
    g.lineTo(C.x + rx * 1.2, C.y + ry * 1.2); g.lineTo(C.x - rx * 1.2, C.y + ry * 1.2); g.closePath(); g.fill();
    g.fillStyle = DOT;
    for (const [yo, po] of [[0, 50], [60, 48], [-60, 48], [120, 52], [-120, 52], [180, 50], [30, 72], [-30, 72], [150, 72], [-150, 72]]) {
      const p = onHead(dirOf(yo, po)); if (p.vis > 0.15) { g.beginPath(); g.ellipse(p.x, p.y, 3.2 * Math.max(0.35, p.vis), 2.6, 0, 0, Math.PI * 2); g.fill(); }
    }
    g.strokeStyle = INK; g.lineWidth = 2.2; g.beginPath();
    g.moveTo(C.x - rx * 1.2, C.y + ry * (0.32 + 0.25 * Math.sin(pitch))); g.lineTo(C.x + rx * 1.2, C.y + ry * (0.32 + 0.25 * Math.sin(pitch))); g.stroke();
    g.restore();
    g.strokeStyle = INK; g.lineWidth = OUT; g.beginPath(); g.ellipse(C.x, C.y, rx, ry, 0, 0, Math.PI * 2); g.stroke();
    if (knot.vis >= 0.2) drawKnot();
    // face
    const lookR = { x: dot3(f.look, R), y: f.look.y };
    for (const sgn of [1, -1]) {
      const e = onHead(dirOf(sgn * 24, 4), 0.93);
      if (e.vis < 0.08) continue;
      const fore = Math.max(0.35, e.vis) ** 0.6;
      const ew = 6.2 * fore * Math.max(0.7, f.eye > 1 ? f.eye : 1), eh = 8.2 * clamp(f.eye, 0.05, 1.5);
      if (f.eye < 0.15) { g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(e.x - ew, e.y - 1); g.quadraticCurveTo(e.x, e.y - 4, e.x + ew, e.y - 1); g.stroke(); }
      else {
        g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 2.2;
        g.beginPath(); g.ellipse(e.x, e.y, ew, eh, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        const pr = 3.6 * f.pup;
        const px = e.x + clamp(lookR.x, -1, 1) * (ew - pr) * 0.75, py = e.y + clamp(lookR.y, -1, 1) * (eh - pr) * 0.75;
        g.save(); g.beginPath(); g.ellipse(e.x, e.y, ew, eh, 0, 0, Math.PI * 2); g.clip();
        g.fillStyle = INK; g.beginPath(); g.ellipse(px, py, pr * fore, pr, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px + 1, py + 1.2, 0.9 * f.pup, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      // brow: + browA = worried (inner end up), - = cross
      const b = onHead(dirOf(sgn * 24, 26 + f.browY * 8), 0.95);
      if (b.vis > 0.1) {
        // which end of this brow is the inner one (toward the face's middle) on screen
        const leftIsInner = (sgn * dot3(Lf, R)) > 0 ? true : (sgn * dot3(Lf, R)) < 0 ? false : sgn < 0;
        const lift = Math.sin((f.browA * Math.PI) / 180) * 6 * fore; // + raises the inner end (worry), - lowers it (cross)
        const hw = 6 * fore;
        g.strokeStyle = INK; g.lineWidth = 3;
        g.beginPath(); g.moveTo(b.x - hw, b.y + (leftIsInner ? lift : -lift)); g.lineTo(b.x + hw, b.y + (leftIsInner ? -lift : lift)); g.stroke();
      }
    }
    const m = onHead(dirOf(0, -30), 0.92);
    if (m.vis > 0.05) {
      const fore = Math.max(0.3, m.vis) ** 0.7, mw = 8.5 * f.mWide * fore;
      if (f.mOpen > 0.08) {
        const mh = 2 + 11 * f.mOpen;
        g.fillStyle = '#5a1e22'; g.strokeStyle = INK; g.lineWidth = 2.4;
        g.beginPath(); g.ellipse(m.x, m.y - f.mSmile * 2, mw * (0.7 + 0.3 * (1 - f.mOpen)), mh / 2, 0, 0, Math.PI * 2); g.fill();
        if (f.teeth > 0.1) { g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(m.x - mw, m.y - f.mSmile * 2 + mh / 2 - 3.5 * f.teeth, mw * 2, 6); g.restore(); }
        g.stroke();
      } else {
        g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath();
        g.moveTo(m.x - mw, m.y + f.mSmile * 3); g.quadraticCurveTo(m.x, m.y - f.mSmile * 6, m.x + mw, m.y + f.mSmile * 3); g.stroke();
        if (f.teeth > 0.1) { g.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(m.x + k * mw * 0.35, m.y - 3); g.lineTo(m.x + k * mw * 0.35, m.y + 3); g.stroke(); } }
      }
    }
    if (f.sweat > 0.05) {
      const s = onHead(dirOf(-60, 30), 1.02);
      g.globalAlpha = clamp(f.sweat); g.fillStyle = '#7fc7ef'; g.strokeStyle = INK; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(s.x, s.y + 7); g.quadraticCurveTo(s.x + 5, s.y - 2, s.x, s.y - 4); g.quadraticCurveTo(s.x - 5, s.y - 2, s.x, s.y + 7); g.fill(); g.stroke(); g.globalAlpha = 1;
    }
  }
}

function norm(v) { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; }
function lerp2(a, b, u) { return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) }; }
/** Catmull-Rom through points as quadratic pieces (path already at p[0]). */
function smoothThrough(g, p) {
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    g.bezierCurveTo(b.x + (c.x - a.x) / 6, b.y + (c.y - a.y) / 6, c.x - (d.x - b.x) / 6, c.y - (d.y - b.y) / 6, c.x, c.y);
  }
}
