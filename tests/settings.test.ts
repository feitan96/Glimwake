import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, resetSettings, saveSettings, settings } from '../src/game/settings';

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  resetSettings();
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) });
});
afterEach(() => vi.unstubAllGlobals());

describe('settings', () => {
  it('keeps older settings and gives new ones their default', () => {
    store.set('glimwake.settings', JSON.stringify({ music: 2, sfx: 3, text: 2, battle: 1, run: 1 }));
    loadSettings();
    expect(settings).toEqual({ music: 2, sfx: 3, text: 2, battle: 1, run: 1, clock: 1, shake: 1, follow: 1 });
  });

  it('remembers switches that were turned off', () => {
    Object.assign(settings, { clock: 0, shake: 0 });
    saveSettings();
    resetSettings();
    loadSettings();
    expect([settings.clock, settings.shake]).toEqual([0, 0]);
  });

  it('resets everything without touching the defaults', () => {
    Object.assign(settings, { music: 0, run: 1, shake: 0 });
    expect(DEFAULT_SETTINGS.music).toBe(6);
    resetSettings();
    expect(settings).toEqual(DEFAULT_SETTINGS);
  });

  it('ignores damaged settings', () => {
    store.set('glimwake.settings', '{oops');
    loadSettings();
    expect(settings).toEqual(DEFAULT_SETTINGS);
  });
});
