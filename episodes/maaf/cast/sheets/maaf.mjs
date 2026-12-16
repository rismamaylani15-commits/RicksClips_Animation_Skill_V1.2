// CAST for "Maaf": Raka (a young working man, always busy) and his mother. Locked kit only: forms, outfit library, hair.
import { withHair } from '../hair_lib.mjs';
export const TITLE = 'Maaf';
export const CAST = [
  withHair({ name: 'raka', label: 'Raka', form: 'standard', size: 'standard', coat: '#3e6fa8', outfit: 'oxford', outfitPal: { a: '#9cc0e6', b: '#3e6fa8', c: '#2a3550' }, face: 'standard', hairCol: '#2a1e18' },
    'texturedCrop', { col: '#2a1e18' }),
  withHair({ name: 'ibu', label: 'Ibu (Raka\'s mother)', form: 'elder', size: 'standard', cane: false, coat: '#b85a6a', outfit: 'sweaterCable', outfitPal: { a: '#c9707e', b: '#a04f5e', c: '#f3e3c8' }, face: 'standard', hairCol: '#9a948e' },
    'grannyBun', { col: '#9a948e' }),
];
