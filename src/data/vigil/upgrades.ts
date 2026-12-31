export type UpgradeId = 'footings' | 'coals' | 'oil' | 'wick';

/** What Brannoc's work adds to a night. */
export interface Boons {
  hp: number; // of structures, times this
  power: number; // of towers and Hearths, times this
  light: number; // more to begin with
  flames: number; // more on the fire
}

export interface UpgradeData {
  id: UpgradeId;
  name: string;
  description: string;
  /** Each level replaces the one before. */
  levels: Array<{ cost: number; text: string; boons: Partial<Boons> }>;
}

export const UPGRADE_LIST: UpgradeData[] = [
  { id: 'footings', name: 'Basalt footings', description: 'Everything you build stands on black stone and lasts longer.',
    levels: [{ cost: 6, text: 'Structures have 30% more HP.', boons: { hp: 1.3 } }, { cost: 12, text: 'Structures have 60% more HP.', boons: { hp: 1.6 } }] },
  { id: 'coals', name: 'Hotter coals', description: "Coal from the deepest shaft, for everything that burns or blows.",
    levels: [{ cost: 6, text: 'Towers hit and Hearths heal 25% more.', boons: { power: 1.25 } }, { cost: 12, text: 'Towers hit and Hearths heal 50% more.', boons: { power: 1.5 } }] },
  { id: 'oil', name: 'Lamp oil', description: 'A full can next to the anvil, before the first Dim is in sight.',
    levels: [{ cost: 5, text: 'Begin with 15 more light.', boons: { light: 15 } }, { cost: 10, text: 'Begin with 30 more light.', boons: { light: 30 } }] },
  { id: 'wick', name: 'Second wick', description: 'The fire of the Great Anvil gets one more flame to lose.',
    levels: [{ cost: 14, text: 'The fire has 11 flames.', boons: { flames: 1 } }] },
];

export const UPGRADES = Object.fromEntries(UPGRADE_LIST.map((u) => [u.id, u])) as Record<UpgradeId, UpgradeData>;
