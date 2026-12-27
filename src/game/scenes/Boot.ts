import Phaser from 'phaser';
import { RAMPS, UI, hex } from '../../data/palette';

export interface AssetEntry {
  path: string;
  group: string;
  name: string;
  frameW?: number;
  frameH?: number;
  frames?: number;
  cols?: number;
  anim?: string;
}

const FAILED: string[] = [];

/** Loads everything listed in the art manifest, then starts the UI and title. */
export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.json('manifest', 'assets/manifest.json');
  }

  create(): void {
    const m = this.cache.json.get('manifest') as { entries: AssetEntry[] } | AssetEntry[] | undefined;
    if (!m) return this.fail('The art files are missing. Run "npm run art" and reload.');
    const list = Array.isArray(m) ? m : m.entries;
    const bar = this.add.rectangle(180, 134, 1, 4, hex(UI.accent)).setOrigin(0);
    this.add.rectangle(179, 133, 122, 6).setOrigin(0).setStrokeStyle(1, hex(RAMPS.purple[2]));
    for (const a of list) {
      const key = a.path.replace(/^assets\//, '').replace(/\.png$/, '');
      if (key === 'ui/glim') continue;
      if (a.frameW && a.frameH) this.load.spritesheet(key, a.path, { frameWidth: a.frameW, frameHeight: a.frameH });
      else this.load.image(key, a.path);
      if (a.path.startsWith('assets/tiles/')) this.load.json(key, a.path.replace(/png$/, 'json'));
    }
    this.load.bitmapFont('glim', 'assets/ui/glim.png', 'assets/ui/glim.xml');
    this.load.on('progress', (p: number) => bar.setSize(Math.max(1, 120 * p), 4));
    this.load.on('loaderror', (f: Phaser.Loader.File) => FAILED.push(f.key));
    this.load.once('complete', () => {
      if (FAILED.length) return this.fail(`These art files are missing: ${FAILED.slice(0, 4).join(', ')}. Run "npm run art" and reload.`);
      this.scene.launch('UI');
      // The Vigil prototype: only on the dev server, at /?vigil.
      this.scene.launch(import.meta.env.DEV && new URLSearchParams(location.search).has('vigil') ? 'Vigil' : 'Title');
      this.scene.stop();
    });
    this.load.start();
  }

  private fail(why: string): void {
    this.add.text(240, 135, why, { fontFamily: 'monospace', fontSize: '10px', color: UI.text, wordWrap: { width: 400 }, align: 'center' }).setOrigin(0.5);
  }
}
