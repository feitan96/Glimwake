import { describe, expect, it } from 'vitest';
import { ITEMS } from '../src/data/items';
import type { ShopData } from '../src/data/shops';
import { buyItem, markStockSeen, maxBuy, ownsForGood, sellable, sellItem, sellPrice, shopStock } from '../src/engine/shop';
import { newGameState, type GameState } from '../src/engine/state';

const setup = (over: Partial<GameState> = {}): GameState => ({ ...newGameState('T', 0), money: 1000, bag: {}, ...over });

describe('shop stock', () => {
  const shop: ShopData = { id: 'test', name: 'Test', stock: [{ item: 'salve' }, { item: 'big_salve', cond: { flag: 'open' } }] };

  it('grows with the story and marks a late arrival as new once', () => {
    const s = setup();
    const stock = () => shopStock(s, shop, (c) => !c || ('flag' in c && !!s.flags[c.flag]));
    expect(stock()).toEqual([{ item: 'salve', isNew: false }]);
    s.flags.open = true;
    expect(stock()[1]).toEqual({ item: 'big_salve', isNew: true });
    markStockSeen(s, shop, 'big_salve');
    expect(stock()[1].isNew).toBe(false);
  });
});

describe('buying', () => {
  it('takes the money and never goes below zero', () => {
    const s = setup({ money: ITEMS.salve.price * 2 + 1 });
    expect(maxBuy(s, 'salve')).toBe(2);
    expect(buyItem(s, 'salve', 3)).toBe(false);
    expect(buyItem(s, 'salve', 0)).toBe(false);
    expect(buyItem(s, 'salve', 2)).toBe(true);
    expect([s.money, s.bag.salve]).toEqual([1, 2]);
    expect(maxBuy(s, 'salve')).toBe(0);
  });

  it('sells endless lanterns at most once, but counts them on Hard', () => {
    const s = setup({ difficulty: 'normal' });
    expect(maxBuy(s, 'tin_lantern')).toBe(1);
    expect(buyItem(s, 'tin_lantern', 1)).toBe(true);
    expect(ownsForGood(s, 'tin_lantern')).toBe(true);
    expect(buyItem(s, 'tin_lantern', 1)).toBe(false);
    const hard = setup({ difficulty: 'hard', bag: { tin_lantern: 3 } });
    expect(ownsForGood(hard, 'tin_lantern')).toBe(false);
    expect(buyItem(hard, 'tin_lantern', 2)).toBe(true);
    expect(hard.bag.tin_lantern).toBe(5);
  });
});

describe('selling', () => {
  it('pays half and only for what is in the bag', () => {
    const s = setup({ money: 0, bag: { salve: 2 } });
    expect(sellItem(s, 'salve', 3)).toBe(false);
    expect(sellItem(s, 'salve', 2)).toBe(true);
    expect(s.money).toBe(2 * sellPrice('salve'));
    expect(sellPrice('salve')).toBe(ITEMS.salve.price / 2);
    expect(sellable(s)).toEqual([]);
  });

  it('refuses keepsakes and endless items', () => {
    const s = setup({ difficulty: 'normal', bag: { lucky_float: 1, tin_lantern: 3, salve: 1 } });
    expect(sellable(s)).toEqual(['salve']);
    expect(sellItem(s, 'lucky_float', 1)).toBe(false);
  });
});
