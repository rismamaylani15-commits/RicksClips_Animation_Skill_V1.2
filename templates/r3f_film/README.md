# r3f_film: sculta_env scenes rendered with React Three Fiber (Remotion)

The same engine as `templates/sculta_env` (world, Rigby2D characters, cine camera with framing, depth occlusion, feet,
shadows, colour match, post chain), drawn inside an R3F `<ThreeCanvas>` (`@remotion/three`, `@react-three/fiber` 9,
three 0.187). R3F's `gl` is handed to `createEngine` (`../sculta_env/env/engine.js`); each Remotion frame `f` is drawn
with `engine.frame(f, fps)`, which steps the springs through every frame before it, so the frame is the same whatever
order Remotion asks for it in. `useFrame(() => {}, 1)` keeps R3F from drawing its own empty scene.

    npm install
    npx remotion studio src/index.ts                       # preview in the browser
    npx remotion render src/index.ts Scene out/x.mp4 --props='{"scene":"hybrid_test.json"}' --width=1920 --height=1080
    npx remotion still  src/index.ts Scene out/x.png --frame=120 --props='{"scene":"valley.json"}'
    npm run check -- hybrid_test.json 120                  # R3F frame == render.mjs frame (pixel check)

`public/sculta_env/{assets,scenes,characters}` are links into `../sculta_env`. `remotion.config.ts` points every
`three` import (the engine's too) at this project's three.js, uses software WebGL (`swangle`; `--gl=angle` on a GPU)
and renders frames in order. In this container pass `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`.
The quality gate, the frame QC and the foot events stay with `render.mjs`; footsteps: `python3 ../sculta_env/tools/foley.py`.
