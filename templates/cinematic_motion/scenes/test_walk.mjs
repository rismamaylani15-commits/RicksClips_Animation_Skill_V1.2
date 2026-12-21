import { Script } from '../src/motion/script.mjs';
export function build() {
  const S = new Script({ x: 0, th: 0 });
  S.walk(220, 'walk').wait(0.3).turn(90, 0.5).wait(0.3).turn(180, 0.5).walk(60, 'run');
  S.duration = S.t + 0.5;
  return S;
}
