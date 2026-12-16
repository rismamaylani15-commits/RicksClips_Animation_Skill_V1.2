// CAST for "Negara" (Hutt River Province): Leonard the wheat farmer, the same man as Prince Leonard (the King's crown on the
// farmer's body, so he stays one person), the government official, two tourists and the tax officer. Locked kit only.
import { withHair } from '../hair_lib.mjs';
import { CAST as S06 } from './sheet06.mjs';
import { CAST as S03 } from './sheet03.mjs';
import { CAST as S07 } from './sheet07.mjs';
const farmer = S06.find(c => c.name === 'farmer'), king = S03.find(c => c.name === 'king'), business = S07.find(c => c.name === 'business');
export const TITLE = 'Negara';
export const CAST = [
  { ...farmer, name: 'leonard', label: 'Leonard Casley (farmer)', face: 'standard' },
  { ...farmer, name: 'pangeran', label: 'Prince Leonard', coat: '#6a3fa0', face: 'standard', hat: king.hat },
  { ...business, name: 'pejabat', label: 'Government official', face: 'standard' },
  withHair({ name: 'turis1', label: 'Tourist', form: 'standard', size: 'fat', coat: '#e0703a', outfit: 'hawaiian', outfitPal: { a: '#f2a23a', b: '#3aa0c8', c: '#f6efe0' }, face: 'standard', hairCol: '#c89a5a' }, 'texturedCrop', { col: '#c89a5a' }),
  withHair({ name: 'turis2', label: 'Tourist', form: 'standard', size: 'thin', coat: '#3a8ad0', outfit: 'teeSunset', outfitPal: { a: '#f6c04a', b: '#e0604a', c: '#3a3a5a' }, face: 'standard', hairCol: '#2a1e18' }, 'texturedCrop', { col: '#2a1e18' }),
  withHair({ name: 'pajak', label: 'Tax officer', form: 'standard', size: 'thin', coat: '#5a5f6a', outfit: 'suit', outfitPal: { a: '#5a5f6a', b: '#3a3e48', c: '#e6e2d8' }, face: 'standard', hairCol: '#1a1a1e' }, 'texturedCrop', { col: '#1a1a1e' }),
];
