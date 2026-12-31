// Original chiptune songs as data. Tokens: NOTE[:steps] (e.g. "F#4:2"), ".[:steps]" rest.
// Noise tracks use k (kick), s (snare), h (hat). '|' is ignored (bar marker for readability).
// The synth (src/game/audio) plays these with pulse / triangle / noise voices.

export type Wave = 'pulse12' | 'pulse25' | 'pulse50' | 'triangle' | 'noise';

export interface TrackData {
  wave: Wave;
  vol: number;
  notes: string;
}

export interface SongData {
  bpm: number;
  stepsPerBeat: number;
  loop: boolean;
  tracks: TrackData[];
}

const rep = (s: string, n: number) => Array(n).fill(s).join(' ');
/** Broken-chord arpeggio: cycles through `notes` for `steps` steps. */
const arp = (notes: string, steps: number) => {
  const ns = notes.split(' ');
  const out: string[] = [];
  for (let i = 0; i < steps; i++) out.push(ns[i % ns.length]);
  return out.join(' ');
};

export const SONGS: Record<string, SongData> = {
  // Wickham — "Kettle on the Sill": a 6/8 harbour lullaby in D.
  wickham: {
    bpm: 190, stepsPerBeat: 1, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.16, notes: [
        'D5:3 F#5:2 E5:1 | D5:2 B4:1 A4:3 | B4:2 D5:1 G5:2 F#5:1 | E5:6',
        'D5:3 F#5:2 A5:1 | B5:2 A5:1 F#5:2 D5:1 | E5:2 F#5:1 E5:2 C#5:1 | D5:6',
        'F#5:3 G5:2 A5:1 | B5:3 A5:3 | G5:2 F#5:1 E5:2 D5:1 | C#5:3 E5:3',
        'D5:2 E5:1 F#5:2 D5:1 | G5:2 F#5:1 E5:2 D5:1 | E5:2 D5:1 C#5:2 E5:1 | D5:6',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.06, notes: [
        arp('F#4 A4 D5', 6), arp('G4 B4 D5', 6), arp('G4 B4 D5', 6), arp('E4 A4 C#5', 6),
        arp('F#4 A4 D5', 6), arp('F#4 B4 D5', 6), arp('E4 A4 C#5', 6), arp('F#4 A4 D5', 6),
        arp('A4 D5 F#5', 6), arp('B4 D5 G5', 6), arp('G4 B4 E5', 6), arp('A4 C#5 E5', 6),
        arp('F#4 A4 D5', 6), arp('G4 B4 D5', 6), arp('E4 A4 C#5', 6), arp('F#4 A4 D5', 6),
      ].join(' ') },
      { wave: 'triangle', vol: 0.22, notes: 'D3:3 A3:3 G2:3 D3:3 G2:3 D3:3 A2:3 E3:3 D3:3 A3:3 B2:3 F#3:3 A2:3 E3:3 D3:3 A3:3 D3:3 A3:3 G2:3 D3:3 E3:3 B2:3 A2:3 C#3:3 D3:3 A3:3 G2:3 D3:3 A2:3 E3:3 D3:6' },
      { wave: 'noise', vol: 0.05, notes: rep('k:1 .:2 h:1 .:2', 16) },
    ],
  },

  // Wickham at night — "Kettle Off the Boil": the same lullaby, half asleep.
  wickham_night: {
    bpm: 150, stepsPerBeat: 1, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.1, notes: [
        'D5:6 | F#5:3 E5:3 | B4:6 | .:6 | A4:3 B4:3 | D5:3 E5:3 | C#5:6 | .:6',
        'D5:6 | A5:3 F#5:3 | G5:3 E5:3 | B4:6 | A4:3 D5:3 | E5:3 C#5:3 | D5:6 | .:6',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.03, notes: [
        arp('F#4 . A4 . D5 .', 6), arp('F#4 . B4 . D5 .', 6), arp('G4 . B4 . D5 .', 12), arp('F#4 . A4 . D5 .', 6), arp('F#4 . B4 . D5 .', 6), arp('E4 . A4 . C#5 .', 12),
        arp('F#4 . A4 . D5 .', 6), arp('F#4 . A4 . C#5 .', 6), arp('G4 . B4 . E5 .', 6), arp('G4 . B4 . D5 .', 6), arp('F#4 . A4 . D5 .', 6), arp('E4 . A4 . C#5 .', 6), arp('F#4 . A4 . D5 .', 12),
      ].join(' ') },
      { wave: 'triangle', vol: 0.17, notes: 'D3:6 B2:6 G2:12 D3:6 B2:6 A2:12 D3:6 F#2:6 E3:6 G2:6 D3:6 A2:6 D3:12' },
    ],
  },

  // Mossback Trail — "Under the Fernlight": E dorian, flowing.
  mossback: {
    bpm: 92, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.14, notes: [
        'B4:4 .:2 A4:2 G4:4 E4:4 | F#4:4 A4:4 D5:6 .:2 | C#5:4 B4:2 A4:2 E4:8 | G4:4 F#4:2 E4:2 B3:6 .:2',
        'E5:4 D5:2 B4:2 C5:4 G4:4 | A4:4 B4:2 C5:2 D5:8 | B4:4 A4:2 G4:2 F#4:4 A4:4 | E4:14 .:2',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: [
        arp('E4 G4 B4 E5 B4 G4', 16), arp('D4 F#4 A4 D5 A4 F#4', 16), arp('C#4 E4 A4 C#5 A4 E4', 16), arp('E4 G4 B4 E5 B4 G4', 16),
        arp('C4 E4 G4 C5 G4 E4', 16), arp('D4 F#4 A4 D5 A4 F#4', 16), arp('B3 D#4 F#4 B4 F#4 D#4', 16), arp('E4 G4 B4 E5 B4 G4', 16),
      ].join(' ') },
      { wave: 'triangle', vol: 0.22, notes: 'E2:8 B2:8 D2:8 A2:8 A2:8 E3:8 E2:8 B2:8 C3:8 G2:8 D3:8 A2:8 B2:8 F#2:8 E2:16' },
      { wave: 'noise', vol: 0.035, notes: rep('.:2 h:2 .:2 h:1 h:1', 16) },
    ],
  },

  // Mossback at night — "Fernlight, Low": long notes and a few crickets.
  mossback_night: {
    bpm: 72, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.09, notes: 'B4:12 .:4 | A4:6 G4:6 .:4 | F#4:12 .:4 | E4:12 .:4 | G4:6 B4:6 .:4 | D5:12 .:4 | C#5:4 B4:4 F#4:4 .:4 | E4:12 .:4' },
      { wave: 'pulse25', vol: 0.028, notes: [
        arp('E4 . B4 . G4 . B4 .', 16), arp('E4 . A4 . C#5 . A4 .', 16), arp('D4 . A4 . F#4 . A4 .', 16), arp('E4 . B4 . G4 . B4 .', 16),
        arp('E4 . G4 . C5 . G4 .', 16), arp('D4 . G4 . B4 . G4 .', 16), arp('D#4 . F#4 . B4 . F#4 .', 16), arp('E4 . B4 . G4 . B4 .', 16),
      ].join(' ') },
      { wave: 'triangle', vol: 0.18, notes: 'E2:16 A2:16 D2:16 E2:16 C3:16 G2:16 B2:16 E2:16' },
      { wave: 'noise', vol: 0.018, notes: rep('.:6 h:1 h:1 .:8', 8) },
    ],
  },

  // Cindermouth — "Anvil Heartbeat": a steady hammer under a proud tune in D minor.
  cindermouth: {
    bpm: 116, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.13, notes: [
        'D5:3 F5:1 A5:4 G5:2 F5:2 D5:4 | C5:3 D5:1 F5:4 E5:2 C5:2 A4:4',
        'Bb4:3 D5:1 F5:4 G5:2 F5:2 D5:4 | A4:4 C5:4 D5:6 .:2',
        'A5:3 A5:1 C6:4 Bb5:2 A5:2 G5:4 | F5:3 G5:1 A5:4 G5:2 E5:2 C5:4',
        'D5:4 F5:2 E5:2 D5:4 Bb4:4 | A4:4 C#5:4 D5:6 .:2',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.045, notes: [
        arp('D4 A4 F4 A4', 16), arp('C4 A4 F4 A4', 16), arp('D4 Bb4 F4 Bb4', 16), arp('D4 A4 F4 A4', 16),
        arp('F4 C5 A4 C5', 16), arp('E4 C5 G4 C5', 16), arp('D4 Bb4 G4 Bb4', 16), arp('C#4 A4 E4 A4', 8), arp('D4 A4 F4 A4', 8),
      ].join(' ') },
      { wave: 'triangle', vol: 0.24, notes: ['D2', 'F2', 'Bb2', 'D2', 'F2', 'C2', 'G2', 'A2'].map((n) => `${n}:4 ${n}:2 ${n}:2 ${n}:4 ${n}:4`).join(' ') },
      { wave: 'pulse12', vol: 0.025, notes: rep('.:4 D7:1 .:3 .:4 D7:1 .:1 A6:1 .:1', 8) },
      { wave: 'noise', vol: 0.055, notes: rep('k:2 .:2 s:2 h:2 k:2 k:2 s:2 h:2', 8) },
    ],
  },

  // Cindermouth at night — "Banked Coals": the hammer slows and the mountain breathes.
  cindermouth_night: {
    bpm: 72, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.09, notes: 'D5:8 A4:6 .:2 | F5:6 E5:2 C5:6 .:2 | D5:8 Bb4:6 .:2 | A4:12 .:4 | C5:8 A4:6 .:2 | G4:6 A4:2 C5:6 .:2 | Bb4:6 A4:2 G4:6 .:2 | A4:6 C#5:2 D5:6 .:2' },
      { wave: 'pulse25', vol: 0.028, notes: [
        arp('D4 . A4 . F4 . A4 .', 16), arp('C4 . A4 . F4 . A4 .', 16), arp('D4 . Bb4 . F4 . Bb4 .', 16), arp('D4 . A4 . F4 . A4 .', 16),
        arp('F4 . C5 . A4 . C5 .', 16), arp('E4 . C5 . G4 . C5 .', 16), arp('D4 . Bb4 . G4 . Bb4 .', 16), arp('D4 . A4 . F4 . A4 .', 16),
      ].join(' ') },
      { wave: 'triangle', vol: 0.18, notes: 'D2:16 F2:16 Bb2:16 D2:16 F2:16 C2:16 G2:16 D2:16' },
      { wave: 'noise', vol: 0.02, notes: rep('k:2 .:14', 8) },
    ],
  },

  // The Cinder Depths — "Slow Fire": low pulses, dripping echoes and a wary tune.
  cinder_depths: {
    bpm: 96, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.11, notes: [
        'G4:6 A4:2 Bb4:4 A4:4 | D5:6 C5:2 A4:6 .:2 | Bb4:6 C5:2 D5:4 F5:4 | E5:6 C5:2 A4:6 .:2',
        'G5:4 F5:2 D5:2 Bb4:4 D5:4 | C5:4 A4:2 F4:2 A4:8 | Eb5:6 D5:2 C5:4 Bb4:4 | A4:6 F#4:2 G4:6 .:2',
      ].join(' ').replace('Eb5', 'D#5') },
      { wave: 'pulse12', vol: 0.035, notes: [
        arp('G4 . . D4 . Bb4 . .', 16), arp('F4 . . D4 . A4 . .', 16), arp('G4 . . D4 . Bb4 . .', 16), arp('E4 . . C4 . A4 . .', 16),
        arp('G4 . . D4 . Bb4 . .', 16), arp('F4 . . C4 . A4 . .', 16), arp('G4 . . C4 . D#4 . .', 16), arp('F#4 . . D4 . G4 . .', 16),
      ].join(' ') },
      { wave: 'triangle', vol: 0.24, notes: ['G2', 'D2', 'G2', 'A2', 'G2', 'F2', 'C2', 'D2'].map((n) => `${n}:3 .:1 ${n}:2 .:2 ${n}:3 .:1 ${n}:4`).join(' ') },
      { wave: 'noise', vol: 0.04, notes: rep('k:2 .:4 h:2 k:2 .:2 s:1 .:3', 8) },
    ],
  },

  // The Drowned Market — "Coins Under Water": a swung stroll in A minor (six steps to a beat).
  drowned_market: {
    bpm: 112, stepsPerBeat: 6, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.12, notes: [
        'A4:4 C5:2 E5:4 G5:2 E5:6 C5:4 D5:2 | F#5:4 E5:2 D5:4 C5:2 A4:10 .:2',
        'B4:4 D5:2 G5:4 A5:2 G5:6 D5:4 E5:2 | E5:4 D5:2 B4:4 D5:2 G#4:10 .:2',
        'A5:4 G5:2 F5:4 E5:2 C5:6 F5:4 G5:2 | E5:4 G5:2 C6:4 B5:2 G5:10 .:2',
        'F5:4 E5:2 D5:4 F5:2 E5:4 D5:2 B4:4 G#4:2 | A4:6 C5:4 E5:2 A4:10 .:2',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.045, notes: ['C5', 'C5', 'B4', 'B4', 'A4', 'G4', 'A4', 'C5'].map((n, i) => `.:4 ${n}:2 .:4 ${['E4', 'F#4', 'D4', 'E4', 'F4', 'E4', 'F4', 'E4'][i]}:2 .:4 ${n}:2 .:6`).join(' ') },
      { wave: 'triangle', vol: 0.24, notes: [
        'A2 C3 E3 G3', 'D2 F#2 A2 C3', 'G2 B2 D3 F3', 'E2 G#2 B2 D3', 'F2 A2 C3 E3', 'C3 B2 A2 G2', 'D2 F2 E2 G#2', 'A2 E2 A2 E2',
      ].map((bar) => bar.split(' ').map((n) => `${n}:5 .:1`).join(' ')).join(' ') },
      { wave: 'pulse12', vol: 0.02, notes: rep('.:18 E7:1 .:1 A7:2 .:2 .:24', 4) }, // the coins
      { wave: 'noise', vol: 0.045, notes: rep('k:4 h:2 s:4 h:2', 16) },
    ],
  },

  // The Market at night — "Lamps on the Tide": the same stroll, half asleep.
  drowned_market_night: {
    bpm: 66, stepsPerBeat: 6, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.085, notes: 'E5:12 C5:6 A4:6 | D5:12 A4:10 .:2 | G5:10 D5:2 B4:12 | G#4:20 .:4 | C5:12 F5:6 E5:6 | G5:16 E5:6 .:2 | F5:6 D5:6 E5:6 B4:6 | A4:20 .:4' },
      { wave: 'pulse25', vol: 0.026, notes: ['A3 E4 C4 E4', 'A3 F#4 D4 F#4', 'G3 D4 B3 D4', 'G#3 E4 B3 E4', 'A3 F4 C4 F4', 'G3 E4 C4 E4', 'A3 F4 D4 F4', 'A3 E4 C4 E4'].map((bar) => bar.split(' ').map((n) => `${n}:4 .:2`).join(' ')).join(' ') },
      { wave: 'triangle', vol: 0.18, notes: 'A2:24 D2:24 G2:24 E2:24 F2:24 C2:24 D2:12 E2:12 A2:24' },
      { wave: 'noise', vol: 0.016, notes: rep('h:12 .:12', 8) },
    ],
  },

  // The Sunken Streets — "Below the Bells": slow, echoing, with a drip that never quite lands on the beat.
  sunken_streets: {
    bpm: 84, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.105, notes: [
        'E5:6 G5:2 F#5:4 D5:4 | B4:8 C5:4 D5:4 | E5:6 A5:2 G5:4 E5:4 | F#5:12 .:4',
        'G5:6 F#5:2 E5:4 C5:4 | D5:6 B4:2 G4:8 | A4:4 C5:4 B4:4 F#4:4 | E4:12 .:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.035, notes: [
        arp('E4 . B4 . G4 . B4 .', 16), arp('E4 . G4 . B4 . G4 .', 16), arp('C4 . A4 . E4 . A4 .', 16), arp('D4 . A4 . F#4 . A4 .', 16),
        arp('C4 . G4 . E4 . G4 .', 16), arp('B3 . G4 . D4 . G4 .', 16), arp('A3 . E4 . F#4 . B4 .', 16), arp('E4 . B4 . G4 . B4 .', 16),
      ].join(' ') },
      { wave: 'triangle', vol: 0.22, notes: 'E2:12 B2:4 G2:12 B2:4 A2:12 E2:4 D2:12 A2:4 C2:12 G2:4 G2:12 D2:4 A2:8 B2:8 E2:16' },
      { wave: 'pulse12', vol: 0.02, notes: rep('.:11 B6:1 .:13 E7:1 .:6', 4) }, // the drip
      { wave: 'noise', vol: 0.03, notes: rep('k:2 .:6 h:2 .:6', 8) },
    ],
  },

  // Galehook — "Kites at the Edge": bright and quick, in G with a raised fourth.
  galehook: {
    bpm: 138, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.12, notes: [
        'D5:2 G5:2 A5:2 B5:4 A5:2 G5:2 D5:2 | E5:2 G5:2 C#6:2 B5:6 A5:4 | D6:4 B5:2 A5:2 G5:4 A5:2 B5:2 | A5:10 .:2 D5:2 E5:2',
        'G5:2 A5:2 B5:2 D6:4 B5:2 A5:2 G5:2 | E5:2 G5:2 A5:2 C6:6 B5:2 A5:2 | B5:4 G5:2 E5:2 F#5:4 A5:2 D5:2 | G5:12 .:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: [arp('G4 B4 D5 B4', 16), arp('A4 C#5 E5 C#5', 16), arp('G4 B4 D5 B4', 16), arp('F#4 A4 D5 A4', 16), arp('G4 B4 D5 B4', 16), arp('E4 A4 C5 A4', 16), arp('E4 G4 B4 G4', 16), arp('G4 B4 D5 B4', 16)].join(' ') },
      { wave: 'triangle', vol: 0.22, notes: ['G2 D3', 'A2 E3', 'G2 D3', 'D2 A2', 'G2 D3', 'A2 E3', 'E2 D2', 'G2 D3'].map((bar) => bar.split(' ').map((n) => `${n}:3 .:1 ${n}:2 .:2`).join(' ')).join(' ') },
      { wave: 'noise', vol: 0.045, notes: rep('k:2 h:1 h:1 s:2 h:2', 16) },
    ],
  },

  // Galehook at night — "The Wind Goes Round": the same tune with most of it blown away.
  galehook_night: {
    bpm: 72, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.085, notes: 'D5:6 G5:6 B5:4 | A5:12 .:4 | D6:6 B5:6 G5:4 | A5:12 .:4 | G5:6 E5:6 D5:4 | C5:8 E5:8 | B4:6 D5:6 F#5:4 | G5:12 .:4' },
      { wave: 'pulse25', vol: 0.026, notes: [arp('G3 . D4 . B3 . D4 .', 16), arp('A3 . E4 . C#4 . E4 .', 16), arp('G3 . D4 . B3 . D4 .', 16), arp('F#3 . D4 . A3 . D4 .', 16), arp('E3 . B3 . G3 . B3 .', 16), arp('A3 . E4 . C4 . E4 .', 16), arp('D3 . A3 . F#3 . A3 .', 16), arp('G3 . D4 . B3 . D4 .', 16)].join(' ') },
      { wave: 'triangle', vol: 0.18, notes: 'G2:16 A2:16 G2:16 D2:16 E2:16 A2:16 D2:16 G2:16' },
      { wave: 'noise', vol: 0.014, notes: rep('h:3 .:13', 8) },
    ],
  },

  // Galehook Cliffs — "Above the Weather": long held notes over a running bass, in A mixolydian.
  galehook_cliffs: {
    bpm: 126, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.115, notes: [
        'A4:6 C#5:2 E5:8 | D5:4 C#5:4 B4:8 | G4:6 B4:2 D5:8 | C#5:4 B4:4 A4:8',
        'A4:4 E5:4 A5:8 | G5:4 F#5:4 D5:8 | B4:4 D5:4 G5:6 F#5:2 | E5:12 .:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.045, notes: ['A4 C#5 E5 C#5', 'B4 D5 G5 D5', 'G4 B4 D5 B4', 'A4 C#5 E5 C#5', 'A4 C#5 E5 C#5', 'A4 D5 F#5 D5', 'G4 B4 D5 B4', 'A4 B4 E5 B4'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.22, notes: ['A2 E3', 'G2 D3', 'G2 D3', 'A2 E3', 'A2 E3', 'D3 A2', 'G2 D3', 'E2 B2'].map((bar) => { const [a, z] = bar.split(' '); return `${a}:2 ${a}:2 ${z}:2 ${a}:2 ${a}:2 ${z}:2 ${a}:2 ${z}:2`; }).join(' ') },
      { wave: 'noise', vol: 0.04, notes: rep('k:4 h:2 h:2 s:4 h:2 h:2', 8) },
    ],
  },

  // Palefrost — "What Was Her Name": a sparse waltz in D minor that keeps losing the end of its line.
  palefrost: {
    bpm: 92, stepsPerBeat: 2, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.11, notes: [
        'A4:2 D5:2 F5:2 | E5:4 D5:2 | C5:2 A4:4 | .:6 | A4:2 D5:2 F5:2 | G5:4 E5:2 | F5:6 | .:6',
        'Bb4:2 D5:2 A5:2 | G5:4 F5:2 | E5:2 C5:4 | .:6 | A4:2 D5:2 F5:2 | E5:4 .:2 | .:6 | D5:6',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: ['F4 A4', 'E4 A4', 'F4 A4', 'E4 G4', 'F4 A4', 'E4 G4', 'F4 C5', 'F4 A4', 'F4 Bb4', 'G4 Bb4', 'E4 G4', 'E4 C#5', 'F4 A4', 'E4 A4', 'D4 Bb4', 'F4 A4'].map((bar) => { const [a, z] = bar.split(' '); return `.:2 ${a}:2 ${z}:2`; }).join(' ') },
      { wave: 'triangle', vol: 0.2, notes: ['D3', 'A2', 'F2', 'C3', 'D3', 'C3', 'F2', 'F2', 'Bb2', 'G2', 'C3', 'A2', 'D3', 'A2', 'Bb2', 'D3'].map((n) => `${n}:4 .:2`).join(' ') },
    ],
  },

  // Palefrost at night — "A Little Lighter": the same waltz with only the ends of the lines left.
  palefrost_night: {
    bpm: 66, stepsPerBeat: 2, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.08, notes: '.:6 | E5:4 D5:2 | C5:6 | .:6 | .:6 | G5:4 E5:2 | F5:6 | .:6 | .:6 | G5:4 F5:2 | E5:6 | .:6 | .:6 | .:6 | .:6 | D5:6' },
      { wave: 'pulse25', vol: 0.024, notes: ['D4 A4 F4', 'A3 E4 C4', 'F3 C4 A3', 'C4 G4 E4', 'D4 A4 F4', 'C4 G4 E4', 'F3 C4 A3', 'F3 C4 A3', 'Bb3 F4 D4', 'G3 D4 Bb3', 'C4 G4 E4', 'A3 E4 C#4', 'D4 A4 F4', 'A3 E4 C4', 'Bb3 F4 D4', 'D4 A4 F4'].map((n) => arp(n, 6)).join(' ') },
      { wave: 'triangle', vol: 0.17, notes: 'D3:12 F2:12 D3:12 F2:12 Bb2:12 C3:12 D3:12 Bb2:6 D3:6' },
    ],
  },

  // The Snowfields — "Nobody's Footprints": wide, slow leaps over soft bells, in F lydian.
  snowfields: {
    bpm: 104, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.1, notes: [
        'C5:6 F5:2 A5:8 | G5:6 E5:2 C5:8 | D5:4 F5:4 B4:8 | C5:12 .:4',
        'C5:6 F5:2 C6:8 | B5:4 A5:4 G5:8 | A5:4 F5:4 D5:6 E5:2 | F5:12 .:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.045, notes: ['F4 A4 C5 E5', 'C4 G4 B4 E5', 'G4 B4 D5 F5', 'F4 A4 C5 G4', 'F4 A4 C5 E5', 'G4 B4 D5 G5', 'D4 F4 A4 C5', 'F4 A4 C5 A4'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.2, notes: 'F2:12 C3:4 C3:12 G2:4 G2:12 D3:4 F2:12 C3:4 F2:12 A2:4 G2:12 B2:4 D3:12 A2:4 F2:12 C3:4' },
      { wave: 'noise', vol: 0.02, notes: rep('h:4 .:4 h:2 h:2 .:4', 8) },
    ],
  },

  // The Echo-Rooms — "Three Notes and a Pause": the tune stops where the fourth note should be, until the very end.
  echo_rooms: {
    bpm: 84, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.17, notes: 'A4:4 C5:4 B4:8 | .:16 | A4:4 C5:4 B4:8 | .:16 | C5:4 E5:4 D5:8 | .:16 | A4:4 C5:4 B4:4 E4:12 | .:8' },
      { wave: 'pulse12', vol: 0.03, notes: '.:16 | A5:2 C6:2 B5:4 .:8 | .:16 | A5:2 C6:2 B5:4 .:8 | .:16 | C6:2 E6:2 D6:4 .:8 | .:16 | .:8 E5:8' },
      { wave: 'triangle', vol: 0.12, notes: 'A2:16 E2:16 F2:16 E2:16 A2:16 D2:16 F2:16 E2:16' },
    ],
  },

  // The Sea Road — "The Long Way Over": the humming tune from the ice, walked instead of sung, and still short of its end.
  sea_road: {
    bpm: 84, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.1, notes: 'A4:4 C5:4 B4:8 | E4:12 .:4 | G4:4 B4:4 A4:8 | .:16 | A4:4 C5:4 E5:8 | D5:4 C5:4 B4:8 | C5:4 D5:4 A4:8 | .:16' },
      { wave: 'pulse12', vol: 0.045, notes: ['A3 E4 A4 C5', 'E4 G4 B4 G4', 'F3 C4 F4 A4', 'F3 C4 A4 F4', 'A3 E4 A4 C5', 'G3 D4 G4 B4', 'D4 F4 A4 F4', 'E4 G4 B4 G4'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.19, notes: 'A2:12 E2:4 E2:16 F2:12 C3:4 F2:16 A2:12 E2:4 G2:16 D3:12 A2:4 E2:16' },
      { wave: 'noise', vol: 0.02, notes: rep('h:4 .:4 h:2 .:6', 8) },
    ],
  },

  // The Sea Road at night — "Hard as a Plate": wide steps with a lot of dark between them.
  sea_road_night: {
    bpm: 66, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.15, notes: 'E5:4 .:4 C5:8 | .:16 | D5:4 .:4 B4:8 | .:16 | C5:4 E5:4 A5:8 | G5:8 E5:8 | D5:4 C5:4 B4:8 | .:16' },
      { wave: 'pulse12', vol: 0.03, notes: ['A3 E4 C5 E4', 'A3 E4 B4 E4', 'G3 D4 B4 D4', 'G3 D4 A4 D4', 'F3 C4 A4 C4', 'C4 E4 G4 E4', 'D4 F4 A4 F4', 'E3 B3 G4 B3'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.15, notes: 'A2:32 G2:32 F2:16 C3:16 D3:16 E2:16' },
    ],
  },

  // The Unlit Lighthouse — "Hundred-Year Dark": the lullaby's first notes, far apart, over a bass that climbs like stairs.
  lighthouse: {
    bpm: 72, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.16, notes: 'A4:4 C5:4 B4:8 | .:16 | A4:4 C5:4 E5:8 | .:16 | F5:6 E5:2 C5:8 | .:16 | D5:4 C5:4 B4:8 | .:16' },
      { wave: 'pulse12', vol: 0.03, notes: ['A3 E4 A4 B4', 'A3 E4 C5 B4', 'F3 C4 A4 C5', 'F3 C4 G4 A4', 'D3 A3 F4 A4', 'D3 A3 E4 F4', 'E3 B3 E4 G#4', 'E3 B3 D4 E4'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.15, notes: 'A2:8 B2:8 C3:8 E3:8 F2:8 G2:8 A2:8 C3:8 D2:8 E2:8 F2:8 A2:8 E2:8 G#2:8 B2:16' },
      { wave: 'noise', vol: 0.012, notes: rep('h:1 .:15', 8) },
    ],
  },

  // The last echo — "The Big Light Goes Round": the humming tune with all its notes, and the words left out.
  lullaby: {
    bpm: 72, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.17, notes: 'A4:4 C5:4 B4:4 E4:4 | G4:4 A4:12 | C5:4 E5:4 D5:4 G4:4 | B4:4 C5:12 | A4:4 C5:4 F5:4 E5:4 | D5:4 C5:4 B4:8 | A4:4 C5:4 B4:4 E4:4 | G4:4 A4:12' },
      { wave: 'pulse12', vol: 0.03, notes: '.:8 E5:8 | .:8 E5:8 | .:8 G5:8 | .:8 G5:8 | .:8 A5:8 | .:8 G5:8 | .:8 E5:8 | .:8 A5:8' },
      { wave: 'triangle', vol: 0.12, notes: 'A2:16 F2:16 G2:16 C3:16 F2:16 E2:16 A2:16 A2:16' },
    ],
  },

  // The lamp room — "Goodnight, Little Goose": the lullaby a fifth down and slower, and one bell that waits for an answer.
  crown: {
    bpm: 60, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.17, notes: 'D4:4 F4:4 E4:4 A3:4 | C4:4 D4:12 | F4:4 A4:4 G4:4 C4:4 | E4:4 F4:12 | D4:4 F4:4 A#4:4 A4:4 | G4:4 F4:4 E4:8 | D4:4 F4:4 E4:4 A3:4 | C4:4 D4:12' },
      { wave: 'pulse12', vol: 0.035, notes: '.:12 A5:4 | .:16 | .:12 C6:4 | .:16 | .:12 D6:4 | .:16 | .:12 A5:4 | .:16' },
      { wave: 'triangle', vol: 0.13, notes: 'D3:16 A#2:16 C3:16 F2:16 A#2:16 A2:16 D3:16 D2:16' },
    ],
  },

  // The epilogues — "The Big Light, Going Round": the lullaby at last in a major key, in no hurry.
  epilogue: {
    bpm: 80, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.18, notes: 'E5:4 G5:4 F#5:4 B4:4 | D5:4 E5:12 | G5:4 B5:4 A5:4 D5:4 | F#5:4 G5:12 | E5:4 G5:4 C6:4 B5:4 | A5:4 G5:4 F#5:8 | E5:4 F#5:4 G5:4 D5:4 | A4:4 G4:12' },
      { wave: 'pulse12', vol: 0.035, notes: ['G4 B4 D5 G5', 'C4 E4 G4 C5', 'G4 B4 D5 G5', 'E4 G4 B4 E5', 'C4 E4 G4 C5', 'D4 F#4 A4 D5', 'C4 E4 G4 C5', 'G4 B4 D5 G5'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.15, notes: 'G2:16 C3:16 G2:16 E3:16 C3:16 D3:16 C3:16 G2:16' },
    ],
  },

  // The Low Well — "What the Water Kept": the tune of the Market, slowly, from very far down.
  low_well: {
    bpm: 60, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'triangle', vol: 0.16, notes: 'A4:4 C5:4 E5:8 | G5:4 E5:12 | F#5:4 E5:4 D5:4 C5:4 | A4:16 | B4:4 D5:4 G5:8 | E5:4 D5:4 B4:8 | C5:4 B4:4 G#4:8 | A4:12 .:4' },
      { wave: 'pulse12', vol: 0.025, notes: ['A3 . E4 . C4 . E4 .', 'C4 . G4 . E4 . G4 .', 'D4 . A4 . F#4 . A4 .', 'A3 . E4 . C4 . E4 .', 'G3 . D4 . B3 . D4 .', 'E4 . B4 . G4 . B4 .', 'E3 . B3 . G#3 . B3 .', 'A3 . E4 . C4 . E4 .'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.2, notes: 'A2:16 C3:16 D3:16 A2:16 G2:16 E2:16 E2:16 A2:16' },
    ],
  },

  // The only ones of their kind — "There Is Only One": wide steps over a steady walk, more awe than danger.
  legend: {
    bpm: 132, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse50', vol: 0.1, notes: [
        'D4:4 A4:4 D5:6 E5:2 | F5:8 E5:4 C5:4', 'A#4:4 D5:4 F5:6 G5:2 | A5:12 .:4',
        'D5:4 F5:4 A5:6 G5:2 | F5:4 E5:4 C5:8', 'A#4:4 G4:4 D5:4 C#5:4 | D5:12 .:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.045, notes: ['D4 A4 D5 F5', 'F4 A4 C5 F5', 'A#3 F4 A#4 D5', 'A3 E4 A4 C#5', 'D4 F4 A4 D5', 'C4 E4 G4 C5', 'G3 D4 G4 A#4', 'D4 A4 D5 F5'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.24, notes: ['D2', 'F2', 'A#1', 'A1', 'D2', 'C2', 'G1', 'D2'].map((n) => rep(`${n}:4 ${n}:2 ${n}:2`, 2)).join(' ') },
      { wave: 'noise', vol: 0.06, notes: rep('k:4 h:2 h:2 s:4 h:2 h:2', 8) },
    ],
  },

  // The last battle — "Five Lamps": the lullaby at a run, over a bass that will not let it stop.
  last_battle: {
    bpm: 156, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse50', vol: 0.11, notes: [
        'A4:4 C5:4 B4:4 E4:4 | G4:4 A4:6 E5:2 D5:4', 'C5:4 E5:4 D5:4 G4:4 | B4:4 C5:6 G5:2 E5:4',
        'A4:4 C5:4 F5:4 E5:4 | D5:4 C5:4 B4:4 G#4:4', 'A4:4 C5:4 B4:4 E5:4 | G5:4 A5:12',
        'F5:6 E5:2 C5:4 A4:4 | G5:6 F5:2 D5:4 B4:4', 'E5:4 A5:4 G5:4 E5:4 | F5:4 E5:4 C5:8',
        'D5:4 F5:4 A5:4 F5:4 | E5:4 C5:4 A4:8', 'B4:4 D5:4 G#5:4 B5:4 | A5:8 E5:4 B4:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: ['A3 E4 A4 C5', 'A3 E4 G4 C5', 'C4 E4 G4 C5', 'C4 E4 G4 B4', 'F3 C4 F4 A4', 'E3 B3 E4 G#4', 'A3 E4 A4 C5', 'A3 E4 A4 C5', 'F3 C4 F4 A4', 'G3 D4 G4 B4', 'A3 E4 A4 C5', 'F3 C4 F4 A4', 'D3 A3 D4 F4', 'A3 E4 A4 C5', 'E3 B3 D4 G#4', 'A3 E4 A4 C5'].map((n) => arp(n, 16)).join(' ') },
      { wave: 'triangle', vol: 0.25, notes: ['A2', 'A2', 'C3', 'C3', 'F2', 'E2', 'A2', 'A2', 'F2', 'G2', 'A2', 'F2', 'D2', 'A2', 'E2', 'A2'].map((n) => rep(`${n}:3 ${n}:1 ${n}:2 .:2`, 2)).join(' ') },
      { wave: 'noise', vol: 0.07, notes: rep('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1', 16) },
    ],
  },

  // Houses — "Hearthside": slow and warm, F major.
  home: {
    bpm: 84, stepsPerBeat: 2, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.13, notes: 'A4:3 G4:1 F4:2 C5:2 | G4:4 E4:4 | F4:2 A4:2 D5:3 C5:1 | Bb4:6 .:2 | A4:3 Bb4:1 C5:2 F5:2 | E5:3 D5:1 C5:4 | D5:2 C5:2 Bb4:2 G4:2 | C5:6 .:2' },
      { wave: 'triangle', vol: 0.2, notes: 'F2:4 C3:4 E2:4 C3:4 D2:4 A2:4 Bb2:4 F2:4 F2:4 C3:4 C2:4 G2:4 Bb2:4 D3:4 C3:4 E3:4' },
      { wave: 'pulse25', vol: 0.04, notes: [arp('F4 A4 C5', 8), arp('E4 G4 C5', 8), arp('D4 F4 A4', 8), arp('D4 F4 Bb4', 8), arp('F4 A4 C5', 8), arp('E4 G4 C5', 8), arp('D4 G4 Bb4', 8), arp('E4 G4 C5', 8)].join(' ') },
    ],
  },

  // Title — "Hundred-Year Dark": A minor, melancholy.
  title: {
    bpm: 72, stepsPerBeat: 2, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.13, notes: 'E5:4 C5:2 A4:2 | F5:4 E5:2 C5:2 | E5:3 D5:1 C5:2 G4:2 | B4:8 | A4:4 C5:2 E5:2 | F5:3 E5:1 D5:2 C5:2 | G5:4 E5:2 D5:2 | E5:8' },
      { wave: 'pulse12', vol: 0.05, notes: [arp('A3 E4 A4 C5', 8), arp('F3 C4 F4 A4', 8), arp('C4 G4 C5 E5', 8), arp('G3 D4 G4 B4', 8), arp('A3 E4 A4 C5', 8), arp('F3 C4 F4 A4', 8), arp('C4 G4 C5 E5', 8), arp('E3 B3 E4 G#4', 8)].join(' ') },
      { wave: 'triangle', vol: 0.2, notes: 'A2:8 F2:8 C3:8 G2:8 A2:8 F2:8 C3:8 E2:8' },
    ],
  },

  // Wild battle — "Spark & Scuffle".
  battle: {
    bpm: 150, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.13, notes: [
        'A4:2 C5:2 E5:2 A5:2 G5:2 E5:2 C5:2 D5:2 | E5:4 D5:2 C5:2 B4:4 G4:4',
        'F4:2 A4:2 C5:2 F5:2 E5:2 C5:2 A4:2 C5:2 | D5:4 E5:2 F5:2 G5:4 B5:4',
        'A5:2 G5:2 E5:2 A5:2 G5:2 E5:2 C5:2 E5:2 | D5:2 C5:2 B4:2 C5:2 A4:8',
        'F5:4 E5:2 D5:2 C5:4 A4:4 | B4:2 C5:2 D5:2 E5:2 G#5:4 E5:4',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: [arp('A4 C5 E5', 32), arp('F4 A4 C5', 16), arp('G4 B4 D5', 16), arp('A4 C5 E5', 32), arp('F4 A4 C5', 16), arp('E4 G#4 B4', 16)].join(' ') },
      { wave: 'triangle', vol: 0.24, notes: [rep('A2:2 A3:2', 8), rep('F2:2 F3:2', 4), rep('G2:2 G3:2', 4), rep('A2:2 A3:2', 8), rep('F2:2 F3:2', 4), rep('E2:2 E3:2', 4)].join(' ') },
      { wave: 'noise', vol: 0.06, notes: rep('k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2', 8) },
    ],
  },

  // Trainer battle — "Lanterns Up!".
  trainer: {
    bpm: 158, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse50', vol: 0.11, notes: [
        'D5:3 D5:1 F5:2 A5:2 G5:4 F5:2 E5:2 | F5:4 D5:4 A4:8',
        'Bb4:3 Bb4:1 D5:2 F5:2 E5:4 D5:2 C5:2 | D5:4 E5:4 C#5:8',
        'D5:3 D5:1 F5:2 A5:2 C6:4 Bb5:2 A5:2 | G5:4 F5:2 E5:2 F5:8',
        'Bb5:4 A5:2 G5:2 F5:4 E5:4 | D5:2 E5:2 F5:2 G5:2 A5:8',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: [arp('D4 F4 A4 D5', 32), arp('Bb3 D4 F4 Bb4', 16), arp('A3 C#4 E4 A4', 16), arp('D4 F4 A4 D5', 32), arp('Bb3 D4 F4 Bb4', 16), arp('A3 C#4 E4 A4', 16)].join(' ') },
      { wave: 'triangle', vol: 0.24, notes: [rep('D2:2 D3:2', 8), rep('Bb2:2 Bb3:2', 4), rep('A2:2 A3:2', 4), rep('D2:2 D3:2', 8), rep('Bb2:2 Bb3:2', 4), rep('A2:2 A3:2', 4)].join(' ') },
      { wave: 'noise', vol: 0.06, notes: rep('k:2 h:1 h:1 s:2 h:2 k:1 k:1 h:2 s:2 h:2', 8) },
    ],
  },

  // Tamsin — "Best of Three Hundred": bouncy and a bit silly.
  rival: {
    bpm: 164, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse25', vol: 0.13, notes: [
        'C5:2 E5:2 G5:2 E5:1 F5:1 G5:4 .:2 C6:2 | A5:2 G5:2 E5:2 C5:2 D5:4 .:4',
        'F5:2 E5:2 D5:2 C5:2 A4:4 C5:2 D5:2 | G5:2 F#5:2 G5:2 A5:2 B5:4 G5:4',
        'C6:2 B5:2 A5:2 G5:2 E5:4 G5:4 | F5:2 E5:2 D#5:2 E5:2 A5:8',
        'F5:2 A5:2 G5:2 F5:2 E5:2 D5:2 C5:2 B4:2 | C5:4 G4:4 C5:8',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: [rep('. E4 G4 . C5 . G4 .', 2), rep('. E4 A4 . C5 . A4 .', 2), rep('. F4 A4 . C5 . A4 .', 2), rep('. F4 G4 . B4 . G4 .', 2), rep('. E4 G4 . C5 . G4 .', 2), rep('. F4 A4 . C5 . A4 .', 2), rep('. F4 A4 . D5 . A4 .', 2), rep('. E4 G4 . C5 . G4 .', 2)].join(' ') },
      { wave: 'triangle', vol: 0.24, notes: 'C3:4 G2:4 C3:4 G2:4 A2:4 E2:4 A2:4 E2:4 F2:4 C3:4 F2:4 C3:4 G2:4 D3:4 G2:4 B2:4 C3:4 G2:4 E2:4 G2:4 F2:4 C3:4 F#2:4 A2:4 F2:4 A2:4 G2:4 B2:4 C3:4 G2:4 C3:8' },
      { wave: 'noise', vol: 0.06, notes: rep('k:2 h:2 s:2 h:2', 16) },
    ],
  },

  // Wardens — "Hold Your Ground": a heavy march that climbs a little higher each time.
  warden: {
    bpm: 148, stepsPerBeat: 4, loop: true,
    tracks: [
      { wave: 'pulse50', vol: 0.11, notes: [
        'E4:4 G4:2 B4:2 E5:6 D5:2 | C5:4 B4:4 G4:8',
        'E4:4 G4:2 B4:2 E5:4 F#5:4 | G5:4 F#5:2 E5:2 B4:8',
        'C5:4 E5:2 G5:2 A5:6 G5:2 | F#5:4 D5:4 A4:4 D5:4',
        'G5:4 F#5:2 E5:2 D#5:4 F#5:4 | E5:6 B4:2 E5:8',
      ].join(' ') },
      { wave: 'pulse12', vol: 0.05, notes: [arp('E3 B3 E4 G4', 16), arp('C3 G3 C4 E4', 16), arp('E3 B3 E4 G4', 16), arp('G3 B3 D4 G4', 16), arp('A3 C4 E4 A4', 16), arp('D3 A3 D4 F#4', 16), arp('B3 D#4 F#4 B4', 16), arp('E3 B3 E4 G4', 16)].join(' ') },
      { wave: 'triangle', vol: 0.25, notes: ['E2', 'C2', 'E2', 'G2', 'A2', 'D2', 'B1', 'E2'].map((n) => rep(`${n}:3 ${n}:1 ${n}:2 .:2`, 2)).join(' ') },
      { wave: 'noise', vol: 0.07, notes: rep('k:2 .:2 s:2 h:2 k:2 k:2 s:2 h:1 h:1', 8) },
    ],
  },

  // The Hush — "Soft Voices": whole-tone, hushed.
  hush: {
    bpm: 66, stepsPerBeat: 2, loop: true,
    tracks: [
      { wave: 'pulse12', vol: 0.1, notes: 'E5:4 D5:2 C5:2 | A#4:6 .:2 | G#4:2 A#4:2 C5:4 | D5:8 | E5:2 F#5:2 E5:2 D5:2 | C5:6 .:2 | A#4:3 C5:1 D5:4 | G#4:8' },
      { wave: 'triangle', vol: 0.2, notes: 'C3:16 A#2:16 G#2:16 C3:16' },
      { wave: 'pulse25', vol: 0.03, notes: [arp('C4 E4 G#4', 16), arp('A#3 D4 F#4', 16), arp('G#3 C4 E4', 16), arp('C4 E4 G#4', 16)].join(' ') },
    ],
  },

  // Jingles (no loop)
  victory: {
    bpm: 150, stepsPerBeat: 4, loop: false,
    tracks: [
      { wave: 'pulse25', vol: 0.15, notes: 'C5:2 E5:2 G5:2 C6:6 .:2 A5:2 B5:2 C6:2 D6:2 E6:8 .:4' },
      { wave: 'pulse12', vol: 0.07, notes: 'E4:2 G4:2 C5:2 E5:6 .:2 F4:2 G4:2 A4:2 B4:2 C5:8 .:4' },
      { wave: 'triangle', vol: 0.22, notes: 'C3:12 .:2 F2:4 G2:4 C3:8 .:4' },
    ],
  },
  evolve: {
    bpm: 120, stepsPerBeat: 4, loop: false,
    tracks: [
      { wave: 'pulse25', vol: 0.14, notes: 'G4:2 C5:2 E5:2 G5:2 A5:2 G5:2 E5:2 C5:2 D5:4 G5:4 C6:12 .:4' },
      { wave: 'triangle', vol: 0.22, notes: 'C3:8 F2:8 G2:8 C3:12 .:4' },
    ],
  },
  chapter: {
    bpm: 96, stepsPerBeat: 4, loop: false,
    tracks: [
      { wave: 'pulse25', vol: 0.13, notes: 'A4:4 C5:4 E5:4 D5:2 E5:2 G5:8 E5:8 .:4' },
      { wave: 'pulse12', vol: 0.06, notes: 'E4:4 A4:4 C5:4 B4:4 D5:8 C5:8 .:4' },
      { wave: 'triangle', vol: 0.22, notes: 'A2:8 F2:8 G2:8 C3:8 .:4' },
    ],
  },
};
