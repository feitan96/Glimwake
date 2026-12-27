import Phaser from 'phaser';
import { hex, RAMPS } from '../data/palette';

const [W, H] = [480, 270];
const FLAKES = 70;
/** Above the roofs, but under the night tint, so snow gets dark with everything else. */
const DEPTH = 7900;
const COLORS = [RAMPS.ink[5], RAMPS.ink[5], RAMPS.frost[0]].map(hex);

const wrap = (v: number, size: number): number => ((v % size) + size) % size;

/** Snow drifting down in front of the camera. It keeps its place in the world while the player walks. */
export class Snowfall {
  private flakes: Array<{ dot: Phaser.GameObjects.Rectangle; x: number; y: number; fall: number; sway: number }>;

  constructor(private scene: Phaser.Scene) {
    this.flakes = Array.from({ length: FLAKES }, (_, i) => {
      const size = i % 4 ? 1 : 2;
      return {
        dot: scene.add.rectangle(0, 0, size, size, COLORS[i % COLORS.length]).setOrigin(0).setScrollFactor(0).setDepth(DEPTH).setVisible(false),
        x: Math.random() * W, y: Math.random() * H, fall: 14 + size * 7 + Math.random() * 8, sway: Math.random() * Math.PI * 2,
      };
    });
  }

  show(on: boolean): void {
    for (const f of this.flakes) f.dot.setVisible(on);
  }

  update(): void {
    if (!this.flakes[0].dot.visible) return;
    const cam = this.scene.cameras.main;
    const t = this.scene.time.now / 1000;
    for (const f of this.flakes) f.dot.setPosition(Math.round(wrap(f.x + Math.sin(t + f.sway) * 6 - t * 5 - cam.scrollX, W)), Math.round(wrap(f.y + t * f.fall - cam.scrollY, H)));
  }
}
