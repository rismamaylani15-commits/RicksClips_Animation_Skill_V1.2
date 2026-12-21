// PIRATES AND NAVY (CB 2026-12-21, "Levels of Pirate Cannonballs" style): cast specs built only from the locked library
// (castkit outfits pirateSailor / pirateCaptain / sailor, head_wear hats pirateBandana / tricorn / sailor / kepi, hair_lib hair). Nothing new is drawn here.
// film.json:  "cast": { "red": { "puppet": "cast:pirate_red", "height": 1.7 } }     sheets: add "pirates.mjs" to the film's cast sheets list.
const W = await import('../head_wear.mjs').catch(() => import('../../head_wear.mjs'));
const { wear, HATS2 } = W;
// navy tricorn: the library tricorn without its skull badge (side view drops the last piece, other views the last three)
const navyTricorn = Object.assign(PP => { const o = HATS2.tricorn(PP), v = PP.view; return v === 'back' ? o : o.slice(0, v === 'side' ? -1 : -3); }, HATS2.tricorn);
const WHITE = '#ffffff', BROWN = '#7a4a2a';
const p = (name, form, outfit, pal, hair, hat, hatCol) => ({ name, ...wear({ name, label: name.replace('_', ' '), form, outfit: [outfit, pal] }, hair, { hat, hatCol }) });
export const CAST = [
  p('pirate_red', 'standard', 'pirateSailor', { a: WHITE, b: '#d23a30', c: BROWN }, 'buzz', 'pirateBandana', '#d63a30'),
  p('pirate_blue', 'standard', 'pirateSailor', { a: WHITE, b: '#2f62c8', c: BROWN }, 'buzz', 'pirateBandana', '#2f6fd1'),
  p('pirate_purple', 'bigboi', 'pirateSailor', { a: WHITE, b: '#7a3fb0', c: BROWN }, 'buzz', 'pirateBandana', '#8a4fd0'),
  p('pirate_yellow', 'noodle', 'pirateSailor', { a: WHITE, b: '#e0a21a', c: BROWN }, 'buzz', 'pirateBandana', '#f2b51a'),
  p('pirate_captain', 'standard', 'pirateCaptain', { a: '#8a1f24', b: '#e2b44a', c: WHITE }, 'longWild', 'tricorn', '#2a2228'),
  p('navy_officer', 'standard', 'pirateCaptain', { a: '#1f2f5a', b: '#e2b44a', c: WHITE }, 'queue', navyTricorn, '#1c2236'),
  p('navy_sailor', 'standard', 'sailor', { a: WHITE, b: '#1f2f5a', c: '#c0282a' }, 'sidePart', 'sailor', WHITE),
  p('fort_gunner', 'standard', 'sailor', { a: '#2a3f7a', b: '#1c2236', c: '#e2b44a' }, 'sidePart', 'kepi', '#22305a'),
];
