// Card drawings for the node test render: the SAME puppets.mjs svgFor the film uses, with the puppet package and motion library loaded from the skill folder.
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../templates'), U = p => pathToFileURL(path.join(ROOT, p)).href;
const P = await import(U('threejs_film/puppets.mjs'));
export const { svgFor, metrics, moveHands, CARD } = P;
export async function initCards({ moves = [], sheets = [], held3d = [] } = {}) {
  const imp = n => import(U('vector2d_characters/code/' + n + '.mjs'));
  const [char2d, memes, memes2, bodies, cast, castkit, memes3, grips] = await Promise.all(['char2d', 'memes', 'memes2', 'bodies', 'cast', 'castkit', 'memes3', 'grips'].map(n => imp(n).catch(() => null)));
  const castIndex = {}; for (const sh of sheets) { const m = await import(U('vector2d_characters/code/sheets/' + sh)); for (const s of m.CAST) castIndex[s.name] ??= s; }
  const lib = await import(U('motion_styles/library.mjs')), mods = {};
  for (const id of moves) { const e = lib.LIB.find(x => x.id === id), mn = (e ? e.module : id.slice(0, id.lastIndexOf('/'))).split('#')[0]; for (const n of [mn, mn + '_front']) mods[n] ??= await import(U('motion_styles/moves/' + n + '.mjs')).catch(() => undefined); }
  for (const k of Object.keys(mods)) if (!mods[k]) delete mods[k];
  P.initPuppets({ char2d, memes, memes2, memes3, bodies, cast, castkit, castIndex, motion: { LIB: lib.LIB, mods, cloth: await import(U('motion_styles/cloth_live.mjs')).catch(() => null) }, grips, held3d });
}
