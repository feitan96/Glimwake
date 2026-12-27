import type { Cond } from './mapSchema';

export interface ShopData {
  id: string;
  name: string;
  /** Items with a condition join the shelf later and are marked as new once. */
  stock: Array<{ item: string; cond?: Cond }>;
}

export const SHOP_LIST: ShopData[] = [
  {
    id: 'nell', name: "Nell's Shop",
    stock: [
      { item: 'salve' }, { item: 'big_salve', cond: { flag: 'shrine_done' } }, { item: 'clear_tea' }, { item: 'stamina_tonic' },
      { item: 'rekindle' }, { item: 'tin_lantern' }, { item: 'brass_lantern' },
    ],
  },
  {
    id: 'hob', name: "Hob's Pack",
    stock: [
      { item: 'salve' }, { item: 'big_salve', cond: { flag: 'beat_twins' } }, { item: 'clear_tea' }, { item: 'stamina_tonic' },
      { item: 'rekindle', cond: { flag: 'shrine_done' } }, { item: 'tin_lantern' },
    ],
  },
  {
    id: 'marl', name: "Marl's Supplies",
    stock: [
      { item: 'salve' }, { item: 'big_salve' }, { item: 'clear_tea' }, { item: 'stamina_tonic' }, { item: 'forge_tonic' },
      { item: 'rekindle' }, { item: 'tin_lantern' }, { item: 'brass_lantern' }, { item: 'hearth_coal', cond: { quest: 'ash_bellows', done: true } },
    ],
  },
  {
    id: 'bibi', name: "Bibi's Stall",
    stock: [
      { item: 'salve' }, { item: 'big_salve' }, { item: 'clear_tea' }, { item: 'stamina_tonic' }, { item: 'forge_tonic' }, { item: 'rekindle' },
      { item: 'song_shell', cond: { quest: 'haggling', done: true } },
    ],
  },
  { id: 'lenna', name: "Lenna's Lanterns", stock: [{ item: 'tin_lantern' }, { item: 'brass_lantern' }, { item: 'silver_lantern' }, { item: 'old_compass', cond: { quest: 'lost_ledger', done: true } }] },
  {
    id: 'fenna', name: "Fenna's Kites",
    stock: [
      { item: 'big_salve' }, { item: 'summit_salve' }, { item: 'clear_tea' }, { item: 'stamina_tonic' }, { item: 'forge_tonic' }, { item: 'rekindle' },
      { item: 'brass_lantern' }, { item: 'silver_lantern' },
    ],
  },
  {
    id: 'mikkel', name: "Mikkel's",
    stock: [
      { item: 'big_salve' }, { item: 'summit_salve' }, { item: 'hot_cocoa' }, { item: 'clear_tea' }, { item: 'stamina_tonic' }, { item: 'forge_tonic' }, { item: 'rekindle' },
      { item: 'brass_lantern' }, { item: 'silver_lantern' },
    ],
  },
];

export const SHOPS: Record<string, ShopData> = Object.fromEntries(SHOP_LIST.map((s) => [s.id, s]));
