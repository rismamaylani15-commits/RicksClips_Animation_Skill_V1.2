// CAST for "Pala" (Run for Manhattan): the Dutch VOC merchant who keeps the nutmeg, the English envoy who keeps Manhattan,
// Captain Nathaniel Courthope who holds Run, and a Run islander. Locked kit only (outfits, hair, hats, facial hair).
import { withHair } from '../hair_lib.mjs';
import { withFace } from '../face_gear.mjs';
import { wear } from '../head_wear.mjs';
export const TITLE = 'Pala';
export const CAST = [
  withFace(withHair(wear({ name: 'belanda', label: 'Dutch VOC merchant', form: 'standard', size: 'fat', coat: '#1d1d24', outfit: 'pilgrim', outfitPal: { a: '#1d1d24', b: '#f6f2e8', c: '#e07a2a' }, face: 'standard', hairCol: '#d8b86a' },
    'longStraight', { hat: 'stovepipe', hatCol: '#1d1d24', bandCol: '#e07a2a' }), 'longStraight', { col: '#d8b86a' }), { stache: 'imperial', beard: 'goatee', col: '#c8a45a' }),
  withFace(withHair(wear({ name: 'inggris', label: 'English envoy', form: 'standard', size: 'thin', coat: '#a8242e', outfit: 'doublet', outfitPal: { a: '#a8242e', b: '#f2e6c8', c: '#e0b43a' }, face: 'standard', hairCol: '#5a3a24' },
    'ringlets', { hat: 'beret', hatCol: '#1d1a20' }), 'ringlets', { col: '#5a3a24' }), { stache: 'pencil', col: '#4a2e1c' }),
  withFace(withHair(wear({ name: 'courthope', label: 'Captain Nathaniel Courthope', form: 'standard', size: 'standard', coat: '#8a2230', outfit: 'musketeer', outfitPal: { a: '#8a2230', b: '#e6dcc0', c: '#3a2a20' }, face: 'standard', hairCol: '#2a1e18' },
    'longWild', { hat: 'slouch', hatCol: '#3a2a20' }), 'longWild', { col: '#2a1e18' }), { stache: 'handlebar', beard: 'short', col: '#2a1e18' }),
  withHair(wear({ name: 'warga', label: 'Run islander', form: 'standard', size: 'thin', coat: '#c8762a', outfit: 'batik', outfitPal: { a: '#c8762a', b: '#5a2a1a', c: '#f2d48a' }, face: 'standard', hairCol: '#1a1410' },
    'buzz', { hat: 'conical', hatCol: '#d8b46a' }), 'buzz', { col: '#1a1410' }),
];
