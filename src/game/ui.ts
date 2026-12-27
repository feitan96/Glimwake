// UI toolkit. One always-on scene draws every dialogue box, menu and
// transition above the world and battle scenes. Everything is promise based,
// so game logic reads top to bottom: `await ui.say(...)`.
import Phaser from 'phaser';
import { RAMPS, UI, hex } from '../data/palette';
import { TYPE_INFO } from '../data/types';
import { STATUSES } from '../data/statuses';
import type { MoveCategory, StatusId, TypeId } from '../data/schema';
import { audio } from './audio';
import { input, type Action, type Handler } from './input';
import { settings } from './settings';
import { portraitKey } from './sprites';

export const W = 480;
export const H = 270;
const PORTRAIT_X = 24;
const PORTRAIT_FRAME = 72; // 64px portrait plus a 4px border
export type Box = Phaser.GameObjects.Container;
/** Shakes a scene's view, unless the player has turned that off. */
export function shakeScreen(scene: Phaser.Scene, ms: number, strength: number): void {
  if (settings.shake) scene.cameras.main.shake(ms, strength);
}
export type Frame = 'dark' | 'light' | 'select' | 'paper';

export interface MenuItem {
  label: string;
  right?: string;
  disabled?: boolean;
  icon?: { key: string; frame: number };
}

export interface MenuOpts {
  x: number;
  y: number;
  w: number;
  items: MenuItem[];
  rows?: number; // visible rows
  cols?: number;
  rowH?: number;
  cursor?: number;
  cancel?: boolean; // default true
  title?: string;
  frame?: boolean; // default true
  onMove?: (i: number) => void;
  /** Hands over a way to redraw the list when something else changes its items. */
  onOpen?: (redraw: () => void) => void;
  /** Extra keys (left/right in one-column menus). Return true to redraw. */
  onSide?: (i: number, dir: -1 | 1) => boolean;
  /** Left/right close a one-column menu with SIDE_LEFT or SIDE_RIGHT, for tabs. */
  sideCloses?: boolean;
  /** Leaves the list on screen after a choice; the parent box then cleans it up. */
  staysOpen?: boolean;
  parent?: Box;
  allowDisabled?: boolean;
  /** Number keys that choose an entry directly, one character for each entry. Entries past the end have none. */
  keys?: string;
  /** The I key closes the menu with INFO. */
  info?: boolean;
  /** Draws a row's contents in place of its icon and texts. */
  drawRow?: (b: Box, i: number, x: number, y: number, color: string) => void;
}

/** Types whose colour needs dark letters. */
const LIGHT_TYPES: TypeId[] = ['volt', 'frost', 'plain', 'gale', 'ember'];
/** Height of one line of the game font. */
const LINE_H = 11;
export const SIDE_LEFT = -2;
export const SIDE_RIGHT = -3;
export const INFO = -4;

export class UiScene extends Phaser.Scene {
  private fadeRect!: Phaser.GameObjects.Rectangle;
  private toastBox: Box | null = null;
  private wipe!: Phaser.GameObjects.Graphics;

  constructor() {
    super('UI');
  }

  create(): void {
    ui = this;
    this.wipe = this.add.graphics().setDepth(900);
    this.fadeRect = this.add.rectangle(0, 0, W, H, hex(UI.bg)).setOrigin(0).setDepth(1000).setAlpha(0);
  }

  // ── primitives ──────────────────────────────────────────

  box(depth = 100): Box {
    return this.add.container(0, 0).setDepth(depth);
  }

  text(parent: Box | null, x: number, y: number, s: string, color: string = UI.text, align: 0 | 0.5 | 1 = 0): Phaser.GameObjects.BitmapText {
    const t = this.add.bitmapText(x, y, 'glim', clean(s), 9).setTint(hex(color));
    if (align) t.setX(Math.round(x - t.width * align));
    parent?.add(t);
    return t;
  }

  panel(parent: Box | null, x: number, y: number, w: number, h: number, frame: Frame = 'dark'): Phaser.GameObjects.NineSlice {
    const p = this.add.nineslice(x, y, `ui/frame_${frame}`, undefined, w, h, 8, 8, 8, 8).setOrigin(0);
    parent?.add(p);
    return p;
  }

  rect(parent: Box | null, x: number, y: number, w: number, h: number, color: string, alpha = 1): Phaser.GameObjects.Rectangle {
    const r = this.add.rectangle(x, y, w, h, hex(color), alpha).setOrigin(0);
    parent?.add(r);
    return r;
  }

  image(parent: Box | null, x: number, y: number, key: string, frame = 0): Phaser.GameObjects.Image {
    const i = this.add.image(x, y, key, frame).setOrigin(0);
    parent?.add(i);
    return i;
  }

  /** Small coloured type label. Returns its width. */
  typeChip(parent: Box, x: number, y: number, type: TypeId, w = 38): number {
    const t = TYPE_INFO[type];
    this.rect(parent, x, y, w, 11, t.dark);
    this.rect(parent, x + 1, y + 1, w - 2, 9, t.color);
    const lightBg = LIGHT_TYPES.includes(type);
    this.text(parent, x + w / 2, y + 2, t.name, lightBg ? RAMPS.ink[0] : RAMPS.ink[5], 0.5);
    return w;
  }

  /** Physical, magic or support marker, 13x11. */
  categoryIcon(parent: Box, x: number, y: number, c: MoveCategory): void {
    this.image(parent, x, y, 'ui/category', ['physical', 'magic', 'status'].indexOf(c));
  }

  /** The first three letters of a type, 22x9, for tight places. */
  typeTag(parent: Box, x: number, y: number, type: TypeId): void {
    this.rect(parent, x, y, 22, 9, TYPE_INFO[type].color);
    this.text(parent, x + 11, y + 1, TYPE_INFO[type].name.slice(0, 3).toUpperCase(), LIGHT_TYPES.includes(type) ? RAMPS.ink[0] : RAMPS.ink[5], 0.5);
  }

  /** Short status label, with the turns it has left if they are known. */
  statusChip(parent: Box, x: number, y: number, s: StatusId, turns?: number): void {
    const w = turns ? 31 : 22;
    this.rect(parent, x, y, w, 10, STATUSES[s].color);
    this.text(parent, x + w / 2, y + 2, STATUSES[s].short + (turns ? ` ${turns}` : ''), UI.text, 0.5);
  }

  bar(parent: Box, x: number, y: number, w: number, h: number, frac: number, color: string): void {
    this.rect(parent, x - 1, y - 1, w + 2, h + 2, UI.bg);
    this.rect(parent, x, y, w, h, UI.panelLight);
    const fw = frac <= 0 ? 0 : Math.max(1, Math.round(w * Math.min(1, frac)));
    if (fw) this.rect(parent, x, y, fw, h, color);
  }

  hpColor(frac: number): string {
    return frac > 0.5 ? UI.hpGood : frac > 0.2 ? UI.hpMid : UI.hpLow;
  }

  // ── text layout ─────────────────────────────────────────

  measure(s: string): number {
    const chars = this.cache.bitmapFont.get('glim').data.chars as Record<number, { xAdvance: number }>;
    let w = 0;
    for (const c of s) w += chars[c.charCodeAt(0)]?.xAdvance ?? 4;
    return w;
  }

  wrap(s: string, width: number): string[] {
    const out: string[] = [];
    for (const para of clean(s).split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && this.measure(next) > width) {
          out.push(line);
          line = word;
        } else line = next;
      }
      out.push(line);
    }
    return out;
  }

  para(parent: Box | null, x: number, y: number, s: string, width: number, color: string = UI.text): Phaser.GameObjects.BitmapText {
    return this.text(parent, x, y, this.wrap(s, width).join('\n'), color);
  }

  wait(ms: number): Promise<void> {
    return new Promise((r) => this.time.delayedCall(ms, r));
  }

  tweenP(cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((r) => this.tweens.add({ ...cfg, onComplete: () => r() }));
  }

  /** Waits for a key. With `repeat`, holding a direction counts as pressing it again. */
  key(accept: Action[] = ['ok', 'back'], repeat = false): Promise<Action> {
    return new Promise((res) => {
      const h: Handler = (a, rep) => {
        const again = repeat && a !== 'ok' && a !== 'back';
        if ((rep && !again) || !accept.includes(a)) return;
        input.remove(h);
        res(a);
      };
      input.push(h);
    });
  }

  /** Drops the newest pending key() wait without resolving it. */
  dropKey(): void {
    input.pop();
  }

  /** A ring of tinted sparks inside a container. */
  burst(parent: Box, x: number, y: number, color: string, n = 18): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const p = this.add.image(x, y, 'ui/particles', i % 2 ? 4 : 0).setTint(hex(color));
      parent.add(p);
      const r = 50 + Math.random() * 50;
      this.tweens.add({ targets: p, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, alpha: 0, duration: 700 + Math.random() * 300, ease: 'Quad.out', onComplete: () => p.destroy() });
    }
  }

  /** Waits for a key or a timeout, whichever comes first. */
  keyOr(ms: number): Promise<void> {
    return new Promise((res) => {
      const end = () => {
        input.remove(h);
        ev.remove();
        res();
      };
      const h: Handler = (a, rep) => {
        if (!rep && (a === 'ok' || a === 'back')) end();
      };
      input.push(h);
      const ev = this.time.delayedCall(ms, end);
    });
  }

  // ── dialogue ────────────────────────────────────────────

  /** Name tag on top of a dialogue box, with the speaker's portrait above it if there is one. */
  private speaker(b: Box, who: string, y: number): void {
    const key = portraitKey(this, who);
    if (key) {
      this.panel(b, PORTRAIT_X, y - PORTRAIT_FRAME - 6, PORTRAIT_FRAME, PORTRAIT_FRAME, 'dark');
      this.image(b, PORTRAIT_X + 4, y - PORTRAIT_FRAME - 2, key);
    }
    this.panel(b, 28, y - 13, this.measure(who) + 18, 19, 'light');
    this.text(b, 37, y - 7, who, UI.textDark);
  }

  async say(lines: string | string[], who?: string): Promise<void> {
    const b = this.box(300);
    const y = 200;
    this.panel(b, 20, y, W - 40, 62, 'dark');
    if (who) {
      this.speaker(b, who, y);
    }
    const t = this.text(b, 34, y + 13, '');
    const arrow = this.text(b, W - 38, y + 46, '}', UI.accent);
    this.tweens.add({ targets: arrow, y: y + 48, duration: 300, yoyo: true, repeat: -1 });
    for (const line of Array.isArray(lines) ? lines : [lines]) {
      const wrapped = this.wrap(line, W - 76);
      for (let p = 0; p < wrapped.length; p += 3) {
        arrow.setVisible(false);
        await this.type(t, wrapped.slice(p, p + 3).join('\n'));
        arrow.setVisible(true);
        await this.key();
        audio.sfx('blip');
      }
    }
    b.destroy();
  }

  type(t: Phaser.GameObjects.BitmapText, full: string): Promise<void> {
    if (settings.text === 2) {
      t.setText(full);
      return Promise.resolve();
    }
    return new Promise((res) => {
      let n = 0;
      const per = settings.text === 0 ? 34 : 15;
      const done = () => {
        t.setText(full);
        ev.remove();
        input.remove(h);
        res();
      };
      const h: Handler = (a, rep) => {
        if (!rep && (a === 'ok' || a === 'back')) done();
      };
      input.push(h);
      const ev = this.time.addEvent({
        delay: per,
        loop: true,
        callback: () => {
          n++;
          t.setText(full.slice(0, n));
          if (n % 3 === 0 && full[n] !== ' ') audio.sfx('text');
          if (n >= full.length) done();
        },
      });
    });
  }

  // ── menus ───────────────────────────────────────────────

  /** A row of tabs with one selected. */
  tabs(b: Box, x: number, y: number, w: number, names: string[], on: number): void {
    const tw = Math.floor(w / names.length);
    names.forEach((name, i) => {
      this.rect(b, x + i * tw, y, tw - 2, 18, i === on ? UI.panelLight : UI.panel);
      if (i === on) this.rect(b, x + i * tw, y + 16, tw - 2, 2, UI.accent);
      this.text(b, x + i * tw + Math.floor((tw - 2 - this.measure(name)) / 2), y + 5, name, i === on ? UI.accent : UI.textDim);
    });
  }

  menu(o: MenuOpts): Promise<number> {
    const cols = o.cols ?? 1;
    const rowH = o.rowH ?? 14;
    const total = Math.ceil(o.items.length / cols);
    const rows = Math.min(o.rows ?? total, total);
    const b = this.box(200);
    o.parent?.add(b);
    const top = o.title ? 14 : 0;
    if (o.frame !== false) this.panel(b, o.x, o.y, o.w, rows * rowH + 14 + top, 'dark');
    if (o.title) this.text(b, o.x + 10, o.y + 8, o.title, UI.accent);
    const live = this.box();
    b.add(live);
    let cur = Phaser.Math.Clamp(o.cursor ?? 0, 0, Math.max(0, o.items.length - 1));
    let scroll = 0;
    const colW = Math.floor((o.w - 14) / cols);
    const draw = () => {
      live.removeAll(true);
      const r = Math.floor(cur / cols);
      if (r < scroll) scroll = r;
      if (rows && r >= scroll + rows) scroll = r - rows + 1;
      for (let i = scroll * cols; i < Math.min(o.items.length, (scroll + rows) * cols); i++) {
        const it = o.items[i];
        const x = o.x + 8 + (i % cols) * colW;
        const y = o.y + 8 + top + (Math.floor(i / cols) - scroll) * rowH;
        const on = i === cur;
        if (on) this.rect(live, x - 2, y - 2, colW, rowH - 1, UI.panelLight);
        const col = it.disabled ? UI.textDim : on ? UI.accent : UI.text;
        if (on) this.text(live, x + 1, y + 1, '{', UI.accent);
        if (o.drawRow) {
          o.drawRow(live, i, x, y, col);
          continue;
        }
        let tx = x + 9;
        if (it.icon) {
          this.image(live, tx - 1, y - 4, it.icon.key, it.icon.frame);
          tx += 18;
        }
        this.text(live, tx, y + 1, it.label, col);
        if (it.right) this.text(live, x + colW - 6, y + 1, it.right, col, 1);
        if (o.keys?.[i]) this.text(live, x + colW - 6, y + 1, o.keys[i], on ? UI.accent : UI.textDim, 1);
      }
      if (scroll > 0) this.text(live, o.x + o.w - 14, o.y + 3, '^', UI.accent);
      if (scroll + rows < total) this.text(live, o.x + o.w - 14, o.y + rows * rowH + top + 4, '`', UI.accent);
      o.onMove?.(cur);
    };
    draw();
    o.onOpen?.(() => {
      if (b.active) draw();
    });
    return new Promise((res) => {
      const finish = (v: number) => {
        input.remove(h);
        if (!o.staysOpen) b.destroy();
        res(v);
      };
      const h: Handler = (a, rep) => {
        const n = o.items.length;
        const go = (d: number) => {
          if (!n) return;
          const next = cur + d;
          if (cols === 1) cur = rep ? Phaser.Math.Clamp(next, 0, n - 1) : (next + n) % n;
          else if (next >= 0 && next < n) cur = next;
          audio.sfx('blip');
          draw();
        };
        if (a === 'up') go(-cols);
        else if (a === 'down') go(cols);
        else if (a === 'left' || a === 'right') {
          const d = a === 'left' ? -1 : 1;
          if (o.sideCloses) {
            if (rep) return;
            audio.sfx('blip');
            finish(d < 0 ? SIDE_LEFT : SIDE_RIGHT);
          } else if (cols > 1) go(d);
          else if (o.onSide?.(cur, d)) {
            audio.sfx('blip');
            draw();
          }
        } else if (rep) return;
        else if (a === 'info' && o.info) {
          audio.sfx('blip');
          finish(INFO);
        } else if (a === 'ok' || (a === 'num' && o.keys)) {
          if (a === 'num') {
            const i = o.keys!.indexOf(input.digit);
            if (i < 0 || i >= n) return;
            cur = i;
            draw();
          }
          if (!n) return;
          if (o.items[cur].disabled && !o.allowDisabled) return audio.sfx('deny');
          audio.sfx('confirm');
          finish(cur);
        } else if (a === 'back' && o.cancel !== false) {
          audio.sfx('cancel');
          finish(-1);
        }
      };
      input.push(h);
    });
  }

  async ask(question: string, options = ['Yes', 'No'], who?: string, cursor = 0): Promise<number> {
    const b = this.box(300);
    this.panel(b, 20, 200, W - 40, 62, 'dark');
    if (who) {
      this.speaker(b, who, 200);
    }
    const t = this.text(b, 34, 213, '');
    await this.type(t, this.wrap(question, W - 76).slice(0, 3).join('\n'));
    const w = Math.max(60, ...options.map((s) => this.measure(clean(s)) + 34));
    const r = await this.menu({ x: W - 20 - w, y: 196 - options.length * 14 - 14, w, cursor, items: options.map((label) => ({ label })), parent: b });
    b.destroy();
    return r === -1 ? options.length - 1 : r;
  }

  /** Name entry on the keyboard. Resolves null on Esc. */
  textField(title: string, initial: string, max: number, allowCancel: boolean): Promise<string | null> {
    const b = this.box(400);
    this.rect(b, 0, 0, W, H, UI.bg, 0.6);
    this.panel(b, 130, 92, 220, 72, 'dark');
    this.text(b, 240, 102, title, UI.accent, 0.5);
    this.rect(b, 160, 120, 160, 16, UI.bg);
    const t = this.text(b, 166, 125, initial);
    this.text(b, 240, 146, allowCancel ? 'Type a name. Enter: OK  Esc: Skip' : 'Type a name, then press Enter', UI.textDim, 0.5);
    let val = initial;
    let blink = true;
    const draw = () => t.setText(val + (blink ? '_' : ''));
    draw();
    const ev = this.time.addEvent({ delay: 350, loop: true, callback: () => { blink = !blink; draw(); } });
    return new Promise((res) => {
      const finish = (v: string | null) => {
        ev.remove();
        input.raw = null;
        input.clear();
        b.destroy();
        res(v);
      };
      input.raw = (e) => {
        if (e.key === 'Enter') {
          if (!val.trim()) return audio.sfx('deny');
          audio.sfx('confirm');
          finish(val.trim());
        } else if (e.key === 'Escape') {
          if (allowCancel) finish(null);
        } else if (e.key === 'Backspace') {
          val = val.slice(0, -1);
          audio.sfx('cancel');
        } else if (/^[A-Za-z0-9 '.-]$/.test(e.key) && val.length < max) {
          val += e.key;
          audio.sfx('text');
        }
        if (b.active) draw();
      };
    });
  }

  // ── notices & transitions ───────────────────────────────

  clearToast(): void {
    this.toastBox?.destroy();
    this.toastBox = null;
  }

  toast(s: string, icon?: { key: string; frame: number }): void {
    const w = this.measure(clean(s)) + 22 + (icon ? 18 : 0);
    const b = this.dropIn(w, 22, 2200);
    if (icon) this.image(b, 8, 3, icon.key, icon.frame);
    this.text(b, icon ? 28 : 11, 8, s);
  }

  /** Shows where the player has arrived and what they are there to do. */
  arrivalToast(place: string, objective: string): void {
    // Narrow enough to stay clear of the clock in the corner.
    const lines = this.wrap(objective, 270);
    const w = Math.max(this.measure(clean(place)), ...lines.map((l) => this.measure(l))) + 22;
    const b = this.dropIn(w, 25 + lines.length * LINE_H, 4000);
    this.text(b, 11, 8, place, UI.accent);
    this.text(b, 11, 21, lines.join('\n'));
  }

  /** An empty notice that slides in at the top, replacing the last one, and leaves by itself. */
  private dropIn(w: number, h: number, ms: number): Box {
    this.toastBox?.destroy();
    const b = (this.toastBox = this.box(250));
    this.panel(b, 0, 0, w, h, 'dark');
    b.setPosition(Math.round((W - w) / 2), -h - 2);
    this.tweens.add({ targets: b, y: 8, duration: 220, ease: 'Back.out' });
    this.time.delayedCall(ms, () => {
      if (!b.active) return;
      this.tweens.add({ targets: b, y: -h - 4, duration: 200, onComplete: () => b.destroy() });
    });
    return b;
  }

  fade(to: 0 | 1, ms = 220, color: string = UI.bg): Promise<void> {
    this.fadeRect.setFillStyle(hex(color));
    return this.tweenP({ targets: this.fadeRect, alpha: to, duration: ms });
  }

  flash(color: string = UI.text, ms = 350, alpha = 0.9): void {
    const r = this.add.rectangle(0, 0, W, H, hex(color)).setOrigin(0).setDepth(890).setAlpha(alpha);
    this.tweens.add({ targets: r, alpha: 0, duration: ms, onComplete: () => r.destroy() });
  }

  /** Lantern-iris wipe into battle. */
  async battleWipe(): Promise<void> {
    for (let i = 0; i < 2; i++) {
      this.flash(UI.accent, 130, 0.7);
      await this.wait(140);
    }
    const s = { r: 0 };
    await this.tweenP({
      targets: s, r: 1, duration: 420, ease: 'Quad.in',
      onUpdate: () => {
        this.wipe.clear().fillStyle(hex(UI.bg));
        for (let y = 0; y < 9; y++) for (let x = 0; x < 16; x++) {
          const d = Math.min(1, Math.max(0, s.r * 2 - Math.hypot(x - 7.5, y - 4) / 9));
          if (d > 0) { const k = Math.ceil(d * 15); this.wipe.fillRect(x * 30 + 15 - k, y * 30 + 15 - k, k * 2, k * 2); }
        }
      },
    });
    this.fadeRect.setFillStyle(hex(UI.bg)).setAlpha(1);
    this.wipe.clear();
  }

  async chapter(title: string, sub = ''): Promise<void> {
    const b = this.box(1100).setAlpha(0);
    this.rect(b, 0, 0, W, H, UI.bg);
    const t = this.text(b, 0, 108, title, UI.accent);
    t.setScale(2).setX(Math.round(240 - t.width / 2));
    this.rect(b, 180, 134, 120, 1, UI.accent, 0.6);
    this.wrap(sub, 360).forEach((l, i) => this.text(b, 240, 144 + i * 12, l, UI.text, 0.5));
    audio.fanfare('chapter');
    await this.tweenP({ targets: b, alpha: 1, duration: 300 });
    await this.keyOr(3200);
    await this.tweenP({ targets: b, alpha: 0, duration: 400 });
    b.destroy();
  }
}

/** The font covers plain ASCII; map typographic characters onto it. */
export function clean(s: string): string {
  return s.replace(/[—–]/g, '-').replace(/…/g, '...').replace(/×/g, 'x').replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
}

export let ui: UiScene;
