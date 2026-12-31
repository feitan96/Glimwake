// The tide opens streets at night and must never leave anyone stranded.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MAPS } from '../src/data/maps';
import { npcNow } from '../src/engine/daytime';
import { buildMap, reachable } from '../src/engine/mapgrid';
import { canLeaveAtHighTide, hasTide, tideIsLow } from '../src/engine/tide';

const always = () => true;
const namesOf = (tileset: string) => JSON.parse(readFileSync(join(process.cwd(), 'public', 'assets', 'tiles', `${tileset}.json`), 'utf8')) as Record<string, number>;
const tidal = Object.values(MAPS).filter(hasTide);

describe('the tide', () => {
  it('only moves where there are tide streets', () => {
    expect(tidal.map((m) => m.id).sort()).toEqual(['causeway', 'sunken_streets']);
    expect(tideIsLow(MAPS.wickham, namesOf('wickham'), always, 19, 24, true)).toBe(false);
  });

  for (const m of tidal) {
    const names = namesOf(m.tileset);
    const low = buildMap(m, names, always, true);
    const high = buildMap(m, names, always, false);
    const start = m.warps[0];
    const atNight = reachable(low, start.x, start.y);
    const byDay = reachable(high, start.x, start.y);

    it(`${m.id}: opens new ground at night, with something to find there`, () => {
      const nightOnly = [...atNight].filter((v, i) => v && !byDay[i]).length;
      expect(nightOnly).toBeGreaterThan(50);
      const found = m.items!.filter((it) => atNight[it.y * low.w + it.x] && !byDay[it.y * low.w + it.x]).map((it) => it.id);
      expect(found.length).toBeGreaterThan(1);
    });

    it(`${m.id}: from every tile you can reach at night, you can still leave after dawn and after a reload`, () => {
      const stuck: string[] = [];
      let held = 0;
      for (let i = 0; i < atNight.length; i++) {
        if (!atNight[i]) continue;
        const x = i % low.w;
        const y = Math.floor(i / low.w);
        // Loading a save asks the same question as dawn does, with nothing else to go on.
        const stays = tideIsLow(m, names, always, x, y, false);
        if (stays) held++;
        const now = reachable(stays ? low : high, x, y);
        if (!m.warps.some((w) => now[w.y * low.w + w.x])) stuck.push(`${x},${y}`);
      }
      expect(stuck).toEqual([]);
      expect(held).toBeGreaterThan(50);
      expect(canLeaveAtHighTide(m, names, always, start.x, start.y)).toBe(true);
    }, 30000); // checks hundreds of tiles, so give a busy computer time

    if (m.frozenSea) it(`${m.id}: the far shore is only there after dark, and smooth ice only while the sea is frozen`, () => {
      const door = 50 * low.w + 22;
      expect([atNight[door], byDay[door]]).toEqual([1, 0]);
      expect(low.slick.some(Boolean)).toBe(true);
      expect(high.slick.some(Boolean)).toBe(false);
      expect(tideIsLow(m, names, always, 22, 50, false)).toBe(true); // whoever is on the island at dawn can still walk home
    });

    it(`${m.id}: nobody lives where the sea comes in`, () => {
      for (const n of m.npcs) for (const night of [false, true]) {
        const at = npcNow(n, night);
        if (at) expect(high.solid[at.y * high.w + at.x], n.id).toBe(0);
      }
    });
  }
});
