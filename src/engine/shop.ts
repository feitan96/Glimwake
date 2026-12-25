// Buying and selling.
import { ITEM_LIST, ITEMS } from '../data/items';
import type { Cond } from '../data/mapSchema';
import type { ShopData } from '../data/shops';
import { addItem, isInfinite, itemCount, removeItem, type GameState } from './state';

export const MAX_PER_SALE = 99;

const seenFlag = (shop: ShopData, item: string) => `stock_${shop.id}_${item}`;

/** Items on the shelf now. `isNew` marks late arrivals the player has not looked at yet. */
export function shopStock(s: GameState, shop: ShopData, check: (c?: Cond) => boolean): Array<{ item: string; isNew: boolean }> {
  return shop.stock.filter((e) => check(e.cond)).map((e) => ({ item: e.item, isNew: !!e.cond && !s.flags[seenFlag(shop, e.item)] }));
}

export function markStockSeen(s: GameState, shop: ShopData, item: string): void {
  s.flags[seenFlag(shop, item)] = true;
}

/** Endless items and keepsakes are bought at most once. */
export function ownsForGood(s: GameState, item: string): boolean {
  return itemCount(s, item) > 0 && (isInfinite(s, item) || ITEMS[item].pocket === 'key');
}

export function maxBuy(s: GameState, item: string): number {
  if (ownsForGood(s, item)) return 0;
  const once = isInfinite(s, item) || ITEMS[item].pocket === 'key';
  return Math.min(once ? 1 : MAX_PER_SALE, Math.floor(s.money / ITEMS[item].price));
}

export function buyItem(s: GameState, item: string, n: number): boolean {
  if (n < 1 || n > maxBuy(s, item)) return false;
  s.money -= n * ITEMS[item].price;
  addItem(s, item, n);
  return true;
}

export const sellPrice = (item: string): number => Math.floor(ITEMS[item].price / 2);

/** Everything in the bag that a shop will take. */
export function sellable(s: GameState): string[] {
  return ITEM_LIST.filter((i) => (s.bag[i.id] ?? 0) > 0 && i.price > 0 && i.pocket !== 'key' && !isInfinite(s, i.id)).map((i) => i.id);
}

export function sellItem(s: GameState, item: string, n: number): boolean {
  if (n < 1 || !sellable(s).includes(item) || !removeItem(s, item, n)) return false;
  s.money += n * sellPrice(item);
  return true;
}
