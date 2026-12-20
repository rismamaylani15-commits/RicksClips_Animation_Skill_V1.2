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
  // PASSERS-BY (CB 2026-12-20: "Di tempat umum seperti kota, pasar dan lain lain harus ada 10 lebih orang berlalulalang"): people of the 1850s-1880 town
  withHair(wear({ name: 'px1', label: 'Passer-by: Gold miner (1849)', form: 'standard', size: 'standard', coat: '#7a5a3a', outfit: 'miner1849', outfitPal: { a: '#7a5a3a', b: '#3a4a6a', c: '#c8a040' }, face: 'standard', hairCol: '#3a2a1a' }, 'buzz', { hat: 'slouch', hatCol: '#5a4a3a' }), 'buzz', { col: '#3a2a1a' }),
  withHair(wear({ name: 'px2', label: 'Passer-by: Clerk', form: 'standard', size: 'thin', coat: '#3a3a44', outfit: 'clerk1840', outfitPal: { a: '#3a3a44', b: '#f2ede2', c: '#8a2a1a' }, face: 'standard', hairCol: '#2a1a14' }, 'slickBack', { hat: 'bowler', hatCol: '#2a2630' }), 'slickBack', { col: '#2a1a14' }),
  withHair({ name: 'px3', label: 'Passer-by: Docker', form: 'standard', size: 'fat', coat: '#5a6a7a', outfit: 'docker', outfitPal: { a: '#5a6a7a', b: '#8a6a4a', c: '#3a2a1a' }, face: 'standard', hairCol: '#4a3020' }, 'buzz', { col: '#4a3020' }),
  withHair({ name: 'px4', label: 'Passer-by: Newsboy', form: 'standard', size: 'thin', coat: '#6a5a4a', outfit: 'newsboy', outfitPal: { a: '#6a5a4a', b: '#d8c8a8', c: '#3a3a44' }, face: 'standard', hairCol: '#8a4a22' }, 'curlyCrop', { col: '#8a4a22' }),
  withHair({ name: 'px5', label: 'Passer-by: Lady in a tea dress', form: 'standard', size: 'thin', coat: '#3a5a4a', outfit: 'teaDress', outfitPal: { a: '#3a5a4a', b: '#f2ede2', c: '#8a6a3a' }, face: 'standard', hairCol: '#3a2a1a' }, 'gibson', { col: '#3a2a1a' }),
  withHair(wear({ name: 'px6', label: 'Passer-by: Sailor', form: 'standard', size: 'standard', coat: '#27365e', outfit: 'sailor', outfitPal: { a: '#27365e', b: '#f2ede2', c: '#b8202e' }, face: 'standard', hairCol: '#2a2a2a' }, 'buzz', { hat: 'boater', hatCol: '#e8d8a8' }), 'buzz', { col: '#2a2a2a' }),
  withHair(wear({ name: 'px7', label: 'Passer-by: Banker', form: 'standard', size: 'fat', coat: '#2a2a30', outfit: 'banker', outfitPal: { a: '#2a2a30', b: '#f2ede2', c: '#c8a040' }, face: 'standard', hairCol: '#6a6a6a' }, 'sidePart', { hat: 'stovepipe', hatCol: '#1d1d24' }), 'sidePart', { col: '#6a6a6a' }),
  withHair({ name: 'px8', label: 'Passer-by: Lady in a long dress', form: 'standard', size: 'standard', coat: '#4a3a6a', outfit: 'victorianLady', outfitPal: { a: '#4a3a6a', b: '#f2ede2', c: '#c8a040' }, face: 'standard', hairCol: '#5a3a22' }, 'gibson', { col: '#5a3a22' }),
  withHair(wear({ name: 'px9', label: 'Passer-by: Gold miner', form: 'standard', size: 'standard', coat: '#8a6a4a', outfit: 'goldMiner', outfitPal: { a: '#8a6a4a', b: '#5a3a2a', c: '#3a2a1a' }, face: 'standard', hairCol: '#2a1a14' }, 'curlyCrop', { hat: 'cowboy', hatCol: '#6a4a2a' }), 'curlyCrop', { col: '#2a1a14' }),
  withHair(wear({ name: 'px10', label: 'Passer-by: Farmer with a cart', form: 'standard', size: 'standard', coat: '#6a7a4a', outfit: 'farmer', outfitPal: { a: '#6a7a4a', b: '#e8d8b8', c: '#5a3a2a' }, face: 'standard', hairCol: '#7a5a3a' }, 'sidePart', { hat: 'farmStraw', hatCol: '#d8b870' }), 'sidePart', { col: '#7a5a3a' }),
  withHair(wear({ name: 'px11', label: 'Passer-by: Gentleman', form: 'standard', size: 'thin', coat: '#5a2a2a', outfit: 'regencyGent', outfitPal: { a: '#5a2a2a', b: '#f2ede2', c: '#3a3a44' }, face: 'standard', hairCol: '#c8b8a0' }, 'sidePart', { hat: 'bowler', hatCol: '#2a2630' }), 'sidePart', { col: '#c8b8a0' }),
  withHair({ name: 'px12', label: 'Passer-by: Blacksmith', form: 'standard', size: 'fat', coat: '#3a3a3a', outfit: 'blacksmith', outfitPal: { a: '#3a3a3a', b: '#8a6a4a', c: '#5a3a2a' }, face: 'standard', hairCol: '#2a1a14' }, 'buzz', { col: '#2a1a14' }),
  // passers-by on the bay promenade today
  withHair(wear({ name: 'mx1', label: 'Passer-by today', form: 'standard', size: 'standard', coat: '#3a6a9a', outfit: 'workShirt', outfitPal: { a: '#3a6a9a', b: '#e8e0d0', c: '#2a2a2a' }, face: 'standard', hairCol: '#2a1a14' }, 'buzz', { hat: 'baseball', hatCol: '#b8202e' }), 'buzz', { col: '#2a1a14' }),
  withHair(wear({ name: 'mx2', label: 'Passer-by today', form: 'standard', size: 'thin', coat: '#e8a040', outfit: 'sundress', outfitPal: { a: '#e8a040', b: '#f2ede2', c: '#3a2a1a' }, face: 'standard', hairCol: '#5a3a22' }, 'gibson', { hat: 'sunHat', hatCol: '#e8d8a8' }), 'gibson', { col: '#5a3a22' }),
  withHair({ name: 'mx3', label: 'Passer-by today', form: 'standard', size: 'standard', coat: '#c84a5a', outfit: 'polkaDress', outfitPal: { a: '#c84a5a', b: '#f2ede2', c: '#2a2a2a' }, face: 'standard', hairCol: '#2a1a14' }, 'curlyCrop', { col: '#2a1a14' }),
  withHair({ name: 'mx4', label: 'Passer-by today', form: 'standard', size: 'thin', coat: '#4a4a52', outfit: 'banker', outfitPal: { a: '#4a4a52', b: '#f2ede2', c: '#1f3a7a' }, face: 'standard', hairCol: '#3a2a1a' }, 'slickBack', { col: '#3a2a1a' }),
  withHair(wear({ name: 'mx5', label: 'Passer-by today', form: 'standard', size: 'fat', coat: '#6a8a4a', outfit: 'workShirt', outfitPal: { a: '#6a8a4a', b: '#3a3a44', c: '#c8a040' }, face: 'standard', hairCol: '#7a5a3a' }, 'sidePart', { hat: 'beanie', hatCol: '#2a3a5a' }), 'sidePart', { col: '#7a5a3a' }),
  withHair({ name: 'mx6', label: 'Passer-by today', form: 'standard', size: 'standard', coat: '#4a7a8a', outfit: 'maxiDress', outfitPal: { a: '#4a7a8a', b: '#f2ede2', c: '#8a6a3a' }, face: 'standard', hairCol: '#8a4a22' }, 'gibson', { col: '#8a4a22' }),
  withHair({ name: 'mx7', label: 'Passer-by today', form: 'standard', size: 'standard', coat: '#7a6a5a', outfit: 'teacher', outfitPal: { a: '#7a6a5a', b: '#f2ede2', c: '#3a3a44' }, face: 'standard', hairCol: '#c8b8a0' }, 'sidePart', { col: '#c8b8a0' }),
  withHair({ name: 'mx8', label: 'Passer-by today', form: 'standard', size: 'thin', coat: '#9a6aa0', outfit: 'shirtDress', outfitPal: { a: '#9a6aa0', b: '#f2ede2', c: '#3a2a3a' }, face: 'standard', hairCol: '#3a2a1a' }, 'curlyCrop', { col: '#3a2a1a' }),
  withHair(wear({ name: 'mx9', label: 'Passer-by today', form: 'standard', size: 'standard', coat: '#c8a040', outfit: 'workShirt', outfitPal: { a: '#c8a040', b: '#3a4a6a', c: '#2a2a2a' }, face: 'standard', hairCol: '#2a1a14' }, 'buzz', { hat: 'capBack', hatCol: '#2a2a2a' }), 'buzz', { col: '#2a1a14' }),
  withHair({ name: 'mx10', label: 'Passer-by today', form: 'standard', size: 'standard', coat: '#2a8a6a', outfit: 'wrapDress', outfitPal: { a: '#2a8a6a', b: '#f2ede2', c: '#3a2a1a' }, face: 'standard', hairCol: '#5a3a22' }, 'gibson', { col: '#5a3a22' }),
];