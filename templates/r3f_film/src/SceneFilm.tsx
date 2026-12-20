import React, { useEffect, useState } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree, useFrame } from '@react-three/fiber';
import { cancelRender, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
// @ts-ignore: plain ES module from the scene kit
import { createEngine } from '../../sculta_env/env/engine.js';

export type SceneProps = { scene: string };
const abs = (p: string) => new URL(staticFile(p), window.location.href).href;

// Inside the R3F canvas: hands R3F's WebGLRenderer (gl) to the sculta_env engine, which builds the world, the Rigby2D
// characters and the camera on it, and draws each frame Remotion asks for (the world, the cards, colour match, shadows
// and the post chain, exactly as render.mjs draws them); useFrame at priority 1 keeps R3F's own render off.
const Engine: React.FC<SceneProps> = ({ scene }) => {
  const { gl } = useThree(), frame = useCurrentFrame(), { width, height, fps } = useVideoConfig();
  const [engine, setEngine] = useState<any>(null), [handle] = useState(() => delayRender('building the scene ' + scene, { timeoutInMilliseconds: 300000 }));
  useEffect(() => {
    createEngine({ renderer: gl, W: width, H: height, sceneUrl: abs('sculta_env/scenes/' + scene), assetBase: abs('sculta_env/assets/') })
      .then((e: any) => { setEngine(e); continueRender(handle); }).catch((err: Error) => cancelRender(err));
  }, []);
  // draw when the engine is ready and on every frame Remotion asks for (frame changes are what Remotion waits on)
  useEffect(() => { if (engine) engine.frame(frame, fps); }, [engine, frame]);
  useFrame(() => {}, 1);   // a priority above 0 keeps R3F from drawing its own (empty) scene over the engine's frame
  return null;
};

export const SceneFilm: React.FC<SceneProps> = ({ scene }) => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1} linear flat>
      <Engine scene={scene} />
    </ThreeCanvas>
  );
};
