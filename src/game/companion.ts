// The Glim that walks one step behind the player. It takes up no room: whatever
// wants its tile gets it, and the Glim tucks itself away until the next step.
import { SPECIES } from '../data/species';
import { companionLine, companionOf, isTired, trustOf } from '../engine/companion';
import { OPP, Actor, EMOTE, dirTo } from './actor';
import { audio } from './audio';
import { session } from './session';
import { settings } from './settings';
import { glimKey } from './sprites';
import { ui } from './ui';
import type { World } from './scenes/World';

const FADE_MS = 120;

export class Companion {
  /** Null while it is tucked away. */
  actor: Actor | null = null;
  private look = '';
  private lastX = 0;
  private lastY = 0;

  constructor(private w: World) {}

  /** Starts over from where the player stands, as after a door. */
  reset(): void {
    this.tuck();
    this.lastX = this.w.player.x;
    this.lastY = this.w.player.y;
  }

  tuck(): void {
    this.actor?.destroy();
    this.actor = null;
  }

  at(x: number, y: number): boolean {
    return this.actor?.x === x && this.actor.y === y;
  }

  /** Call once per frame, after the player has moved. `hidden` keeps it away during scenes. */
  update(dt: number, hidden: boolean): void {
    const p = this.w.player;
    const g = settings.follow ? companionOf(session.state.party) : null;
    const [fromX, fromY] = [this.lastX, this.lastY];
    const stepped = p.x !== fromX || p.y !== fromY;
    [this.lastX, this.lastY] = [p.x, p.y];
    if (!g || hidden) return this.tuck();
    const look = glimKey(this.w, g.species, g.alt, true);
    if (this.actor && look !== this.look) {
      const { x, y, facing } = this.actor;
      this.appear(look, x, y, facing);
    }
    this.look = look;
    if (stepped) {
      const near = Math.abs(p.x - fromX) + Math.abs(p.y - fromY) === 1;
      if (!near || !this.free(fromX, fromY)) return this.tuck();
      const a = this.actor;
      const gap = a ? Math.abs(a.x - fromX) + Math.abs(a.y - fromY) : 0;
      if (!a || gap > 1) this.appear(look, fromX, fromY, p.facing);
      else if (gap === 1) a.step(dirTo(a.x, a.y, fromX, fromY), p.speed);
    } else this.actor?.update(dt);
    if (!this.actor) return;
    if (!this.free(this.actor.x, this.actor.y)) return this.tuck();
    // A big Glim below the player would hide them, so the player is always drawn in front.
    this.actor.sprite.setDepth(Math.min(this.actor.sprite.depth, p.sprite.depth - 0.01));
  }

  /** Talks to it. It is always happy to be noticed, but this does not raise friendship. */
  async greet(): Promise<void> {
    const g = companionOf(session.state.party);
    const a = this.actor;
    if (!a || !g) return;
    a.face(OPP[this.w.player.facing]);
    a.showEmote(isTired(g) ? EMOTE.dots : trustOf(g).trust === 'growing' ? EMOTE.note : EMOTE.heart, 1100);
    audio.sfx('sparkle');
    await ui.say(companionLine(g));
  }

  private appear(look: string, x: number, y: number, facing: Actor['facing']): void {
    this.tuck();
    const a = (this.actor = new Actor(this.w, look, x, y, facing, 2));
    const g = companionOf(session.state.party);
    if (g && SPECIES[g.species].overworld.size > 16) a.shadow.setScale(1.4, 1.2);
    a.sprite.setAlpha(0);
    this.w.tweens.add({ targets: a.sprite, alpha: 1, duration: FADE_MS });
  }

  /** Whether it can stand here without being in the way of anything. */
  private free(x: number, y: number): boolean {
    const w = this.w;
    return !w.blocked(x, y) && !w.windy(x, y) && !w.built.slick[y * w.built.w + x] && !w.wild.at(x, y);
  }
}
