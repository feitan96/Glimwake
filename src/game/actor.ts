import Phaser from 'phaser';
import type { Facing } from '../engine/state';

export const TILE = 16;
export const DIRS: Record<Facing, [number, number]> = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
export const OPP: Record<Facing, Facing> = { down: 'up', up: 'down', left: 'right', right: 'left' };
const ROW: Record<Facing, number> = { down: 0, left: 1, right: 2, up: 3 };

export function dirTo(ax: number, ay: number, bx: number, by: number): Facing {
  const dx = bx - ax;
  const dy = by - ay;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/** Anything that walks on the tile grid. `x,y` is the tile it is on or entering. */
export class Actor {
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Image;
  emoteImg: Phaser.GameObjects.Image | null = null;
  fromX: number;
  fromY: number;
  progress = 1;
  speed = 4;
  phase = 0;
  hop = 0;
  /** Moves without moving its feet, as on ice. */
  gliding = false;
  private onDone: (() => void) | null = null;

  constructor(public scene: Phaser.Scene, public key: string, public x: number, public y: number, public facing: Facing, public cols: 2 | 3) {
    this.fromX = x;
    this.fromY = y;
    this.shadow = scene.add.image(0, 0, 'ui/shadow').setAlpha(0.3).setDepth(5);
    this.sprite = scene.add.sprite(0, 0, key, 0).setOrigin(0.5, 1);
    this.place();
  }

  get moving(): boolean {
    return this.progress < 1;
  }

  /** Pixel position of the feet. */
  get px(): number {
    return (this.fromX + (this.x - this.fromX) * this.progress) * TILE + 8;
  }
  get py(): number {
    return (this.fromY + (this.y - this.fromY) * this.progress) * TILE + 15;
  }

  face(d: Facing): void {
    this.facing = d;
    this.place();
  }

  step(d: Facing, speed: number, onDone?: () => void): void {
    this.facing = d;
    this.fromX = this.x;
    this.fromY = this.y;
    this.x += DIRS[d][0];
    this.y += DIRS[d][1];
    this.speed = speed;
    this.progress = 0;
    this.phase ^= 1;
    this.onDone = onDone ?? null;
  }

  update(dt: number): void {
    if (this.moving) {
      this.progress = Math.min(1, this.progress + dt * this.speed);
      if (this.progress >= 1) {
        const f = this.onDone;
        this.onDone = null;
        this.place();
        f?.();
        return;
      }
    }
    this.place();
  }

  place(): void {
    if (!this.sprite.active) return;
    const x = Math.round(this.px);
    const y = Math.round(this.py);
    let f: number;
    if (this.cols === 3) f = ROW[this.facing] * 3 + (this.moving && !this.gliding && this.progress < 0.55 ? 1 + this.phase : 0);
    else f = ROW[this.facing] * 2 + (this.moving ? (this.progress < 0.5 ? 1 : 0) : Math.floor(this.scene.time.now / 500) % 2);
    this.sprite.setFrame(f).setPosition(x, y - Math.round(this.hop)).setDepth(10 + y / 10);
    this.shadow.setPosition(x, y - 1);
    this.emoteImg?.setPosition(x, y - this.sprite.height - 6);
  }

  setVisible(v: boolean): void {
    this.sprite.setVisible(v);
    this.shadow.setVisible(v);
  }

  showEmote(frame: number, ms = 900): void {
    this.emoteImg?.destroy();
    const e = (this.emoteImg = this.scene.add.image(0, 0, 'ui/emotes', frame).setDepth(9000));
    this.place();
    e.setScale(0.5);
    this.scene.tweens.add({ targets: e, scale: 1, duration: 120, ease: 'Back.out' });
    this.scene.time.delayedCall(ms, () => {
      e.destroy();
      if (this.emoteImg === e) this.emoteImg = null;
    });
  }

  destroy(): void {
    this.onDone = null;
    this.sprite.destroy();
    this.shadow.destroy();
    this.emoteImg?.destroy();
  }
}

export const EMOTE = { alert: 0, question: 1, sleep: 2, dots: 3, heart: 4, sparkle: 5, sparkle2: 6, note: 7 } as const;
