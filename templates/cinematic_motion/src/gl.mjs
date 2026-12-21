// Headless three.js renderer: WebGL from headless-gl ('gl' package) so frames render in Node with no browser.
// On Linux it needs an X display (run under xvfb-run); on Windows/macOS it runs as is (ANGLE on the GPU).
// three r162 is pinned because it is the last release that still renders on WebGL1, which headless-gl provides.
import createGL from 'gl';
import * as THREE from 'three';

export function makeRenderer(width, height, { antialias = true } = {}) {
  const gl = createGL(width, height, { preserveDrawingBuffer: true, antialias, stencil: true, alpha: true, premultipliedAlpha: true });
  if (!gl) throw new Error('headless-gl gave no WebGL context (on Linux run under xvfb-run -a)');
  const canvas = { width, height, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl };
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias, stencil: true });
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pixels = new Uint8Array(width * height * 4);
  /** Reads the frame, top row first (GL reads bottom row first). */
  renderer.readFrame = (out = new Uint8Array(width * height * 4)) => {
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const row = width * 4;
    for (let y = 0; y < height; y++) out.set(pixels.subarray((height - 1 - y) * row, (height - y) * row), y * row);
    return out;
  };
  renderer.info.glRenderer = gl.getParameter(gl.RENDERER);
  return renderer;
}
