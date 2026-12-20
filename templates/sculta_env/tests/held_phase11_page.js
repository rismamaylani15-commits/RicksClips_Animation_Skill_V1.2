// Phase 11 test page (CB 2026-12-20, master command 5): a prop held by RigbyCard.hold() rides the hand bone of the Rigby2D pose.
import * as THREE from 'three';
import { RigbyCard } from '../env/rigby_card.js';
const R = { checks: [] }, ok = (name, pass, info) => R.checks.push({ name, pass: !!pass, info });
const RIG = new URLSearchParams(location.search).get('rig') || '/sculta_env/characters/cowboy.rigby';
try {
  const card = await RigbyCard.load(RIG, { id: 't', height: 1.75, clips: [{ anim: 'walk', at: 0, loop: true }] });
  const cam = new THREE.PerspectiveCamera(40, 9 / 16, .1, 100); cam.position.set(0, 1.2, 4); cam.lookAt(0, 1, 0);
  const scene = new THREE.Scene(); scene.add(card.group);
  const hammer = new THREE.Mesh(new THREE.BoxGeometry(.03, .3, .03).translate(0, .15, 0)); card.hold(hammer, { from: 0.2, to: 1.4 });
  const bi = card.held[0].bi, hand = () => { const W = card.rig.pose.world[bi]; return new THREE.Vector3((W.tx - card.rig.pose.world[0].tx) * card.mpu, W.ty * card.mpu, 0).applyMatrix4(card.card.matrixWorld); };
  let worst = 0, moved = 0, prev = null; const vis = [];
  for (let f = 0; f < 48; f++) { const t = f / 30; card.update(t, 1 / 30, cam, null); scene.updateMatrixWorld(true); vis.push(hammer.visible);
    if (!hammer.visible) continue; const hp = hand(), op = hammer.getWorldPosition(new THREE.Vector3());
    const n = new THREE.Vector3(0, 0, 1).applyQuaternion(card.card.getWorldQuaternion(new THREE.Quaternion())), gap = op.clone().addScaledVector(n, -card.held[0].depth).distanceTo(hp), toCam = cam.position.clone().sub(hp).normalize().dot(op.clone().sub(hp));
    worst = Math.max(worst, gap); if (prev) moved = Math.max(moved, hp.distanceTo(prev)); prev = hp; R.depth = toCam; }
  ok('the prop stays on the hand bone every frame', worst < 0.01, { worstGapM: +worst.toFixed(4), handMovesUpToM: +moved.toFixed(3), bone: card.sk.bones[bi].name });
  ok('the hand really moves during the walk (the test means something)', moved > 0.005, { moved });
  ok('the prop stands toward the lens, in front of the fist', R.depth > 0.06, { depthM: R.depth });
  ok('shown only between from and to', !vis[0] && vis[10] && !vis[45], { f0: vis[0], f10: vis[10], f45: vis[45] });
  card.dirV.set(-1, 0, 0); card.update(0.5, 1 / 30, cam, null); scene.updateMatrixWorld(true);
  ok('it mirrors with the card', card.card.scale.x === -1 && hammer.getWorldScale(new THREE.Vector3()).x < 0, { flip: card.card.scale.x });
} catch (err) { R.error = String(err.stack || err); }
window.RESULT = R;
