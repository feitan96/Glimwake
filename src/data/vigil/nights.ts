import type { VigilNight } from './schema';

/** The nights by the Great Anvil, in order. The story asks for the first three. */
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
      { at: 80, gate: 'east', species: 'buzzbat', level: 17, n: 4, gap: 2.5 },
      { at: 96, gate: 'east', species: 'cocoil', level: 18, n: 3, gap: 3.5 },
      { at: 106, gate: 'east', species: 'kitefinch', level: 18, n: 4, gap: 2.5 },
      { at: 122, gate: 'east', species: 'rivetoad', level: 18, n: 4, gap: 3 },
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
      { at: 24, gate: 'east', species: 'riggle', level: 17, n: 3, gap: 3 },
      { at: 40, gate: 'east', species: 'rivetoad', level: 17, n: 3, gap: 3.5 },
      { at: 58, gate: 'east', species: 'kitefinch', level: 17, n: 4, gap: 2.5 },
      { at: 74, gate: 'east', species: 'mimicrate', level: 17, n: 4, gap: 3 },
      { at: 90, gate: 'east', species: 'buzzbat', level: 18, n: 4, gap: 2.5 },
      { at: 104, gate: 'east', species: 'bellowtoad', level: 20, n: 1, gap: 0, boss: true },
      { at: 112, gate: 'east', species: 'puffkin', level: 17, n: 3, gap: 3 },
      { at: 128, gate: 'east', species: 'riggle', level: 18, n: 4, gap: 2.5 },
      { at: 142, gate: 'east', species: 'teakit', level: 18, n: 5, gap: 2 },
    ],
  },
  {
    id: 'cindermouth_4', name: 'Two roads', field: 'cindermouth_two_roads',
    level: 22, slots: 8, seconds: 210, light: 180, xp: 1700, builds: ['wall', 'brazier', 'bellows', 'hearth'], blows: true,
    dimHp: { story: 0.65, normal: 2.45, hard: 2.45 },
    lesson: [
      'The lava in the south has cooled, and there is a second way to the fire.',
      'E and S on the cards at the top tell you which way a group will take.',
      'Up to 12 Glims can come along now. The last five have the keys Q, E, R, T and F.',
    ],
    waves: [
      { at: 8, gate: 'east', species: 'scarfox', level: 21, n: 5, gap: 2 },
      { at: 24, gate: 'south', species: 'puffkin', level: 21, n: 4, gap: 2.5 },
      { at: 40, gate: 'east', species: 'rivetoad', level: 21, n: 5, gap: 2.5 },
      { at: 54, gate: 'south', species: 'teakit', level: 21, n: 6, gap: 1.8 },
      { at: 70, gate: 'east', species: 'kitefinch', level: 22, n: 6, gap: 1.8 },
      { at: 84, gate: 'south', species: 'cocoil', level: 22, n: 5, gap: 2.5 },
      { at: 100, gate: 'east', species: 'mimicrate', level: 22, n: 7, gap: 2 },
      { at: 114, gate: 'south', species: 'buzzbat', level: 22, n: 7, gap: 1.6 },
      { at: 128, gate: 'south', species: 'bellowtoad', level: 23, n: 1, gap: 0, boss: true },
      { at: 136, gate: 'east', species: 'riggle', level: 23, n: 7, gap: 2 },
      { at: 152, gate: 'south', species: 'rivetoad', level: 23, n: 6, gap: 2 },
      { at: 166, gate: 'east', species: 'scarfox', level: 23, n: 8, gap: 1.3 },
    ],
  },
  {
    id: 'cindermouth_5', name: 'The whole town', field: 'cindermouth_two_roads',
    level: 24, slots: 10, seconds: 240, light: 200, xp: 1900, builds: ['wall', 'brazier', 'bellows', 'hearth'], blows: true,
    dimHp: { story: 0.65, normal: 1.85, hard: 1.85 },
    lesson: [
      'They come from the east and the south at the same time.',
      'Two giants are out there tonight, one on each road.',
      'Hold this night, and Brannoc lets you keep the Long Watch.',
    ],
    waves: [
      { at: 8, gate: 'south', species: 'filamite', level: 22, n: 6, gap: 1.8 },
      { at: 10, gate: 'east', species: 'riggle', level: 22, n: 4, gap: 2.5 },
      { at: 30, gate: 'east', species: 'kitefinch', level: 23, n: 6, gap: 1.8 },
      { at: 34, gate: 'south', species: 'rivetoad', level: 23, n: 5, gap: 2.5 },
      { at: 54, gate: 'south', species: 'mimicrate', level: 23, n: 5, gap: 2.5 },
      { at: 58, gate: 'east', species: 'teakit', level: 23, n: 6, gap: 1.8 },
      { at: 78, gate: 'east', species: 'toadstoic', level: 23, n: 1, gap: 0, boss: true },
      { at: 84, gate: 'south', species: 'buzzbat', level: 23, n: 7, gap: 1.6 },
      { at: 104, gate: 'east', species: 'cocoil', level: 24, n: 6, gap: 2.2 },
      { at: 108, gate: 'south', species: 'riggle', level: 24, n: 5, gap: 2 },
      { at: 128, gate: 'south', species: 'kitefinch', level: 24, n: 7, gap: 1.6 },
      { at: 134, gate: 'east', species: 'rivetoad', level: 24, n: 7, gap: 2 },
      { at: 152, gate: 'south', species: 'bellowtoad', level: 24, n: 1, gap: 0, boss: true },
      { at: 160, gate: 'east', species: 'scarfox', level: 24, n: 8, gap: 1.4 },
      { at: 178, gate: 'south', species: 'teakit', level: 24, n: 9, gap: 1.3 },
      { at: 186, gate: 'east', species: 'buzzbat', level: 24, n: 7, gap: 1.6 },
    ],
  },
  {
    id: 'cindermouth_watch', name: 'The Long Watch', field: 'cindermouth_two_roads',
    level: 24, slots: 12, seconds: Infinity, light: 220, xp: 0, builds: ['wall', 'brazier', 'bellows', 'hearth'], blows: true,
    lesson: [
      'There is no dawn. They keep coming, more and stronger, until the fire goes out.',
      'Every fifth group is a giant. Remind it, and one flame burns again.',
      'Every Dim is a point, and a giant is five. X: end the watch and keep your score.',
    ],
    waves: [],
    endless: {
      kinds: ['filamite', 'scarfox', 'puffkin', 'teakit', 'kitefinch', 'rivetoad', 'cocoil', 'mimicrate', 'buzzbat'],
      giants: ['bellowtoad', 'toadstoic'],
    },
  },
];

export const VIGIL_NIGHTS: Record<string, VigilNight> = Object.fromEntries(NIGHT_LIST.map((n) => [n.id, n]));
