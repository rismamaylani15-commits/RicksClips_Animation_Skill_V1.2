// Phase 2: the character stands on a ground plane in 3D (metres), as a yaw-only billboard facing the camera.
import * as THREE from 'three';
import { Shot } from '../src/shot.mjs';
import { makeRenderer } from '../src/gl.mjs';
import { loadShot, savePNG, check } from './common.mjs';

export default async function phase2(out) {
  const R = []; const cfg = loadShot(); cfg.camera.mode = 'tracking'; cfg.seconds = 3;
  const shot = await Shot.create(cfg, { stage: 'ground', shadows: false });
  const frames = shot.simulate();
  let worstSecond = 0, worstGap = 0, worstH = 0, worstYaw = 0, worstUp = 0;
  for (const f of frames) {
    shot.pose(f.n);
    const card = shot.character.card;
    if (f.planted.length) { const lo = Math.min(...f.planted.map((i) => shot.character.toWorld(f.soles[i].x, f.soles[i].y).y)); worstGap = Math.max(worstGap, Math.abs(lo)); }
    for (const i of f.planted) worstSecond = Math.max(worstSecond, shot.character.toWorld(f.soles[i].x, f.soles[i].y).y);
    const top = shot.character.toWorld(0, f.box.all.y1).y, bot = shot.character.toWorld(0, f.box.all.y0).y;
    worstH = Math.max(worstH, Math.abs((top - bot) - (f.box.all.y1 - f.box.all.y0) * shot.s));
    const up = new THREE.Vector3(0, 1, 0).transformDirection(card.matrixWorld); worstUp = Math.max(worstUp, 1 - up.y);
    const nrm = new THREE.Vector3(0, 0, 1).transformDirection(card.matrixWorld);
    const toCam = shot.camCtl.camera.position.clone().sub(f.root); toCam.y = 0; toCam.normalize();
    worstYaw = Math.max(worstYaw, Math.abs(THREE.MathUtils.radToDeg(Math.acos(Math.min(1, Math.abs(nrm.dot(toCam)))))));
  }
  check(R, 'planted soles sit on the ground plane', worstGap < 0.002, `lowest planted sole: worst gap ${(worstGap * 1000).toFixed(2)} mm over ${frames.length} frames; other planted foot at most ${(worstSecond * 1000).toFixed(0)} mm up (touching down / lifting)`);
  check(R, 'character size in metres matches config', Math.abs((shot.heightPx * shot.s) - cfg.character.heightM) < 1e-6 && worstH < 1e-6, `${cfg.character.heightM} m tall, ${shot.s.toFixed(5)} m per pixel`);
  check(R, 'card stays upright (yaw-only billboard)', worstUp < 1e-9, `max tilt ${worstUp.toExponential(1)}`);
  check(R, 'card faces the camera', worstYaw < 3, `worst angle between card and camera ${worstYaw.toFixed(2)} deg (aim point is the silhouette centre, not the feet)`);
  const r = makeRenderer(cfg.width, cfg.height); 
  shot.render(r, 45); savePNG(`${out}/frame45_on_ground.png`, cfg.width, cfg.height, r.readFrame());
  return R;
}
