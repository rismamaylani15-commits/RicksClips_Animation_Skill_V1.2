// svg_bend.mjs: bends a drawn puppet body (SVG string) through the ARAP solver, so a lean curves the spine instead of
// turning the torso as a rigid plank. The chest band (above yTop) stays where it is, the hips (below yBot) turn by `ang`
// degrees about `piv`, and the belly between them is filled by ARAP so the outline keeps its width and stays smooth.
//   bendSvg(svg, { piv: [x, y], ang, yTop, yBot, x0, x1, keep: [substrings left untouched] })
// Path points (absolute M L C Q S T Z) are moved one by one; circles, ellipses and transformed groups move rigidly with the
// point they sit on; a path with relative or arc commands moves rigidly with its first point.
import { makeArap, gridMesh, barycentricMap, applyMap } from './arap2d.mjs';

const NX = 10, NY = 8, cache = new Map();
function solverFor(w, h) {                       // one factorised solver per body size (handles = top and bottom rows)
  const k = `${Math.round(w)}x${Math.round(h)}`;
  if (!cache.has(k)) {
    const mesh = gridMesh(w, h, NX, NY), top = [], bot = [];
    mesh.verts.forEach(([, y], i) => { if (y < 1e-6) top.push(i); else if (y > h - 1e-6) bot.push(i); });
    cache.set(k, { mesh, top, bot, arap: makeArap(mesh, [...top, ...bot]) });
  }
  return cache.get(k);
}

export function makeBend({ piv, ang, yTop, yBot, x0, x1 }) {
  const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);   // same sign as SVG rotate(deg): clockwise on screen (y down)
  const rot = ([x, y]) => [piv[0] + c * (x - piv[0]) - s * (y - piv[1]), piv[1] + s * (x - piv[0]) + c * (y - piv[1])];
  if (!ang || yBot - yTop < 10) return { pt: p => p, rot };
  const w = x1 - x0, h = yBot - yTop, S = solverFor(w, h), V = S.mesh.verts;
  const hpos = [...S.top.map(i => [V[i][0] + x0, V[i][1] + yTop]), ...S.bot.map(i => rot([V[i][0] + x0, V[i][1] + yTop]))];
  const out = S.arap.solve(hpos, { iters: 6 });
  const pt = p => {
    if (p[1] <= yTop) return p;
    if (p[1] >= yBot) return rot(p);
    const [m] = barycentricMap(S.mesh, [[p[0] - x0, p[1] - yTop]]);
    return applyMap(S.mesh, [m], out)[0];
  };
  return { pt, rot };
}

const num = v => +(+v).toFixed(1);
// a rigid matrix that carries the drawing near point p the way the bend carries p
function rigidAt(B, p) {
  const q = B.pt(p), q2 = B.pt([p[0] + 4, p[1]]), an = Math.atan2(q2[1] - q[1], q2[0] - q[0]), c = Math.cos(an), s = Math.sin(an);
  return `matrix(${c.toFixed(4)},${s.toFixed(4)},${(-s).toFixed(4)},${c.toFixed(4)},${num(q[0] - (c * p[0] - s * p[1]))},${num(q[1] - (s * p[0] + c * p[1]))})`;
}
function bendPath(B, d) {
  if (/[a-z]|A/.test(d.replace(/[eE][-+]?\d/g, '').replace(/[Zz]/g, ''))) return null;   // relative or arc: caller moves it rigidly
  return d.replace(/(-?\d*\.?\d+(?:e[-+]?\d+)?)[ ,]+(-?\d*\.?\d+(?:e[-+]?\d+)?)/gi, (_, x, y) => { const q = B.pt([+x, +y]); return `${num(q[0])},${num(q[1])}`; });
}
const firstPt = d => { const m = /(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/.exec(d); return m ? [+m[1], +m[2]] : [0, 0]; };

export function bendSvg(svg, opt) {
  const B = makeBend(opt); if (!opt.ang) return svg;
  const kept = []; let src = svg;
  for (const k of opt.keep || []) if (k && src.includes(k)) src = src.split(k).join(`\u0000${kept.push(k) - 1}\u0000`);
  // groups with a transform: wrap them rigidly (their insides use their own frame); everything else point by point
  let out = '', depth = 0; const re = /<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g; let last = 0, m;
  while ((m = re.exec(src))) {
    let txt = src.slice(last, m.index); out += txt; last = re.lastIndex;
    const [all, close, tag, attrs, self] = m;
    if (depth > 0) { if (tag === 'g') depth += close ? -1 : self ? 0 : 1; out += all; if (depth === 0) out += '</g>'; continue; }
    if (tag === 'g' && !close && /transform="/.test(attrs) && !self) {
      const t = /translate\(\s*(-?[\d.]+)[ ,]+(-?[\d.]+)/.exec(attrs), p = t ? [+t[1], +t[2]] : [0, 0];
      out += `<g transform="${rigidAt(B, p)}">` + all; depth = 1; continue;
    }
    if (close || tag === 'defs' || tag === 'clipPath' || tag === 'linearGradient' || tag === 'radialGradient' || tag === 'stop' || tag === 'g') { out += all; continue; }
    if (tag === 'path') {
      const dm = /\sd="([^"]*)"/.exec(attrs), nd = dm && bendPath(B, dm[1]);
      if (nd != null) out += all.replace(dm[0], ` d="${nd}"`);
      else out += `<g transform="${rigidAt(B, dm ? firstPt(dm[1]) : [0, 0])}">${all}</g>`;
      continue;
    }
    if (tag === 'circle' || tag === 'ellipse') {
      const cx = /\scx="([^"]*)"/.exec(attrs), cy = /\scy="([^"]*)"/.exec(attrs);
      out += cx && cy ? `<g transform="${rigidAt(B, [+cx[1], +cy[1]])}">${all}</g>` : all; continue;
    }
    out += all;
  }
  out += src.slice(last);
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => kept[+i]);
}
