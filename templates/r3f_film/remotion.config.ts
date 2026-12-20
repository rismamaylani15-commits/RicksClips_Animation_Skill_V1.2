// Remotion settings for the R3F film. The engine's modules live in ../sculta_env and import 'three', 'three/addons/...'
// and 'fastnoise-lite': every import is pointed at this project's node_modules, so R3F and the engine share ONE three.js
// (two copies would make R3F's renderer and the engine's objects foreign to each other).
import path from 'path';
import { Config } from '@remotion/cli/config';

const nm = (p: string) => path.join(process.cwd(), 'node_modules', p);
Config.overrideWebpackConfig((c) => ({
  ...c,
  resolve: { ...c.resolve, alias: { ...(c.resolve?.alias || {}), 'three/addons': nm('three/examples/jsm'), three$: nm('three/build/three.module.js'), 'fastnoise-lite': nm('fastnoise-lite') } },
}));
Config.setChromiumOpenGlRenderer('swangle');   // software WebGL that runs anywhere; on a PC with a GPU: --gl=angle
Config.setConcurrency(1);                      // frames in order: the follow camera and framing springs step frame by frame
Config.setVideoImageFormat('png');
