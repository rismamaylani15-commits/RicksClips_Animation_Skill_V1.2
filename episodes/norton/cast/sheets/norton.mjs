// CAST for "Norton" (San Francisco, 1850s-1880): Joshua Norton as a rich rice merchant (grey frock coat, top hat) and as the self-made Emperor
// (blue officer's coat with gold epaulettes, top hat with a feather), the newspaper editor, townspeople who laugh and later get angry,
// a policeman, the police chief and a shopkeeper. Locked kit only.
import { withHair } from '../hair_lib.mjs';
import { withFace } from '../face_gear.mjs';
import { wear } from '../head_wear.mjs';
export const TITLE = 'Norton';
const NB = { beard: 'full', stache: 'walrus', col: '#6a5040' };
export const CAST = [
  withFace(withHair(wear({ name: 'norton_dagang', label: 'Joshua Norton, rice merchant', form: 'standard', size: 'standard', coat: '#4a4a52', outfit: 'victorianGent', outfitPal: { a: '#4a4a52', b: '#f2ede2', c: '#c8a040' }, face: 'standard', hairCol: '#6a5040' },
    'sidePart', { hat: 'stovepipe', hatCol: '#1d1d24' }), 'sidePart', { col: '#6a5040' }), NB),
  withFace(withHair(wear({ name: 'norton', label: 'Norton I, Emperor', form: 'standard', size: 'standard', coat: '#27365e', outfit: 'napoleonic', outfitPal: { a: '#27365e', b: '#f2c230', c: '#f6f4f0' }, face: 'standard', hairCol: '#7a6050' },
    'sidePart', { hat: 'stovepipe', hatCol: '#1d1d24', pieces: ['feather'] }), 'sidePart', { col: '#7a6050' }), { ...NB, col: '#7a6050' }),
  withFace(withHair({ name: 'editor', label: 'Newspaper editor', form: 'standard', size: 'thin', coat: '#6a4a32', outfit: 'victorianGent', outfitPal: { a: '#6a4a32', b: '#f2ede2', c: '#8a2a1a' }, face: 'standard', hairCol: '#3a2a1a' },
    'slickBack', { col: '#3a2a1a' }), { acc: ['roundGlasses'], stache: 'pencil', col: '#3a2a1a' }),
  withHair(wear({ name: 'warga', label: 'Townsman (fat)', form: 'standard', size: 'fat', coat: '#5a3a2a', outfit: 'merchant', outfitPal: { a: '#5a3a2a', b: '#3a2a1a', c: '#c8a040' }, face: 'standard', hairCol: '#2a1a14' },
    'buzz', { hat: 'bowler', hatCol: '#2a2630' }), 'buzz', { col: '#2a1a14' }),
  withHair({ name: 'warga2', label: 'Townswoman', form: 'standard', size: 'thin', coat: '#7a2a3a', outfit: 'victorianLady', outfitPal: { a: '#7a2a3a', b: '#f2ede2', c: '#3a2a3a' }, face: 'standard', hairCol: '#8a4a22' },
    'gibson', { col: '#8a4a22' }),
  withFace(withHair(wear({ name: 'polisi', label: 'Policeman', form: 'standard', size: 'standard', coat: '#27365e', outfit: 'police', outfitPal: { a: '#27365e', b: '#f2c230', c: '#b8b8c0' }, face: 'standard', hairCol: '#2a2a2a' },
    'buzz', { hat: 'police', hatCol: '#27365e' }), 'buzz', { col: '#2a2a2a' }), { stache: 'chevron', col: '#2a2a2a' }),
  withFace(withHair(wear({ name: 'kepala', label: 'Police chief', form: 'standard', size: 'fat', coat: '#1f2a4a', outfit: 'police', outfitPal: { a: '#1f2a4a', b: '#f2c230', c: '#f2c230' }, face: 'standard', hairCol: '#d8d4cc' },
    'buzz', { hat: 'police', hatCol: '#1f2a4a' }), 'buzz', { col: '#d8d4cc' }), { stache: 'handlebar', col: '#d8d4cc' }),
  withFace(withHair({ name: 'pemilik', label: 'Shopkeeper', form: 'standard', size: 'standard', coat: '#e8e0d0', outfit: 'butcher', outfitPal: { a: '#e8e0d0', b: '#3a5a7a', c: '#8a6a3a' }, face: 'standard', hairCol: '#4a3020' },
    'curlyCrop', { col: '#4a3020' }), { stache: 'bushy', col: '#4a3020' }),
];
