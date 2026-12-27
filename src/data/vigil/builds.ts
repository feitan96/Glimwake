import type { BuildData, BuildId } from './schema';

export const BUILD_LIST: BuildData[] = [
  { id: 'wall', name: 'Wall', cost: 12, hp: 150, description: 'Blocks the way. One Back Glim can stand on top: more range, and hard to reach.' },
  { id: 'brazier', name: 'Brazier', cost: 35, hp: 110, description: 'Singes Dims nearby and leaves an Ember Echo on them.',
    pulse: { type: 'ember', power: 16, range: 1.9, every: 2.4 } },
  { id: 'bellows', name: 'Bellows', cost: 40, hp: 110, description: 'Blows Dims back and leaves a Gale Echo. Next to a Brazier it makes Firewhirls.',
    pulse: { type: 'gale', power: 16, range: 1.9, every: 3.2, push: 0.7 } },
];

export const BUILDS = Object.fromEntries(BUILD_LIST.map((b) => [b.id, b])) as Record<BuildId, BuildData>;
