import type { VigilNight } from './schema';

/** The three nights by the Great Anvil, in order. */
export const NIGHT_LIST: VigilNight[] = [
  {
    id: 'cindermouth_1', name: 'First light', field: 'cindermouth',
    level: 20, slots: 4, seconds: 130, light: 140, xp: 1250, builds: [], blows: false,
    lesson: [
      'Front Glims step out and hold Dims up. Back Glims hit them from a distance.',
      'Put a Front Glim on the dotted way, and the others behind it.',
    ],
    waves: [
      { at: 8, gate: 'east', species: 'puffkin', level: 14, n: 3, gap: 4 },
      { at: 26, gate: 'east', species: 'snailor', level: 15, n: 3, gap: 3.5 },
      { at: 42, gate: 'east', species: 'teakit', level: 15, n: 4, gap: 3 },
      { at: 58, gate: 'east', species: 'scarfox', level: 16, n: 4, gap: 2.5 },
      { at: 74, gate: 'east', species: 'filamite', level: 17, n: 5, gap: 2 },
      { at: 90, gate: 'east', species: 'teakit', level: 17, n: 6, gap: 1.6 },
    ],
  },
  {
    id: 'cindermouth_2', name: 'The long wall', field: 'cindermouth',
    level: 20, slots: 5, seconds: 160, light: 150, xp: 1350, builds: ['wall', 'brazier'], blows: false,
    lesson: [
      'Walls stop Dims, turn them aside and lift a Back Glim out of reach.',
      'A Brazier leaves an Ember Echo. Follow it with Gale, Frost or Grove.',
    ],
    waves: [
      { at: 8, gate: 'east', species: 'scarfox', level: 16, n: 4, gap: 2.5 },
      { at: 24, gate: 'east', species: 'cocoil', level: 17, n: 3, gap: 4 },
      { at: 42, gate: 'east', species: 'kitefinch', level: 17, n: 4, gap: 2.5 },
      { at: 60, gate: 'east', species: 'rivetoad', level: 17, n: 4, gap: 3.5 },
      { at: 80, gate: 'east', species: 'buzzbat', level: 18, n: 5, gap: 2 },
      { at: 96, gate: 'east', species: 'cocoil', level: 18, n: 4, gap: 3 },
      { at: 106, gate: 'east', species: 'kitefinch', level: 18, n: 5, gap: 2 },
      { at: 122, gate: 'east', species: 'rivetoad', level: 18, n: 5, gap: 2.5 },
    ],
  },
  {
    id: 'cindermouth_3', name: 'Eleven blows', field: 'cindermouth',
    level: 20, slots: 6, seconds: 190, light: 160, xp: 1500, builds: ['wall', 'brazier', 'bellows', 'hearth'], blows: true, finale: true,
    lesson: [
      'Bellows beside a Brazier make Firewhirls. A Hearth heals the Glims around it.',
      'B: Brannoc strikes the anvil eleven times and drives every Dim back. Only once!',
      'Something very big has seen the fire.',
    ],
    waves: [
      { at: 8, gate: 'east', species: 'filamite', level: 17, n: 5, gap: 2 },
      { at: 24, gate: 'east', species: 'riggle', level: 18, n: 4, gap: 2.5 },
      { at: 40, gate: 'east', species: 'rivetoad', level: 18, n: 4, gap: 3 },
      { at: 58, gate: 'east', species: 'kitefinch', level: 18, n: 6, gap: 1.8 },
      { at: 74, gate: 'east', species: 'mimicrate', level: 18, n: 5, gap: 2.5 },
      { at: 90, gate: 'east', species: 'buzzbat', level: 19, n: 6, gap: 1.6 },
      { at: 104, gate: 'east', species: 'bellowtoad', level: 21, n: 1, gap: 0, boss: true },
      { at: 112, gate: 'east', species: 'puffkin', level: 18, n: 4, gap: 2.5 },
      { at: 128, gate: 'east', species: 'riggle', level: 19, n: 5, gap: 2 },
      { at: 142, gate: 'east', species: 'teakit', level: 19, n: 7, gap: 1.4 },
    ],
  },
];

export const VIGIL_NIGHTS: Record<string, VigilNight> = Object.fromEntries(NIGHT_LIST.map((n) => [n.id, n]));
