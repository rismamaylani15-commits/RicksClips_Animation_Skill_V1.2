// CAST for "Kripik Kentang" (Saratoga Springs, 1853): chef George Crum (white chef coat, toque, short beard), a fussy rich diner
// (stovepipe hat, fat, mutton chops), a waiter, and William Kitchiner, the English cookbook writer (1817). Locked kit only.
import { withHair } from '../hair_lib.mjs';
import { withFace } from '../face_gear.mjs';
import { wear } from '../head_wear.mjs';
export const TITLE = 'Kripik Kentang';
export const CAST = [
  withFace(withHair(wear({ name: 'crum', label: 'George Crum', form: 'standard', size: 'standard', coat: '#f4f2ec', outfit: 'chef', outfitPal: { a: '#f4f2ec', b: '#2a2a30', c: '#c8402e' }, face: 'standard', hairCol: '#1e1814' },
    'buzz', { hat: 'chef', hatCol: '#ffffff' }), 'buzz', { col: '#1e1814' }), { beard: 'short', col: '#1e1814' }),
  withFace(withHair(wear({ name: 'tamu', label: 'Fussy rich diner', form: 'standard', size: 'fat', coat: '#3a2a4a', outfit: 'victorianGent', outfitPal: { a: '#3a2a4a', b: '#f2ede2', c: '#c8a040' }, face: 'standard', hairCol: '#8a6a4a' },
    'combOver', { hat: 'stovepipe', hatCol: '#1d1d24', bandCol: '#c8a040' }), 'combOver', { col: '#8a6a4a' }), { beard: 'muttonChops', col: '#8a6a4a' }),
  withHair({ name: 'pelayan', label: 'Waiter (1850s)', form: 'standard', size: 'thin', coat: '#1e1e24', outfit: 'waiter', outfitPal: { a: '#1e1e24', b: '#f4f2ec', c: '#1e1e24' }, face: 'standard', hairCol: '#4a3020' },
    'sidePart', { col: '#4a3020' }),
  withFace(withHair({ name: 'kitchiner', label: 'William Kitchiner (1817)', form: 'standard', size: 'standard', coat: '#2a3a2a', outfit: 'victorianGent', outfitPal: { a: '#2a3a2a', b: '#f2ede2', c: '#6a4a2a' }, face: 'standard', hairCol: '#dcdcdc' },
    'baldTufts', { col: '#dcdcdc' }), { acc: ['roundGlasses'] }),
  withHair({ name: 'anak', label: 'A kid today', form: 'kid', size: 'standard', coat: '#3a7ac8', outfit: 'hoodie', outfitPal: { a: '#3a7ac8', b: '#f2f2f2', c: '#2a2a30' }, face: 'standard', hairCol: '#2a1a10' },
    'curlyCrop', { col: '#2a1a10' }),
];
