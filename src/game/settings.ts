export interface Settings {
  music: number; // 0-10
  sfx: number;
  text: 0 | 1 | 2; // slow, normal, instant
  battle: 0 | 1; // normal, fast
  run: 0 | 1; // 1 = always run, hold the run button to walk
}

const KEY = 'glimwake.settings';
export const settings: Settings = { music: 6, sfx: 7, text: 1, battle: 0, run: 0 };

export function loadSettings(): void {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    for (const k of Object.keys(settings) as Array<keyof Settings>) if (typeof s[k] === 'number') (settings as any)[k] = s[k];
  } catch {
    // Damaged settings fall back to defaults.
  }
}

export function saveSettings(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage blocked: settings last for this session only.
  }
}
