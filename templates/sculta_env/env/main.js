// Page entry: page.html?scene=/sculta_env/scenes/bank.json&w=720&h=1280
// Exposes window.ENV (world, characters, camera, builder) and window.renderAt(t, dt) for render.mjs and agents.
import * as THREE from 'three';
import { SceneBuilder } from './builder.js';
import { createEngine } from './engine.js';
window.addEventListener('error', e => (window.ERRORS ||= []).push(String(e.message)));
window.addEventListener('unhandledrejection', e => (window.ERRORS ||= []).push(String(e.reason && e.reason.stack || e.reason)));
const q = new URLSearchParams(location.search), W = +q.get('w') || 720, H = +q.get('h') || 1280, sceneUrl = new URL(q.get('scene'), location.href);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); document.body.appendChild(renderer.domElement);
const E = await createEngine({ renderer, W, H, sceneUrl: sceneUrl.href, assetBase: new URL('../assets/', location.href).href }), { world, chars, cine, doc, catalog } = E;
window.EVENTS = E.events;   // foot landings and lifts while stepping (render.mjs clears it before the video and saves it for the sound)
window.stepAt = E.stepAt; window.renderAt = E.renderAt; window.frameAt = E.frame; window.PHYS = E.physics || null;   // frameAt(f, fps): frame f exactly as from frame 0 (the R3F film uses the same)
window.ENV = { THREE, world, chars, cine, doc, catalog, builder: SceneBuilder.load(catalog, doc), stats: world.stats };
window.runQC = async (o = {}) => (await import('./qc.js')).runQC({ THREE, world, chars, cine, doc, catalog, W, H, ...o });
window.runFrameQC = async (o = {}) => { const m = await import('./frameqc.js'), problems = m.runFrameQC({ THREE, world, chars, cine, W, H, ...o }); return { problems, summary: m.summarise(problems) }; };   // per-frame character checks (env/frameqc.js)   // the quality gate (env/qc.js)
window.DURATION = cine.duration(); window.READY = true;
