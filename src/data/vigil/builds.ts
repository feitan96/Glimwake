import type { BuildData, BuildId } from './schema';

export const BUILD_LIST: BuildData[] = [
  { id: 'wall', name: 'Wall', cost: 12, hp: 150, description: 'Blocks the way. One Back Glim can stand on top: more range, and hard to reach.',
    tip: 'Close every way with walls and the Dims break through one of them.' },
  { id: 'brazier', name: 'Brazier', cost: 35, hp: 110, description: 'Singes Dims nearby and leaves an Ember Echo on them.',
    tip: 'Gale and Frost Glims beside it react with its Echo all night.',
    pulse: { type: 'ember', power: 16, range: 1.9, every: 2.4 } },
  { id: 'bellows', name: 'Bellows', cost: 40, hp: 110, description: 'Blows Dims back and leaves a Gale Echo. Next to a Brazier it makes Firewhirls.',
    tip: 'Holds Dims longer where your Back Glims can hit them.',
    pulse: { type: 'gale', power: 16, range: 1.9, every: 3.2, push: 0.7 } },
  { id: 'hearth', name: 'Hearth', cost: 35, hp: 110, description: 'Warms Glims nearby, and they get HP back.',
    tip: 'Best right behind your Front Glims.',
    aura: { heal: 0.05, range: 2.4, every: 2 } },
];

export const BUILDS = Object.fromEntries(BUILD_LIST.map((b) => [b.id, b])) as Record<BuildId, BuildData>;
