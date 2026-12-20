import React from 'react';
import { Composition, staticFile } from 'remotion';
import { SceneFilm, SceneProps } from './SceneFilm';

// One composition plays any sculta_env scene (props.scene: a file in templates/sculta_env/scenes); its length is the
// scene's last camera shot.
export const RemotionRoot: React.FC = () => (
  <Composition
    id="Scene"
    component={SceneFilm}
    fps={30}
    width={1920}
    height={1080}
    durationInFrames={180}
    defaultProps={{ scene: 'hybrid_test.json' } as SceneProps}
    calculateMetadata={async ({ props }) => {
      const doc = await (await fetch(staticFile('sculta_env/scenes/' + props.scene))).json();
      const end = Math.max(...doc.camera.shots.map((s: { end: number }) => s.end));
      return { durationInFrames: Math.max(1, Math.round(end * 30)) };
    }}
  />
);
