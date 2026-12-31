import Phaser from 'phaser';
import { UI, hex } from '../data/palette';
import { clockText, timeOfDay } from '../engine/state';
import { settings } from './settings';
import { W } from './ui';

const FRAMES = ['morning', 'day', 'evening', 'night'];
const WIDTH = 60;
/** Minutes per visible tick, so the clock does not flicker every second. */
const TICK = 10;

/** Sun or moon and the time, in the corner of the map. */
export class ClockHud {
  private box: Phaser.GameObjects.Container;
  private icon: Phaser.GameObjects.Image;
  private text: Phaser.GameObjects.BitmapText;
  private shown = -1;

  constructor(scene: Phaser.Scene) {
    const panel = scene.add.nineslice(0, 0, 'ui/frame_dark', undefined, WIDTH, 21, 8, 8, 8, 8).setOrigin(0);
    this.icon = scene.add.image(6, 4, 'ui/daytime', 0).setOrigin(0);
    this.text = scene.add.bitmapText(24, 7, 'glim', '', 9).setTint(hex(UI.text));
    // Above the night tint. The main menu opens on the same spot and covers it.
    this.box = scene.add.container(W - WIDTH - 8, 8, [panel, this.icon, this.text]).setScrollFactor(0).setDepth(8500);
  }

  update(clock: number, hidden = false): void {
    this.box.setVisible(settings.clock === 1 && !hidden);
    const t = Math.floor(clock / TICK) * TICK;
    if (t === this.shown) return;
    this.shown = t;
    this.icon.setFrame(FRAMES.indexOf(timeOfDay(t)));
    this.text.setText(clockText(t));
  }
}
