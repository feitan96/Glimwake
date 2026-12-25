import { ITEMS } from '../data/items';
import { RAMPS, UI } from '../data/palette';
import { SHOPS } from '../data/shops';
import { buyItem, markStockSeen, MAX_PER_SALE, maxBuy, ownsForGood, sellable, sellItem, sellPrice, shopStock } from '../engine/shop';
import { countText, itemCount } from '../engine/state';
import { audio } from './audio';
import { live, page } from './screens';
import { check, session } from './session';
import { itemIcon } from './sprites';
import { SIDE_LEFT, SIDE_RIGHT, ui, W, type Box, type MenuItem } from './ui';

type Mode = 'buy' | 'sell';
const PANEL = { x: 250, y: 52, w: 222 };

export async function shopScreen(id: string): Promise<void> {
  const s = session.state;
  const shop = SHOPS[id];
  let mode: Mode = 'buy';
  const cursor: Record<Mode, number> = { buy: 0, sell: 0 };
  for (;;) {
    const buying: boolean = mode === 'buy';
    const stock = buying ? shopStock(s, shop, check) : sellable(s).map((item) => ({ item, isNew: false }));
    const b = page(shop.name, 'Z: Select   Left/Right: Buy or sell   X: Back');
    ui.text(b, W - 12, 7, `${s.money} @`, RAMPS.gold[1], 1);
    ui.tabs(b, 8, 28, 236, ['Buy', 'Sell'], buying ? 0 : 1);
    if (stock.length) ui.panel(b, PANEL.x, PANEL.y, PANEL.w, 116);
    else ui.para(b, 20, 64, 'You have nothing to sell.', 200, UI.textDim);
    const d = live(b);
    const pick = await ui.menu({
      x: 8, y: PANEL.y, w: 236, rowH: 18, rows: 10, parent: b, cursor: cursor[mode], frame: stock.length > 0, sideCloses: true, staysOpen: true, allowDisabled: true,
      items: stock.map(({ item, isNew }) => row(item, isNew, buying)),
      onMove: (i) => {
        d.removeAll(true);
        if (!stock[i]) return;
        cursor[mode] = i;
        detail(d, stock[i].item, buying);
        if (stock[i].isNew) markStockSeen(s, shop, stock[i].item);
      },
    });
    if (pick === SIDE_LEFT || pick === SIDE_RIGHT) mode = buying ? 'sell' : 'buy';
    else if (pick >= 0) await trade(b, stock[pick].item, buying);
    b.destroy();
    if (pick === -1) return;
  }
}

function row(item: string, isNew: boolean, buying: boolean): MenuItem {
  const s = session.state;
  const owned = buying && ownsForGood(s, item);
  return {
    label: ITEMS[item].name + (isNew ? '  New!' : ''),
    right: owned ? 'Owned' : `${buying ? ITEMS[item].price : sellPrice(item)} @`,
    icon: itemIcon(item),
    disabled: buying && maxBuy(s, item) < 1,
  };
}

/** Why an item cannot be bought right now, or '' if it can. */
function whyNot(item: string): string {
  const s = session.state;
  if (ownsForGood(s, item)) return 'You will never run out of these.';
  return maxBuy(s, item) < 1 ? `You need ${ITEMS[item].price - s.money} @ more.` : '';
}

function detail(b: Box, item: string, buying: boolean): void {
  const it = ITEMS[item];
  const icon = itemIcon(item);
  ui.image(b, PANEL.x + 12, PANEL.y + 10, icon.key, icon.frame).setScale(2);
  ui.text(b, PANEL.x + 54, PANEL.y + 14, it.name, UI.accent);
  ui.text(b, PANEL.x + 54, PANEL.y + 28, `In bag: ${countText(itemCount(session.state, item))}`, UI.textDim);
  ui.para(b, PANEL.x + 12, PANEL.y + 52, it.description, PANEL.w - 24);
  const why = buying ? whyNot(item) : '';
  if (why) ui.text(b, PANEL.x + 12, PANEL.y + 96, why, ownsForGood(session.state, item) ? UI.textDim : UI.hpLow);
}

async function trade(b: Box, item: string, buying: boolean): Promise<void> {
  const s = session.state;
  const why = buying ? whyNot(item) : '';
  if (why) {
    audio.sfx('deny');
    ui.toast(why);
    return;
  }
  const n = await askAmount(b, item, buying);
  if (!n) return;
  if (!(buying ? buyItem(s, item, n) : sellItem(s, item, n))) return;
  audio.sfx('coin');
  ui.toast(`${buying ? 'Bought' : 'Sold'} ${n} x ${ITEMS[item].name}`, itemIcon(item));
}

/** Lets the player choose how many. Returns 0 if they change their mind. */
async function askAmount(b: Box, item: string, buying: boolean): Promise<number> {
  const s = session.state;
  const most = buying ? maxBuy(s, item) : Math.min(MAX_PER_SALE, s.bag[item]);
  const price = buying ? ITEMS[item].price : sellPrice(item);
  const y = PANEL.y + 122;
  const d = live(b);
  let n = 1;
  for (;;) {
    d.removeAll(true);
    ui.panel(d, PANEL.x, y, PANEL.w, 78, 'select');
    const line = (i: number, label: string, value: string, color: string = UI.text) => {
      ui.text(d, PANEL.x + 12, y + 11 + i * 14, label, UI.textDim);
      ui.text(d, PANEL.x + PANEL.w - 12, y + 11 + i * 14, value, color, 1);
    };
    line(0, buying ? 'Buy how many?' : 'Sell how many?', `< ${n} >`, UI.accent);
    line(1, 'Total', `${n * price} @`);
    line(2, 'Money after', `${s.money + (buying ? -1 : 1) * n * price} @`);
    ui.text(d, PANEL.x + 12, y + 59, `Up/Down: 10 at a time   Most: ${most}`, UI.textDim);
    const key = await ui.key(['left', 'right', 'up', 'down', 'ok', 'back'], true);
    if (key === 'ok') return n;
    if (key === 'back') {
      audio.sfx('cancel');
      return 0;
    }
    audio.sfx('blip');
    if (key === 'left') n = n > 1 ? n - 1 : most;
    else if (key === 'right') n = n < most ? n + 1 : 1;
    else n = Math.max(1, Math.min(most, n + (key === 'up' ? 10 : -10)));
  }
}
