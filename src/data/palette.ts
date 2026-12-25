// The single shared 48-colour palette. Every generated sprite, tile and UI
// element uses only these colours. Colours are grouped into ramps (dark → light)
// so the art generator can shade (light from the top-left) and outline
// selectively with the darkest shade of a shape's own ramp.

export const RAMPS = {
  ink: ['#1b1424', '#3a2e44', '#5f5468', '#8f8596', '#c4bcc2', '#f4efe6'],
  red: ['#4a1726', '#8a2a35', '#c9413b', '#ee7a3a', '#ffb85c'],
  gold: ['#a8692a', '#e0a83c', '#ffe38a'],
  green: ['#142c2a', '#1f4a36', '#2f7040', '#58a04a', '#9bcc5e', '#d8ef9a'],
  teal: ['#17413f', '#2b7a70', '#5cc0a4'],
  blue: ['#141f3d', '#1f3d6e', '#2f6aa8', '#4aa0d6', '#8ad3ec', '#d4f2f5'],
  purple: ['#24163a', '#46295e', '#74478f', '#a877c0', '#dcb6e6'],
  brown: ['#2c1a14', '#4f3123', '#7b4f33', '#a77a4f', '#d0a676', '#ecd2a2'],
  pink: ['#7d2f55', '#cf5f86', '#f5a3bd'],
  slate: ['#283247', '#4b5a72', '#8494ae'],
  frost: ['#b9c6ee', '#e8eeff'],
} as const;

/** Extra skin shades for portraits and battle art of people. Kept out of PALETTE so rare Glim colours never snap to them. */
export const SKIN_RAMPS = {
  tan: ['#3b1a1f', '#6b352c', '#98573c', '#c17f56', '#dfa878', '#f5d0a2'],
} as const;

/** Every ramp the art generator may use. */
export const ART_RAMPS = { ...RAMPS, ...SKIN_RAMPS };

export type RampName = keyof typeof ART_RAMPS;

export const PALETTE: string[] = Object.values(RAMPS).flat();

if (PALETTE.length !== 48) {
  throw new Error(`Palette must have 48 colours, has ${PALETTE.length}`);
}

/** Convert '#rrggbb' to a 0xRRGGBB number (for Phaser tints). */
export function hex(c: string): number {
  return parseInt(c.slice(1), 16);
}

export const UI = {
  bg: RAMPS.ink[0],
  panel: RAMPS.ink[1],
  panelLight: RAMPS.ink[2],
  text: RAMPS.ink[5],
  textDim: RAMPS.ink[3],
  textDark: RAMPS.ink[0],
  accent: RAMPS.gold[2],
  hpGood: RAMPS.green[4],
  hpMid: RAMPS.gold[1],
  hpLow: RAMPS.red[2],
  stamina: RAMPS.blue[3],
  xp: RAMPS.teal[2],
};
