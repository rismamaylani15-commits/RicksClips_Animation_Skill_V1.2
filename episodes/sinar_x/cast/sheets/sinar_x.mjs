// CAST for "Sinar X" (Röntgen, 1895): Wilhelm Röntgen (Victorian gentleman, full dark beard), his wife Bertha (Victorian lady, hair in a bun),
// a doctor of the 1890s (white coat) and a patient. Locked kit only (outfits, hair, hats, facial hair).
import { withHair } from '../hair_lib.mjs';
import { withFace } from '../face_gear.mjs';
export const TITLE = 'Sinar X';
export const CAST = [
  withFace(withHair({ name: 'rontgen', label: 'Wilhelm Röntgen', form: 'standard', size: 'standard', coat: '#2a2a30', outfit: 'victorianGent', outfitPal: { a: '#2a2a30', b: '#f2ede2', c: '#5a4a3a' }, face: 'standard', hairCol: '#3a2a20' },
    'combOver', { col: '#3a2a20' }), { beard: 'full', stache: 'walrus', col: '#3a2a20' }),
  withHair({ name: 'bertha', label: 'Bertha Röntgen', form: 'standard', size: 'standard', coat: '#5a2a3a', outfit: 'victorianLady', outfitPal: { a: '#5a2a3a', b: '#e8dcc8', c: '#2a1a20' }, face: 'standard', hairCol: '#4a3020' },
    'grannyBun', { col: '#4a3020' }),
  withFace(withHair({ name: 'dokter', label: 'Doctor (1890s)', form: 'standard', size: 'fat', coat: '#f2f2ee', outfit: 'doctor', outfitPal: { a: '#f2f2ee', b: '#2a2a30', c: '#8a8a8a' }, face: 'standard', hairCol: '#8a8a8a' },
    'baldTufts', { col: '#8a8a8a' }), { stache: 'handlebar', col: '#8a8a8a', acc: ['roundGlasses'] }),
];
