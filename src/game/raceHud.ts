import Phaser from 'phaser';
import { UI, hex } from '../data/palette';
import { W } from './ui';

const WIDTH = 64;
/** Seconds left at which the number changes color. */
const HURRY = 3;

/** Time left in a race, at the top of the map. */
export class RaceHud {
  private box: Phaser.GameObjects.Container;
  private text: Phaser.GameObjects.BitmapText;

  constructor(scene: Phaser.Scene) {
    const panel = scene.add.nineslice(0, 0, 'ui/frame_dark', undefined, WIDTH, 25, 8, 8, 8, 8).setOrigin(0);
    this.text = scene.add.bitmapText(WIDTH / 2, 9, 'glim', '', 9).setOrigin(0.5, 0);
    this.box = scene.add.container(Math.round((W - WIDTH) / 2), 34, [panel, this.text]).setScrollFactor(0).setDepth(8500).setVisible(false);
  }

  show(left: number): void {
    this.box.setVisible(true);
    this.text.setText(left.toFixed(1)).setTint(hex(left <= HURRY ? UI.accent : UI.text));
  }

  hide(): void {
    this.box.setVisible(false);
  }
}
