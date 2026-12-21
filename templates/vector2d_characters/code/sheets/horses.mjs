// HORSES (CB 2026-12-18 "tambah kuda berlari"): horses as their own cast cards, drawn by motion_styles/moves/horse_draw.mjs.
// film.json:  "cast": { "kuda1": { "puppet": "cast:horse_bay", "height": 1.6 } }   height 1.6 = true horse size (1.6 m = top of the head when standing).
// The card is a travel card: film.js works out the gait and stride phase from the path (st.gk), so set the horse's acts with "pos" as usual and it
// walks, trots, canters or gallops by its own speed with planted hooves. pose "stand" | "walk" | "trot" | "canter" | "gallop" | "graze" forces a gait.
// view "front" / "back" draw it end-on; any other view is the side view; dir 1 / -1 faces right / left. A jockey ON a horse is the move m:race/A..C (act_ride.mjs).
// horse_cart_*: a horse pulling a small two-wheeled cart, at a smaller card scale (the card has to hold both).
const H = await import('../motion/moves/horse_draw.mjs').catch(() => import('../../../motion_styles/moves/horse_draw.mjs'));   // film cache path, then the skill's own folder
const { drawHorse, gaitTrack, GAITS } = H;
const travel = { track: gaitTrack, hz: g => GAITS[g].hz };
const card = (coat, o = {}) => { const s = o.cart ? 210 : 320, x0 = o.cart ? 1.0 : .25;   // x0: metres the horse sits ahead of the card centre (room for the cart behind)
  return { travel,
    metrics: { px: s * 1.6, headPx: s * (o.cart ? 3.6 : 2.1), hy: 1440 - s * 1.55 },
    svg(st, CARD) { const [gait, ph, gz, tq, dist] = (st.gk || '').split('|'), view = st.view === 'front' || st.view === 'back' ? st.view : 'side', dir = st.dir || 1;
      const g = GAITS[gait] ? gait : GAITS[st.pose] ? st.pose : 'stand', t = tq ? +tq / 8 : st.mt || 0;
      const h = drawHorse({ x0: CARD.CX + dir * s * (view === 'side' ? x0 : 0), gy: CARD.GY, s, dir, gait: g, ph: ph ? +ph : 0, t, coat, view, graze: gz === 'g' || st.pose === 'graze',
        saddle: o.saddle, socks: o.socks, bridle: !!(o.saddle || o.cart), cart: o.cart && view === 'side' ? { ...o.cart, dist: dist ? +dist : 0 } : null });
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.W}" height="${CARD.H}" viewBox="0 0 ${CARD.W} ${CARD.H}">${h.svg}</svg>`; } };
};
export const CAST = [
  { name: 'horse_bay', card: card('bay') },
  { name: 'horse_chestnut', card: card('chestnut', { socks: ['RF', 'LH'] }) },
  { name: 'horse_grey', card: card('grey') },
  { name: 'horse_black', card: card('black') },
  { name: 'horse_white', card: card('white') },
  { name: 'horse_palomino', card: card('palomino') },
  { name: 'horse_pinto', card: card('pinto') },
  { name: 'racehorse_red', card: card('bay', { saddle: { cloth: '#d23a2e', number: 1 } }) },
  { name: 'racehorse_blue', card: card('grey', { saddle: { cloth: '#2f6fd1', number: 7 } }) },
  { name: 'racehorse_green', card: card('black', { saddle: { cloth: '#3aa05a', number: 3 } }) },
  { name: 'racehorse_yellow', card: card('chestnut', { saddle: { cloth: '#f2b51a', number: 4 } }) },
  { name: 'horse_cart_blue', card: card('grey', { cart: { col: '#2f5fae' } }) },
  { name: 'horse_cart_red', card: card('bay', { cart: { col: '#b8322a', wheel: '#f2c230' } }) },
];
