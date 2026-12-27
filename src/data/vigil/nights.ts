import type { VigilNight } from './schema';

export const VIGIL_NIGHTS: Record<string, VigilNight> = {
  cindermouth_trial: {
    id: 'cindermouth_trial', name: 'Trial night', field: 'cindermouth',
    level: 20, slots: 6, seconds: 180, light: 150,
    waves: [
      { at: 6, gate: 'east', species: 'puffkin', level: 15, n: 3, gap: 3 },
      { at: 20, gate: 'east', species: 'filamite', level: 16, n: 4, gap: 2.5 },
      { at: 38, gate: 'east', species: 'scarfox', level: 17, n: 4, gap: 2 },
      { at: 52, gate: 'east', species: 'rivetoad', level: 17, n: 3, gap: 4 },
      { at: 68, gate: 'east', species: 'kitefinch', level: 17, n: 5, gap: 2 },
      { at: 82, gate: 'east', species: 'riggle', level: 18, n: 4, gap: 2.5 },
      { at: 98, gate: 'east', species: 'snailor', level: 18, n: 4, gap: 3 },
      { at: 104, gate: 'east', species: 'buzzbat', level: 18, n: 4, gap: 2.5 },
      { at: 120, gate: 'east', species: 'mimicrate', level: 18, n: 4, gap: 3 },
      { at: 126, gate: 'east', species: 'teakit', level: 18, n: 5, gap: 2 },
      { at: 108, gate: 'east', species: 'bellowtoad', level: 20, n: 1, gap: 0, boss: true },
      { at: 142, gate: 'east', species: 'puffkin', level: 18, n: 6, gap: 1.5 },
    ],
  },
};
