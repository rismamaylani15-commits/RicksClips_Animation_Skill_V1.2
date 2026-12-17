// KIT FACES ONLY (2026-12-15): meme faces are removed from the skill. Every face on screen is a kit face (char2d FACES:
// eyes + brows + mouth in the locked ink style), chosen per frame by the character's Rigby2D rig (templates/rigby_rig).
// This file adds what the meme sets used to carry and the kit lacked:
//   - lip-sync mouths in the kit style (EXT.mouth v_rest, v_MBP, ... ; the same ten shapes the films already name),
//   - a half-closed lid for blinks (EXT.eye half),
//   - LEGACY: every old meme face name -> the nearest kit face, so older film.json files and cast sheets still draw.
import { INK, brush, EXT, FACES } from './char2d.mjs';
import { PINK, ell, P, L } from './memes.mjs';

const darkMouth = (mx, my, w, top, bot, extra = '') => P(`M${mx - w},${my} Q${mx},${my - top} ${mx + w},${my} Q${mx},${my + bot} ${mx - w},${my} Z`, INK, INK, 2.5) + extra;
// the shapes were drawn at 1.6x around the mouth centre on a face scaled 1; faceKit already scales the face 1.3x
const big = (mx, my, parts) => `<g transform="translate(${mx} ${my}) scale(1.23) translate(${-mx} ${-my})">${parts.join('')}</g>`;
// lip-sync mouths: (mx, my) = the kit mouth centre. Same geometry as the old talk set, moved onto the kit face.
const V = {
  rest: (x, y) => [darkMouth(x, y, 8, 5, 5)],
  MBP: (x, y) => [brush(x - 16, y, x, y - 3, x + 16, y, 6.5, { tip: .5 }), L(`M${x - 18},${y - 5} q-3,5 0,10 M${x + 18},${y - 5} q3,5 0,10`, 2.4), L(`M${x - 8},${y + 8} q8,3 16,0`, 2.4)],
  AI: (x, y) => [darkMouth(x, y - 4, 19, 4, 40, P(`M${x - 15},${y - 5} Q${x},${y - 8} ${x + 15},${y - 5} L${x + 13},${y} Q${x},${y - 2} ${x - 13},${y} Z`, '#fff', 'none', 0) + ell(x + 2, y + 8, 10, 5, PINK))],
  E: (x, y) => [darkMouth(x, y - 2, 22, 6, 22, P(`M${x - 18},${y - 4} Q${x},${y - 9} ${x + 18},${y - 4} L${x + 17},${y} Q${x},${y - 4} ${x - 17},${y} Z`, '#fff', 'none', 0) + P(`M${x - 15},${y + 5} Q${x},${y + 9} ${x + 15},${y + 5} L${x + 12},${y + 2} Q${x},${y + 5} ${x - 12},${y + 2} Z`, '#fff', 'none', 0))],
  O: (x, y) => [`<ellipse cx="${x}" cy="${y + 4}" rx="11" ry="14" fill="${INK}"/>`, ell(x + 1, y + 11, 6, 3.5, PINK)],
  U: (x, y) => [ell(x, y + 2, 6, 6.5, INK), ...[-1, 1].map(s => L(`M${x + s * 10},${y - 4} q${s * 4},6 0,12`, 2.4))],
  FV: (x, y) => [darkMouth(x, y - 1, 15, 6, 10, P(`M${x - 12},${y - 3} L${x + 12},${y - 3} L${x + 11},${y + 3} L${x - 11},${y + 3} Z`, '#fff', INK, 1.6) + L(`M${x},${y - 3} l0,6`, 1.6)), brush(x - 14, y + 6, x, y + 9, x + 14, y + 6, 4, { tip: .4 })],
  L: (x, y) => [darkMouth(x, y - 4, 16, 4, 32, P(`M${x - 8},${y + 8} Q${x - 6},${y - 4} ${x + 1},${y - 4} Q${x + 8},${y - 4} ${x + 9},${y + 8} Z`, PINK, 'none', 0))],
  WQ: (x, y) => [`<ellipse cx="${x + 2}" cy="${y + 2}" rx="8" ry="10" fill="${INK}" stroke="${INK}" stroke-width="5"/>`, ...[-1, 1].map(s => L(`M${x + s * 15},${y - 6} q${s * 5},8 0,16`, 2.4)), L(`M${x - 4},${y + 16} q6,2 12,0`, 2.4)],
  CDGK: (x, y) => [darkMouth(x, y, 18, 5, 12, P(`M${x - 15},${y - 2} Q${x},${y - 6} ${x + 15},${y - 2} L${x + 14},${y + 3} Q${x},${y + 6} ${x - 14},${y + 3} Z`, '#fff', 'none', 0) + L(`M${x - 14},${y + .5} Q${x},${y} ${x + 14},${y + .5}`, 1.6))],
};
export const VISEME_NAMES = Object.keys(V);
for (const [k, fn] of Object.entries(V)) EXT.mouth['v_' + k] = ({ mx, my }) => [big(mx, my, fn(mx, my))];
// half-closed lid (blink in-between): the kit lid eye with the pupil cut to half its height
EXT.eye.half = ({ ex, ey, s, k, look }) => { const ly = ey + 2, pr = 7.6 * k;
  return [`<path d="M${ex + look - pr},${ly} A${pr},5.5 0 0,0 ${ex + look + pr},${ly} Z" fill="${INK}"/>`, brush(ex - s * 14 * k, ly, ex, ly - 1.2, ex + s * 14 * k, ly + .5, 4.6, { tip: .45 })]; };

// one more kit face, from kit parts only: a calm tired look with no effect (the default of the tired / dead-inside body forms)
FACES.tired = { eyes: 'lidHalf', brows: [[-3, -2, 1], [-3, -2, 1]], mouth: 'flat' };

// REFERENCE FACES (CB 2026-12-15, "pergantian ekspresi masih seperti meme"): the studied reference acts with SMALL faces. Small eyes
// (lid, half lid, dot, round), thin brows that carry most of the change, small mouths, and no stickers round the head (no vein, red
// marks, steam, sweat drops, sparkles, shock lines). Every kit face name is kept; only its parts are calmed. Tears and blush stay.
// FURIOUS ONLY (CB 2026-12-17): 'furious' is the one face with a red face (redFace) and steam from the ears (earSteam); 'angry' stays a plain glare.
Object.assign(FACES, {
  standard: { eyes: 'lid', brows: [[0, 1, 1], [3, -1, 4]], mouth: 'lens' },
  open: { eyes: 'oval', brows: [[3, 0, 3], [4, -1, 4]], mouth: 'lens' },
  smirk: { eyes: 'lid', brows: [[-1, 2, 1], [6, -2, 5]], mouth: 'smirk' },
  happy: { eyes: 'happy', brows: [[6, -2, 5], [7, -2, 5]], mouth: 'smile' },
  angry: { eyes: 'angry', brows: [[-5, 11, -1, 1.1], [-5, 11, -1, 1.1]], mouth: 'frown' },   // open eyes under a lid slanting to the nose: a glare, not a sleepy look
  sad: { eyes: 'oval', brows: [[5, -8, 2], [5, -8, 2]], mouth: 'frown' },
  surprised: { eyes: 'wide', brows: [[12, -1, 6], [12, -1, 6]], mouth: 'o' },
  smug: { eyes: 'lidHalf', brows: [[-2, 2, 1], [9, -3, 6]], mouth: 'smirk' },
  laugh: { eyes: 'happy', brows: [[7, -2, 5], [7, -2, 5]], mouth: 'grin' },
  cheer: { eyes: 'happy', brows: [[8, -2, 5], [8, -2, 5]], mouth: 'grin' },
  excited: { eyes: 'wide', brows: [[10, -2, 6], [10, -2, 6]], mouth: 'smile' },
  shy: { eyes: 'happy', brows: [[3, -4, 3], [3, -4, 3]], mouth: 'smileSmall', fx: ['blush'] },
  love: { eyes: 'closed', brows: [[4, -3, 4], [4, -3, 4]], mouth: 'smileSmall', fx: ['blush'] },
  shocked: { eyes: 'wide', brows: [[14, -2, 7], [14, -2, 7]], mouth: 'o' },
  scared: { eyes: 'wide', brows: [[9, -7, 3], [9, -7, 3]], mouth: 'wavy', wavyW: 14 },
  worried: { eyes: 'oval', brows: [[7, -8, 2], [7, -8, 2]], mouth: 'wavy', wavyW: 14 },
  nervous: { eyes: 'dot', brows: [[5, -6, 2], [5, -6, 2]], mouth: 'flat' },
  crying: { eyes: 'closed', brows: [[5, -9, 2], [5, -9, 2]], mouth: 'frown', fx: ['tears'] },
  teary: { eyes: 'tearful', brows: [[6, -8, 2], [6, -8, 2]], mouth: 'frown' },
  furious: { eyes: 'angry', brows: [[-7, 14, -2, 1.2], [-7, 14, -2, 1.2]], mouth: 'teeth', teethW: 18, teethH: 7, fx: ['redFace', 'earSteam'] },   // clenched teeth; CB 2026-12-17: only the truly furious face goes red with steam from the ears
  annoyed: { eyes: 'lidHalf', brows: [[-4, 5, 0], [-3, 5, 0]], mouth: 'flat' },
  frustrated: { eyes: 'lidHalf', brows: [[0, 7, 0], [0, 7, 0]], mouth: 'wavy', wavyW: 14 },
  skeptical: { eyes: ['lidHalf', 'lid'], brows: [[-4, 4, 0], [10, -3, 6]], mouth: 'smirk' },
  confused: { eyes: ['lid', 'oval'], brows: [[8, -4, 5], [-2, 5, 0]], mouth: 'flat' },
  evil: { eyes: 'angry', brows: [[-4, 9, -2], [-4, 9, -2]], mouth: 'smirk' },
  dizzy: { eyes: 'closed', brows: [[2, -3, 2], [2, -3, 2]], mouth: 'flat' },
  sleepy: { eyes: 'closed', brows: [[-2, 0, 1], [-2, 0, 1]], mouth: 'flat' },
  wink: { eyes: ['happy', 'lid'], brows: [[4, -2, 4], [8, -2, 5]], mouth: 'smirk' },
  think: { eyes: 'lookSide', brows: [[-2, 3, 1], [8, -3, 6]], mouth: 'flat' },
  concentrate: { eyes: ['squint', 'lid'], brows: [[-4, 6, 0], [-1, 5, 1]], mouth: 'pressed' },
  aim: { eyes: ['shut', 'lid'], brows: [[-5, 5, -1], [2, 3, 2]], mouth: 'pressed' },
  holdBreath: { eyes: 'oval', brows: [[5, -3, 4], [6, -3, 4]], mouth: 'pressed' },
  browUp: { eyes: ['lidHalf', 'lid'], brows: [[-4, 4, 0], [12, -3, 7]], mouth: 'flat' },
  frozenTongue: { eyes: 'wide', brows: [[10, -2, 6], [11, -2, 6]], mouth: 'o' },
  glanceCam: { eyes: 'lookSide', brows: [[4, -4, 2], [5, -4, 2]], mouth: 'flat' },
  nervousSmile: { eyes: 'dot', brows: [[6, -7, 2], [6, -7, 2]], mouth: 'smileSmall' },
  proud: { eyes: 'happy', brows: [[6, -2, 5], [8, -2, 6]], mouth: 'smile' },
  slyWink: { eyes: ['happy', 'lidHalf'], brows: [[-2, 3, 1], [10, -3, 6]], mouth: 'smirk' },
  tired: { eyes: 'lidHalf', brows: [[-3, -2, 1], [-3, -2, 1]], mouth: 'flat' },
});

// old meme face name -> kit face (sets: MEMES, female, baby, elder, teen, villain, monster). A name that is already a kit face stays.
export const LEGACY = {
  troll: 'smug', bruh: 'annoyed', jawdrop: 'shocked', wail: 'crying', hysterical: 'laugh', rage: 'furious', disgust: 'skeptical', terrified: 'scared',
  heartEyes: 'love', money: 'excited', tired: 'tired', sus: 'skeptical', starstruck: 'excited', awkward: 'nervousSmile', ko: 'dizzy', puppy: 'teary',
  scream: 'shocked', deadInside: 'tired', flirty: 'wink', sick: 'worried', cool: 'smug', strain: 'concentrate', delight: 'happy', sideeye: 'skeptical', soul: 'shocked',
  sassy: 'smug', eyeRoll: 'annoyed', judging: 'skeptical', blowKiss: 'love', omg: 'surprised', giggle: 'laugh', mascaraCry: 'crying', deathGlare: 'angry',
  swoon: 'love', mamaRage: 'furious', duckFace: 'smug', offended: 'annoyed', fangirl: 'excited', eek: 'scared', happyCry: 'teary',
  tantrum: 'furious', curious: 'think', poop: 'concentrate', amazed: 'surprised', drool: 'happy', pout: 'sad', raspberry: 'wink', yawn: 'sleepy',
  sneaky: 'slyWink', hiccup: 'surprised', foodMess: 'happy', burp: 'surprised',
  grumpy: 'annoyed', gumLaugh: 'laugh', eh: 'confused', nodOff: 'sleepy', proudTears: 'teary', dentures: 'nervousSmile', suspicious: 'skeptical',
  sweetSmile: 'happy', angryFist: 'angry', nostalgic: 'teary', cackle: 'evil',
  cringe: 'nervousSmile', whatever: 'annoyed', phoneZombie: 'annoyed', bracesGrin: 'cheer', sulk: 'sad', mortified: 'shocked', smugOk: 'smug', hype: 'excited',
  crush: 'shy', deadpan: 'browUp', ugh: 'frustrated', selfie: 'wink',
  scheme: 'evil', sneer: 'skeptical', maniac: 'evil', coldStare: 'angry', fury: 'furious', gloat: 'smug', whisper: 'think', twitch: 'annoyed',
  curses: 'furious', greedy: 'excited', fakeAngel: 'slyWink',
  roar: 'furious', cyclops: 'standard', patchwork: 'standard', booo: 'surprised', goblin: 'evil', blob: 'standard', skull: 'standard', swamp: 'standard',
  werewolf: 'angry', demon: 'evil',
};
// any face name a film or a sheet may give ('k:happy', 'happy', 'troll', ['female', 'sassy'], { expr }) -> a kit face name
export function kitName(face) {
  if (face == null || face === '' || face === 'own') return 'standard';
  if (Array.isArray(face)) face = face[1];
  if (typeof face === 'object') face = face.expr || 'standard';
  const n = String(face).replace(/^k:/, '');
  if (FACES[n]) return n;
  if (LEGACY[n]) return LEGACY[n];
  return 'standard';
}
export const isKnownFace = face => { const n = String(Array.isArray(face) ? face[1] : face || '').replace(/^k:/, ''); return !n || n === 'own' || !!FACES[n] || !!LEGACY[n]; };
