import type { ItemData, ItemPocket } from './schema';

/** Bag pockets, in the order they are shown. */
export const POCKETS: Array<{ id: ItemPocket; name: string; empty: string }> = [
  { id: 'heal', name: 'Healing', empty: 'Salves and other cures go here. Shops sell them.' },
  { id: 'battle', name: 'Battle', empty: 'Things that help in the middle of a battle go here.' },
  { id: 'lantern', name: 'Lanterns', empty: 'Lanterns for bonding with wild Glims go here.' },
  { id: 'key', name: 'Key items', empty: 'Keepsakes and quest items go here.' },
];

export const ITEM_LIST: ItemData[] = [
  { id: 'salve', name: 'Salve', pocket: 'heal', price: 200, description: 'Heals 25 HP.', use: { kind: 'heal', amount: 25 }, usableInBattle: true, usableInField: true },
  { id: 'big_salve', name: 'Big Salve', pocket: 'heal', price: 600, description: 'Heals 70 HP.', use: { kind: 'heal', amount: 70 }, usableInBattle: true, usableInField: true },
  { id: 'summit_salve', name: 'Summit Salve', pocket: 'heal', price: 1100, description: 'Climbers swear by it. Heals 140 HP.', use: { kind: 'heal', amount: 140 }, usableInBattle: true, usableInField: true },
  { id: 'hot_cocoa', name: 'Hot Cocoa', pocket: 'heal', price: 1800, description: 'Heals all HP and cures any status condition. Palefrost runs on it.', use: { kind: 'healFull' }, usableInBattle: true, usableInField: true },
  { id: 'clear_tea', name: 'Clear Tea', pocket: 'heal', price: 250, description: 'Cures any status condition in battle.', use: { kind: 'cure' }, usableInBattle: true },
  { id: 'stamina_tonic', name: 'Stamina Tonic', pocket: 'battle', price: 300, description: 'Restores 6 Stamina in battle.', use: { kind: 'stamina', amount: 6 }, usableInBattle: true },
  { id: 'forge_tonic', name: 'Forge Tonic', pocket: 'battle', price: 550, description: 'A fiery miners\' drink. Restores 12 Stamina in battle.', use: { kind: 'stamina', amount: 12 }, usableInBattle: true },
  { id: 'rekindle', name: 'Rekindle', pocket: 'heal', price: 1000, description: 'Revives a fainted Glim with half its HP.', use: { kind: 'revive', fraction: 0.5 }, usableInBattle: true, usableInField: true },
  { id: 'tin_lantern', name: 'Tin Lantern', pocket: 'lantern', price: 150, description: 'A basic lantern for bonding with wild Glims.', use: { kind: 'lantern', multiplier: 1 }, usableInBattle: true },
  { id: 'brass_lantern', name: 'Brass Lantern', pocket: 'lantern', price: 500, description: 'A warm brass lantern. Bonding is 1.5x as likely.', use: { kind: 'lantern', multiplier: 1.5 }, usableInBattle: true },
  { id: 'silver_lantern', name: 'Silver Lantern', pocket: 'lantern', price: 1000, description: 'A bright silver lantern from the Drowned Market. Bonding is twice as likely.', use: { kind: 'lantern', multiplier: 2 }, usableInBattle: true },
  { id: 'starglass_lantern', name: 'Starglass Lantern', pocket: 'lantern', price: 0, description: 'Made from the glass of the great lighthouse. Bonding is 3.5x as likely. There are only three.', use: { kind: 'lantern', multiplier: 3.5 }, usableInBattle: true },
  { id: 'lucky_float', name: 'Lucky Float', pocket: 'key', price: 0, description: "Fisher Dunn's lucky float. Painted with a smiling fish." },
  { id: 'lamplighter_badge', name: 'Lamplighter Pin', pocket: 'key', price: 0, description: 'A brass pin shaped like a flame. Proof you are a Lamplighter.' },
  { id: 'glowing_page', name: 'Glowing Page', pocket: 'key', price: 0, description: "A page of an old newspaper. It soaked up the lighthouse's light and shines after dark." },
  { id: 'hearth_coal', name: 'Hearth Coal', pocket: 'key', price: 2000, description: 'A coal that never goes cold. Teakit would love one.', use: { kind: 'evolve' } },
  { id: 'old_bellows', name: 'Old Bellows', pocket: 'key', price: 0, description: 'Leather bellows from the old foundry. They still wheeze in tune.' },
  { id: 'bell_clapper', name: 'Bell Clapper', pocket: 'key', price: 0, description: 'A heavy brass clapper. It has been waiting a long time to hit something.' },
  { id: 'song_shell', name: 'Song Shell', pocket: 'key', price: 2000, description: 'Hold it to your ear and somebody sings. Snailor would love one.', use: { kind: 'evolve' } },
  { id: 'old_compass', name: 'Old Compass', pocket: 'key', price: 2000, description: 'It does not point north. It points home. Shroudsail would love one.', use: { kind: 'evolve' } },
  { id: 'lost_ledger', name: 'Lost Ledger', pocket: 'key', price: 0, description: "Ysolde's first ledger, a little damp. Every page is somebody's promise." },
  { id: 'lidless_kettle', name: 'Kettle (No Lid)', pocket: 'key', price: 0, description: 'One of eleven. Bibi says it is worth more than it looks. It would have to be.' },
  { id: 'mended_net', name: 'Mended Net', pocket: 'key', price: 0, description: "A small, strong net from Ama. All the right holes are in it." },
  { id: 'striped_scarf', name: 'Striped Scarf', pocket: 'key', price: 0, description: 'Hand-knitted, with one dropped stitch. Somebody folded it very neatly.' },
  { id: 'storm_feather', name: 'Storm Feather', pocket: 'key', price: 0, description: 'A stiff grey feather that always leans the way the wind is about to blow.' },
  { id: 'name_tag', name: 'Name Tag', pocket: 'key', price: 0, description: 'A paper tag on red string, with your name on it in big careful letters. Just in case.' },
  { id: 'last_letter', name: 'Last Letter', pocket: 'key', price: 0, description: 'A sealed letter for Greta, frozen at one corner. It has been on its way for a very long time.' },
  { id: 'ferry_ticket', name: 'Ferry Ticket', pocket: 'key', price: 0, description: 'A brass ticket, good both ways, for life. The ferry waits at Wickham pier.' },
];

export const ITEMS: Record<string, ItemData> = Object.fromEntries(ITEM_LIST.map((i) => [i.id, i]));
