// ARAP 2D: as-rigid-as-possible deformation of a flat triangle mesh, written from the papers (no code copied):
//   Sorkine & Alexa 2007, "As-Rigid-As-Possible Surface Modeling" (the local/global solve used here), and
//   Igarashi, Moscovich & Hughes 2005, "As-Rigid-As-Possible Shape Manipulation" (the same goal for 2D shapes).
// A drawing bends as one piece around its handles (pinned points) instead of turning in rigid pieces: every triangle fan
// keeps its shape as well as it can, so a bent arm or a squashed belly keeps its width and its outline stays smooth.
// Pure JS, no dependencies, CPU only. Coordinates are any 2D units (card px or metres).
//
//   const mesh = gridMesh(w, h, nx, ny, inside?)       // or your own { verts: [[x,y]...], tris: [[a,b,c]...] }
//   const solver = makeArap(mesh, handleIndices)        // factorises once for this set of handles
//   const out = solver.solve(handlePositions, { iters: 8, init })   // -> [[x,y]...], deformed vertices
//   barycentricMap(mesh, points) / applyMap(map, verts) // carry drawing points (an SVG path) along with the mesh

// cotangent weights of every edge, clamped so obtuse triangles never give a negative (unstable) weight
function cotWeights(V, T) {
  const W = new Map(), key = (i, j) => (i < j ? i * 1e6 + j : j * 1e6 + i);
  const cot = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - a[0], vy = c[1] - a[1]; return (ux * vx + uy * vy) / Math.max(1e-12, Math.abs(ux * vy - uy * vx)); };
  for (const [a, b, c] of T) for (const [i, j, k] of [[a, b, c], [b, c, a], [c, a, b]]) { const w = cot(V[k], V[i], V[j]) / 2; W.set(key(i, j), (W.get(key(i, j)) || 0) + w); }
  const nb = V.map(() => []);
  for (const [k, w] of W) { const i = Math.floor(k / 1e6), j = k % 1e6, ww = Math.max(1e-3, w); nb[i].push([j, ww]); nb[j].push([i, ww]); }
  return nb;
}

// dense Cholesky of an SPD matrix (row arrays). shortcut: dense, fine up to about 1500 free vertices (a puppet part is 100-600); a banded or sparse factor if a mesh ever grows past that.
function cholesky(A) {
  const n = A.length, L = A.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (s <= 0) throw new Error('arap2d: matrix not positive definite (a vertex with no handle path?)'); L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return b => { const y = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= L[i][k] * y[k]; y[i] = s / L[i][i]; }
    const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= L[k][i] * x[k]; x[i] = s / L[i][i]; } return x; };
}

export function makeArap(mesh, handles) {
  const V = mesh.verts, T = mesh.tris, n = V.length, nb = cotWeights(V, T), H = new Set(handles);
  if (!handles.length) throw new Error('arap2d: needs at least one handle');
  const free = [], col = new Int32Array(n).fill(-1); for (let i = 0; i < n; i++) if (!H.has(i)) { col[i] = free.length; free.push(i); }
  const A = free.map(() => new Float64Array(free.length));
  free.forEach((i, r) => { for (const [j, w] of nb[i]) { A[r][r] += w; if (col[j] >= 0) A[r][col[j]] -= w; } });
  const solveL = free.length ? cholesky(A) : () => new Float64Array(0);
  const rotations = P => V.map((p, i) => {                                    // local step: the best rotation per vertex fan
    let a = 0, b = 0;                                                          // tr(R S) with S = sum w e e'^T is largest at atan2(S01 - S10, S00 + S11)
    for (const [j, w] of nb[i]) { const ex = p[0] - V[j][0], ey = p[1] - V[j][1], fx = P[i][0] - P[j][0], fy = P[i][1] - P[j][1]; a += w * (ex * fx + ey * fy); b += w * (ex * fy - ey * fx); }
    const t = Math.atan2(b, a); return [Math.cos(t), Math.sin(t)];
  });
  return {
    handles: [...handles],
    solve(hpos, { iters = 8, init = null } = {}) {
      if (hpos.length !== handles.length) throw new Error('arap2d: one position per handle');
      let P = (init || rigidFit(handles.map(h => V[h]), hpos, V)).map(p => [p[0], p[1]]); handles.forEach((h, k) => { P[h] = [hpos[k][0], hpos[k][1]]; });   // cold start: the whole mesh moved by the best rigid fit of its handles (local/global creeps for 100+ iterations from rest); in a film pass the last frame as init
      for (let it = 0; it < iters; it++) {
        const R = rotations(P), bx = new Float64Array(free.length), by = new Float64Array(free.length);
        free.forEach((i, r) => { for (const [j, w] of nb[i]) {                // global step: L p' = sum w/2 (Ri + Rj)(pi - pj), handles moved to the right side
          const c = (R[i][0] + R[j][0]) / 2, s = (R[i][1] + R[j][1]) / 2, ex = V[i][0] - V[j][0], ey = V[i][1] - V[j][1];
          bx[r] += w * (c * ex - s * ey); by[r] += w * (s * ex + c * ey); if (col[j] < 0) { bx[r] += w * P[j][0]; by[r] += w * P[j][1]; } } });
        const x = solveL(bx), y = solveL(by); free.forEach((i, r) => { P[i] = [x[r], y[r]]; });
      }
      return P;
    },
  };
}

// the rotation + shift that best carries points A onto B (2D Procrustes), applied to all of V
function rigidFit(A, B, V) {
  const n = A.length, ca = [0, 0], cb = [0, 0]; for (let k = 0; k < n; k++) { ca[0] += A[k][0] / n; ca[1] += A[k][1] / n; cb[0] += B[k][0] / n; cb[1] += B[k][1] / n; }
  let a = 0, b = 0; for (let k = 0; k < n; k++) { const ex = A[k][0] - ca[0], ey = A[k][1] - ca[1], fx = B[k][0] - cb[0], fy = B[k][1] - cb[1]; a += ex * fx + ey * fy; b += ex * fy - ey * fx; }
  const t = n > 1 ? Math.atan2(b, a) : 0, c = Math.cos(t), s = Math.sin(t);
  return V.map(p => { const x = p[0] - ca[0], y = p[1] - ca[1]; return [c * x - s * y + cb[0], s * x + c * y + cb[1]]; });
}

// a regular triangle grid over [0,w] x [0,h]; inside(x, y) keeps only the triangles whose centre is in the shape (a silhouette)
export function gridMesh(w, h, nx, ny, inside = null) {
  const verts = [], id = (i, j) => j * (nx + 1) + i, tris = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) verts.push([w * i / nx, h * j / ny]);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) for (const t of [[id(i, j), id(i + 1, j), id(i + 1, j + 1)], [id(i, j), id(i + 1, j + 1), id(i, j + 1)]]) {
    const cx = (verts[t[0]][0] + verts[t[1]][0] + verts[t[2]][0]) / 3, cy = (verts[t[0]][1] + verts[t[1]][1] + verts[t[2]][1]) / 3;
    if (!inside || inside(cx, cy)) tris.push(t); }
  const used = new Int32Array(verts.length).fill(-1), out = []; for (const t of tris) for (const v of t) if (used[v] < 0) { used[v] = out.length; out.push(verts[v]); }
  return { verts: out, tris: tris.map(t => t.map(v => used[v])) };
}

// where each drawing point sits in the rest mesh (triangle + barycentric weights); points outside every triangle use the nearest one
export function barycentricMap(mesh, points) {
  const { verts: V, tris: T } = mesh;
  return points.map(p => { let best = null, bd = Infinity;
    for (let t = 0; t < T.length; t++) { const [a, b, c] = T[t].map(i => V[i]); const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
      const u = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d, v = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d, w = 1 - u - v;
      const out = Math.max(0, -u) + Math.max(0, -v) + Math.max(0, -w); if (out < bd) { bd = out; best = [t, u, v, w]; if (out === 0) break; } }
    return best; });
}
export const applyMap = (mesh, map, P) => map.map(([t, u, v, w]) => { const [a, b, c] = mesh.tris[t]; return [u * P[a][0] + v * P[b][0] + w * P[c][0], u * P[a][1] + v * P[b][1] + w * P[c][1]]; });
