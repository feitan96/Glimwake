import { describe, expect, it } from 'vitest';
import { COMPANION_LINES } from '../src/data/companion';
import { SPECIES_LIST } from '../src/data/species';
import { companionLine, companionOf, trustOf } from '../src/engine/companion';
import { createGlim, healFull } from '../src/engine/glim';
import { Rng } from '../src/engine/rng';

const glim = (species: string) => {
  const g = createGlim(species, 20, new Rng(1));
  healFull(g);
  return g;
};

describe('companion', () => {
  it('is the first Glim that can fight', () => {
    const [a, b] = [glim('cindle'), glim('puffkin')];
    expect(companionOf([a, b])).toBe(a);
    a.hp = 0;
    expect(companionOf([a, b])).toBe(b);
    b.hp = 0;
    expect(companionOf([a, b])).toBeNull();
    expect(companionOf([])).toBeNull();
  });

  it('trusts the player in three steps', () => {
    expect([0, 119, 120, 199, 200, 255].map((friendship) => trustOf({ friendship }).trust)).toEqual(['growing', 'growing', 'close', 'close', 'devoted', 'devoted']);
  });

  it('answers by name, whatever the species and trust', () => {
    for (const s of SPECIES_LIST) for (const friendship of [0, 120, 200]) {
      const line = companionLine({ ...glim(s.id), friendship, nickname: 'Pim' });
      expect(line).toContain('Pim');
      expect(line).not.toContain('{');
    }
    const all = Object.values(COMPANION_LINES).flatMap((l) => Object.values(l));
    expect(new Set(all).size).toBe(all.length);
  });

  it('says so when it is worn out', () => {
    const g = glim('cindle');
    const well = companionLine(g);
    g.hp = 1;
    expect(companionLine(g)).not.toBe(well);
    expect(companionLine(g)).toContain('worn out');
  });
});
