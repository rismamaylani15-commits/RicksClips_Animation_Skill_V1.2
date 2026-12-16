// CAST for "Satu Orang, Dua Medali" (Juan Pujol García, codename Garbo). Locked kit only: forms, outfit library, hair, face gear, hats.
// No party or state insignia anywhere (no swastika, no eagle): uniforms are plain field grey, the Iron Cross is drawn without its centre emblem.
import { INK, P, L, ell, rect, circ, poly, GOLD, SILVER } from '../castkit.mjs';
import { withHair } from '../hair_lib.mjs';
import { withFace } from '../face_gear.mjs';
import { wear } from '../head_wear.mjs';
export const TITLE = 'Garbo: two medals';

// toothbrush moustache (head space: centre cx,hy, radius 100, mouth at hy+34)
const toothbrush = ({ cx, hy }) => [rect(cx - 15, hy + 14, 30, 15, '#1d1a20', 2.5, 3)];
// the two medals worn on the chest (body space) for the last line
const ironCross = (x, y, s = 1) => { const a = 30 * s, b = 11 * s, pts = [[-b, -a], [b, -a], [b * .55, -b], [a, -b], [a, b], [b * .55, b], [b, a], [-b, a], [-b * .55, b], [-a, b], [-a, -b], [-b * .55, -b]];
  return [rect(x - 9 * s, y - a - 26 * s, 18 * s, 26 * s, '#1d1a20', 2, 2), rect(x - 3 * s, y - a - 26 * s, 6 * s, 26 * s, '#f4f0e6', 0, 0), L(`M${x - 6 * s},${y - a - 26 * s} l0,${26 * s}`, 2.5 * s, '#c0392b'),
    poly(pts.map(([u, v]) => [x + u * 1.18, y + v * 1.18]), SILVER, 3), poly(pts.map(([u, v]) => [x + u, y + v]), '#1d1a20', 2)]; };
const mbe = (x, y, s = 1) => [rect(x - 11 * s, y - 52 * s, 22 * s, 26 * s, '#d98aa0', 2, 2), L(`M${x},${y - 52 * s} l0,${26 * s}`, 4 * s, '#8a8a96'), circ(x, y, 22 * s, SILVER, 3), circ(x, y, 13 * s, '#e9e5da', 2)];

const garboBase = withFace(withHair(wear({ name: 'garbo', label: 'Juan Pujol García (Garbo)', form: 'standard', size: 'standard', coat: '#7a5a3e', outfit: 'trench', face: 'smug', hairCol: '#3a2a20' },
  'sidePart', { hat: 'fedora', hatCol: '#5a4434' }), 'sidePart', { col: '#3a2a20' }), { stache: 'pencil', col: '#2a1e18' });

export const CAST = [
  garboBase,
  { ...garboBase, name: 'garbo_medals', label: 'Garbo with both medals',   // the outfit owns details: the medals go on top of it, front and 3/4 only
    dress: S => { const d = S.details; S.details = c => [...d(c), ...(c.view === 'side' || c.view === 'back' ? [] : [...ironCross(c.cx - 50, c.bodyTop + 110), ...mbe(c.cx + 50, c.bodyTop + 118)])]; } },
  withHair({ name: 'hitler', label: 'Hitler (caricature, no insignia)', form: 'standard', size: 'thin', coat: '#6f735e', outfit: 'armyOfficer', outfitPal: { a: '#6f735e', b: '#4e5244', c: '#2a2a2e' }, face: 'angry', faceTop: toothbrush }, 'sidePart', { col: '#1d1a20' }),
  withFace(withHair(wear({ name: 'brit', label: 'British intelligence officer', form: 'standard', size: 'fat', coat: '#3a3f52', outfit: 'pinstripe', face: 'skeptical' }, 'baldTufts', { hat: 'bowler', hatCol: '#1d1a20' }), 'baldTufts', { col: '#8a7a6a' }), { stache: 'walrus', col: '#8a7a6a', acc: ['monocle'] }),
  { name: 'soldier', label: 'German soldier (field grey, no insignia)', form: 'standard', size: 'standard', coat: '#6a6e62', outfit: 'ww2Soldier', outfitPal: { a: '#6a6e62', b: '#4a4e44', c: '#2a2a2e' }, face: 'tired',
    hat: ({ cx, hy }) => [P(`M${cx - 112},${hy - 20} Q${cx - 104},${hy - 128} ${cx},${hy - 134} Q${cx + 104},${hy - 128} ${cx + 112},${hy - 20} L${cx + 132},${hy + 6} L${cx - 132},${hy + 6} Z`, '#5a5e54', INK, 7), L(`M${cx - 90},${hy - 70} Q${cx},${hy - 112} ${cx + 70},${hy - 84}`, 6, '#7a7e72')] },
];
