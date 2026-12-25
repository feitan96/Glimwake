import { describe, expect, it } from 'vitest';
import { createGlim, createdAt, maxHp, newUid, type GlimInstance } from '../src/engine/glim';
import { Rng } from '../src/engine/rng';
import { newGameState } from '../src/engine/state';
import { releaseBlock, releaseGlim, storedTypes, storeGlim, takeGlim, tradeGlims, vaultView } from '../src/engine/vault';

const rng = new Rng(7);
const glim = (id: string, level = 5) => createGlim(id, level, rng);
const setup = (party: GlimInstance[], vault: GlimInstance[] = []) => ({ ...newGameState('T', 0), party, vault });

describe('storing and taking', () => {
  it('stores a healed Glim, but never the last one that can battle', () => {
    const [a, b] = [glim('cindle'), glim('puffkin')];
    b.hp = 0;
    const s = setup([a, b]);
    expect(storeGlim(s, a)).toBe(false);
    expect(storeGlim(s, b)).toBe(true);
    expect(b.hp).toBe(maxHp(b));
    expect(s.party).toEqual([a]);
    expect(s.vault).toEqual([b]);
  });

  it('takes only while there is room', () => {
    const v = glim('scarfox');
    const s = setup(Array.from({ length: 5 }, () => glim('puffkin')), [v, glim('snailor')]);
    expect(takeGlim(s, v)).toBe(true);
    expect(s.party[5]).toBe(v);
    expect(takeGlim(s, s.vault[0])).toBe(false);
    expect(s.vault).toHaveLength(1);
  });

  it('trades places, even for the only Glim in the team', () => {
    const [a, v] = [glim('cindle'), glim('scarfox')];
    a.hp = 1;
    const s = setup([a], [v]);
    expect(tradeGlims(s, a, v)).toBe(true);
    expect(s.party).toEqual([v]);
    expect(s.vault).toEqual([a]);
    expect(a.hp).toBe(maxHp(a));
  });
});

describe('releasing', () => {
  it('never lets go of the starter, evolved or not', () => {
    const [a, b, w] = [glim('cindle'), glim('puffkin'), glim('wickhound', 14)];
    const s = setup([a, b], [w]);
    for (const g of [a, w]) {
      expect(releaseBlock(s, g)).toBe('starter');
      expect(releaseGlim(s, g)).toBe(false);
    }
    expect(s.party.length + s.vault.length).toBe(3);
  });

  it('never lets go of the last Glim that can battle', () => {
    const [a, b, v] = [glim('puffkin'), glim('scarfox'), glim('snailor')];
    b.hp = 0;
    const s = setup([a, b], [v]);
    expect(releaseBlock(s, a)).toBe('last');
    expect(releaseGlim(s, a)).toBe(false);
    expect(releaseGlim(s, b)).toBe(true);
    expect(releaseGlim(s, v)).toBe(true);
    expect([s.party, s.vault]).toEqual([[a], []]);
  });
});

describe('listing the Vault', () => {
  const [old, mid, young] = [glim('scarfox', 9), glim('puffkin', 4), glim('buzzbat', 6)];
  old.uid = `${(1.7e12).toString(36)}zz`;
  mid.uid = `${(1.71e12).toString(36)}a`;
  young.uid = `${(1.72e12).toString(36)}0`;
  old.nickname = 'Muffler';
  const vault = [mid, old, young];

  it('sorts without changing the Vault', () => {
    expect(vaultView(vault, 'newest')).toEqual([young, mid, old]);
    expect(vaultView(vault, 'level')).toEqual([old, young, mid]);
    expect(vaultView(vault, 'name')).toEqual([young, old, mid]);
    expect(vaultView(vault, 'type')).toEqual([mid, young, old]);
    expect(vault).toEqual([mid, old, young]);
  });

  it('filters by type and offers only types that are stored', () => {
    expect(vaultView(vault, 'level', 'grove')).toEqual([mid]);
    expect(vaultView(vault, 'level', 'frost')).toEqual([]);
    expect(storedTypes(vault)).toEqual(['grove', 'volt', 'plain']);
  });

  it('reads the time from a real id', () => {
    expect(Math.abs(createdAt({ ...old, uid: newUid(rng) }) - Date.now())).toBeLessThan(1000);
  });
});
