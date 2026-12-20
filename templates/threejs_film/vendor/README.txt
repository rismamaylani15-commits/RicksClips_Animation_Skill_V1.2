three.js r165 (MIT): three.module.js (minified build), GLTFExporter.js and TextureUtils.js from examples/jsm with their imports pointed at ./three.module.js
Rapier 0.21.0 (Apache-2.0, LICENSE_rapier.txt): rapier.mjs = @dimforge/rapier3d-compat dist/rapier.mjs (one ES module, the WASM inlined), used by physics.mjs
postprocessing 6.37.0 (Zlib, pmndrs): postprocessing.js = build/index.js with its "three" imports pointed at ./three.module.js; film.js runs SMAA (EffectPass + SMAAEffect) on the finished frame
