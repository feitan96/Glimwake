// A night of the Vigil on screen. The engine decides everything; this scene moves time along, draws and takes orders.
// What it explains is in vigilInfo.ts.
import Phaser from 'phaser';
import { MOVES } from '../../data/moves';
import { hex, RAMPS, UI } from '../../data/palette';
import { SPECIES } from '../../data/species';
import { REACTIONS, TYPE_INFO } from '../../data/types';
import { BUILD_LIST, BUILDS } from '../../data/vigil/builds';
import { GATE_NAME, type BuildId, type VigilField } from '../../data/vigil/schema';
import { NIGHT_LIST } from '../../data/vigil/nights';
import { TIPS, type TipId } from '../../data/vigil/words';
import { VIGIL_FIELDS } from '../../data/vigil/fields';
import { displayName, type GlimInstance } from '../../engine/glim';
import type { BuiltMap } from '../../engine/mapgrid';
import { attackReach, stancesOf, type Stance } from '../../engine/vigil/moves';
import { builtField, startVigil } from '../../engine/vigil/setup';
import { levelCap } from '../../engine/levelCap';
import { acceptHelp, boonsOf, HELP_LIGHT, helpLight, loseNight, MAX_BRING, nightOpen, rewardNight, rewardWatch, type Volunteer } from '../../engine/vigil/progress';
import { GLOW_RANGE, LEASH, STEPS_PER_SECOND, type DimUnit, type GlimUnit, type Vigil, type VigilEvent } from '../../engine/vigil/vigil';
import { audio } from '../audio';
import { input, type Handler } from '../input';
import { save, session } from '../session';
import { dimKey, glimKey } from '../sprites';
import { shakeScreen, ui, W, type Box } from '../ui';
import { infoScreen } from '../infoPages';
import { pickTestSave } from '../vigilDev';
import { vigilForge } from '../vigilForge';
import { vigilPrep } from '../vigilPrep';
import { morningRewards } from '../vigilRewards';
import {
  BUILD_FRAMES, buildCard, CARD_W, clockText, glimCard, HELP_PAGE, nightPage, REACTIONS_PAGE, STANCE_NAME, strongAgainst, structuresPage, summary, tipsFor, TRAY_KEYS, vigilPages, waveCard,
} from '../vigilInfo';

const TILE = 16;
const TOP = 14; // height of the bar above the field
const TRAY_Y = 222;
/** Structures and the first Glims share one row of cells. With more Glims, theirs are half as high and in two rows. */
const CELL = W / (BUILD_LIST.length + MAX_BRING);
const TRAY_H = 48;
const MAX_STEPS = 12; // per frame, so a slow moment does not turn into a jump
const FAST = 2;
const HOLD_DELAY = 200; // ms before a held arrow repeats
const HOLD_REPEAT = 60;
const DUSK = 20; // o'clock
const NIGHT_HOURS = 9;
const NIGHT_TINT = 0x8c94cc;
const DAWN_TINT = 0xffe2c0;
const ROW = { down: 0, left: 1, right: 2, up: 3 } as const;
const WALL_HEIGHT = 13; // how high the floor of a wall is
const ANVIL = { x: 5 * TILE, y: 7 * TILE };
const BRANNOC = { x: 3 * TILE + 8, y: 8 * TILE - 1, frame: 6 };
const TIP_SECONDS = 5;
const WAVES_SHOWN = 3;
const WAVE_W = 100;

/** Something the player is thinking about placing, shown on the field before it is paid for. */
type Plan = { kind: BuildId } | { slot: number; stance: Stance };

interface View {
  spr: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Image;
  row: number;
  x: number;
  y: number;
  lunge: { x: number; y: number };
  big: boolean;
}

/** The first frame of a structure in ui/builds. */
const buildFrame = (kind: BuildId): number => BUILD_LIST.findIndex((d) => d.id === kind) * BUILD_FRAMES;

interface Cell {
  cost: Phaser.GameObjects.BitmapText;
  note: Phaser.GameObjects.BitmapText;
  icon: Phaser.GameObjects.Image;
  strong: Phaser.GameObjects.BitmapText;
  small?: boolean;
}

/** Comes from the world. Without it the Vigil is a test on the dev server, with a copy of a save. */
export interface VigilData {
  /** Called when the player leaves: where they are in the morning, or null if no night was won. */
  done?: (morning: VigilField['morning'] | null) => void;
}

export class VigilScene extends Phaser.Scene {
  v!: Vigil;
  cursor = { x: 9, y: 6 };
  /** Which night of the list. */
  night = 0;
  /** Who came along tonight. */
  private team: Volunteer[] = [];
  private leave: VigilData['done'];
  private morning: VigilField['morning'] | null = null;
  paused = true;
  private busy = true;
  private acc = 0;
  private built!: BuiltMap;
  private fieldId = '';
  private gateMarks: Phaser.GameObjects.BitmapText[] = [];
  private names!: Record<string, number>;
  private layers: Phaser.Tilemaps.TilemapLayer[] = [];
  private views = new Map<number, View>();
  private buildImgs = new Map<number, Phaser.GameObjects.Sprite>();
  private marks!: Phaser.GameObjects.Graphics;
  private ground!: Phaser.GameObjects.Graphics;
  private tint!: Phaser.GameObjects.Rectangle;
  private glow!: Phaser.GameObjects.Image;
  private fireGlow!: Phaser.GameObjects.Image;
  private hud!: Box;
  private flames: Phaser.GameObjects.Rectangle[] = [];
  private texts!: Record<'time' | 'light' | 'slots' | 'blows' | 'next' | 'state' | 'line', Phaser.GameObjects.BitmapText>;
  private nightBar!: Phaser.GameObjects.Rectangle;
  private nightBack!: Phaser.GameObjects.Rectangle;
  private tray!: Box;
  private buildCells = new Map<BuildId, Cell>();
  private glimCells: Cell[] = [];
  private brannoc!: Phaser.GameObjects.Sprite;
  private tipBox!: Box;
  private tips: TipId[] = [];
  private tipLeft = 0;
  private hover!: Box;
  private hoverKey = '';
  private waves!: Box;
  private wavesKey = '';
  private plan: Plan | null = null;
  private planRoutes: Array<Array<{ x: number; y: number }>> = [];
  private labels: Phaser.GameObjects.BitmapText[] = [];
  private moving: number | null = null;
  private held = 0;
  private lastDir = '';
  private handler: Handler = (a, rep) => this.onKey(a, rep);

  constructor() {
    super('Vigil');
  }

  create(data: VigilData): void {
    this.leave = data.done;
    this.morning = null;
    this.night = 0;
    this.cursor = { x: 9, y: 6 };
    this.cameras.main.setScroll(0, -TOP).setBackgroundColor(UI.bg);
    this.views.clear();
    this.buildImgs.clear();
    this.layers = [];
    this.gateMarks = [];
    this.fieldId = '';
    this.flames = [];
    this.labels = [];
    this.hoverKey = this.wavesKey = '';
    this.plan = null;
    this.busy = true;
    input.push(this.handler);
    this.events.once('shutdown', () => {
      input.remove(this.handler);
      this.hud.destroy();
      this.hover.destroy();
      this.waves.destroy();
      this.tray.destroy();
      this.tipBox.destroy();
    });
    this.names = this.cache.json.get('tiles/cindermouth') as Record<string, number>;
    this.drawScene();
    this.drawHud();
    this.begin();
    this.showHud(false);
    void this.intro();
  }

  // ── Setting up ──────────────────────────────────────────

  /** The ground of a night. Later nights have another way in. */
  private drawField(id: string): void {
    if (id === this.fieldId) return;
    this.fieldId = id;
    for (const l of this.layers) l.tilemap.destroy();
    this.layers = [];
    const b = this.built = builtField(id, this.names);
    ([[b.ground, 0], [b.deco, 1], [b.over, 900]] as const).forEach(([arr, depth]) => {
      const data = Array.from({ length: b.h }, (_, y) => Array.from(arr.slice(y * b.w, (y + 1) * b.w)));
      const tm = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
      this.layers.push(tm.createLayer(0, tm.addTilesetImage('t', 'tiles/cindermouth', TILE, TILE, 0, 0)!, 0, 0)!.setDepth(depth) as Phaser.Tilemaps.TilemapLayer);
    });
    for (const t of this.gateMarks) t.destroy();
    const gates = Object.entries(VIGIL_FIELDS[id].gates);
    this.gateMarks = gates.length < 2 ? [] : gates.map(([gate, [at]]) =>
      this.add.bitmapText(Math.min(at.x * TILE + 12, W - 6), at.y * TILE - 6, 'glim', GATE_NAME[gate].letter, 9).setOrigin(1, 0).setTint(hex(RAMPS.teal[2])).setDepth(1100));
  }

  private drawScene(): void {
    this.ground = this.add.graphics().setDepth(3);
    this.tint = this.add.rectangle(0, 0, W, 13 * TILE, NIGHT_TINT).setOrigin(0).setDepth(1000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.glowTexture();
    this.fireGlow = this.add.image(5 * TILE, 7 * TILE, 'glow').setScale(1.8).setDepth(1001).setBlendMode(Phaser.BlendModes.ADD);
    this.glow = this.add.image(0, 0, 'glow').setDepth(1001).setBlendMode(Phaser.BlendModes.ADD);
    this.brannoc = this.add.sprite(BRANNOC.x, BRANNOC.y, 'chars/brannoc', BRANNOC.frame).setOrigin(0.5, 1).setDepth(12);
    this.marks = this.add.graphics().setDepth(1100);
  }

  /** The soft light of lamps. The world makes the same one when it opens first. */
  private glowTexture(): void {
    if (this.textures.exists('glow')) return;
    const t = this.textures.createCanvas('glow', 80, 80)!;
    const g = t.context.createRadialGradient(40, 40, 2, 40, 40, 40);
    g.addColorStop(0, 'rgba(255,210,120,0.55)');
    g.addColorStop(0.5, 'rgba(255,170,80,0.2)');
    g.addColorStop(1, 'rgba(255,150,60,0)');
    t.context.fillStyle = g;
    t.context.fillRect(0, 0, 80, 80);
    t.refresh();
  }

  private drawHud(): void {
    this.hud = ui.box(60);
    this.hover = ui.box(62);
    this.waves = ui.box(61);
    this.tray = ui.box(61);
    this.tipBox = ui.box(63);
    ui.rect(this.hud, 0, 0, W, TOP, UI.bg);
    const t = (x: number, y: number, color: string, align: 0 | 0.5 | 1 = 0) => ui.text(this.hud, x, y, '', color).setOrigin(align, 0);
    this.nightBack = ui.rect(this.hud, 104, 5, 80, 4, UI.panelLight);
    this.nightBar = ui.rect(this.hud, 104, 5, 1, 4, RAMPS.gold[1]);
    ui.rect(this.hud, 0, TRAY_Y, W, 48, UI.bg);
    this.texts = {
      time: t(72, 3, UI.text), light: t(192, 3, RAMPS.gold[2]), slots: t(250, 3, UI.textDim), blows: t(318, 3, UI.accent),
      next: t(W - 5, 3, UI.textDim, 1), state: t(8, TOP + 4, UI.accent), line: t(W / 2, 74, UI.text, 0.5),
    };
  }

  /** The keys at the bottom: what can be built tonight, and the Glims. */
  private drawTray(): void {
    this.tray.removeAll(true);
    this.buildCells.clear();
    const cell = (i: number, key: string, frame: number, name: string): Cell => {
      const x = Math.round(i * CELL);
      const w = Math.round((i + 1) * CELL) - x;
      const mid = x + Math.round(w / 2);
      ui.panel(this.tray, x, TRAY_Y, w, TRAY_H, 'dark');
      ui.text(this.tray, x + 5, TRAY_Y + 5, TRAY_KEYS[i], UI.accent);
      return {
        icon: this.addTo(this.tray, mid, TRAY_Y + 20, key, frame),
        cost: ui.text(this.tray, x + w - 5, TRAY_Y + 5, '', RAMPS.gold[2]).setOrigin(1, 0),
        note: ui.text(this.tray, mid, TRAY_Y + 34, name, UI.textDim).setOrigin(0.5, 0),
        strong: ui.text(this.tray, x + 5, TRAY_Y + 17, '', UI.hpGood),
      };
    };
    const { builds } = this.v.night;
    BUILD_LIST.forEach((d, i) => {
      if (builds.includes(d.id)) this.buildCells.set(d.id, cell(i, 'ui/builds', buildFrame(d.id), d.name));
    });
    const crowd = this.v.roster.length > MAX_BRING;
    this.glimCells = this.v.roster.map(({ glim: g }, i) => (crowd ? this.smallCell(i, g) : cell(BUILD_LIST.length + i, glimKey(this, g.species, g.alt, true), 0, '')));
    for (const f of this.flames) f.destroy();
    this.flames = Array.from({ length: this.v.maxFlames }, (_, i) => ui.rect(this.hud, 5 + i * 6, 3, 4, 8, RAMPS.red[4]));
    // The free space of the first nights reminds of the other keys.
    const from = builds.length * CELL + 10;
    if (builds.length < BUILD_LIST.length) ['Z  Choose', 'I  Explain', 'M  Pause'].forEach((s, i) => ui.text(this.tray, from, TRAY_Y + 7 + i * 12, s, UI.textDim));
  }

  /** A Glim's cell when there are two rows of them. */
  private smallCell(i: number, g: GlimInstance): Cell {
    const n = BUILD_LIST.length + (i % MAX_BRING);
    const x = Math.round(n * CELL);
    const w = Math.round((n + 1) * CELL) - x;
    const h = TRAY_H / 2;
    const y = TRAY_Y + Math.floor(i / MAX_BRING) * h;
    ui.panel(this.tray, x, y, w, h, 'dark');
    const icon = this.addTo(this.tray, x + 20, y + 12, glimKey(this, g.species, g.alt, true), 0);
    ui.text(this.tray, x + 4, y + 3, TRAY_KEYS[BUILD_LIST.length + i], UI.accent);
    if (icon.height > 16) icon.setScale(16 / icon.height);
    return {
      icon,
      cost: ui.text(this.tray, x + w - 4, y + 3, '', RAMPS.gold[2]).setOrigin(1, 0),
      note: ui.text(this.tray, x + w - 4, y + 13, '', UI.textDim).setOrigin(1, 0),
      strong: ui.text(this.tray, x + 4, y + 13, '', UI.hpGood),
      small: true,
    };
  }

  private addTo(parent: Box, x: number, y: number, key: string, frame: number): Phaser.GameObjects.Image {
    const img = ui.add.image(x, y, key, frame);
    parent.add(img);
    return img;
  }

  private showTip(ms: number): void {
    this.tipLeft -= ms / 1000;
    if (this.tipLeft > 0) return;
    this.tipBox.removeAll(true);
    const id = this.tips.shift();
    if (!id) return;
    this.tipLeft = TIP_SECONDS;
    const text = ui.text(this.tipBox, W / 2, 55, TIPS[id], UI.text, 0.5);
    const w = Math.ceil(text.width) + 20;
    ui.panel(this.tipBox, Math.round((W - w) / 2), 49, w, 20, 'select');
    this.tipBox.bringToTop(text);
  }

  private tip(id: TipId): void {
    const { tips } = session.state.vigil;
    if (tips.includes(id)) return;
    tips.push(id);
    this.tips.push(id);
  }

  /** Starts the night over, with the same Glims rested. */
  private begin(): void {
    for (const w of this.views.values()) {
      w.spr.destroy();
      w.shadow.destroy();
    }
    for (const b of this.buildImgs.values()) b.destroy();
    this.views.clear();
    this.buildImgs.clear();
    this.drawField(NIGHT_LIST[this.night].field);
    this.v = startVigil(NIGHT_LIST[this.night].id, this.names, this.team.map((p) => p.glim), {
      difficulty: session.state.difficulty, seed: session.rng.int(1, 2 ** 30), boons: boonsOf(session.state.vigil, NIGHT_LIST[this.night].id), stances: this.team.map((p) => p.stance),
    });
    this.drawTray();
    this.brannoc.setVisible(this.v.night.blows);
    this.tips = [];
    this.tipLeft = 0;
    this.tipBox.removeAll(true);
    this.paused = true;
    this.acc = 0;
    this.moving = null;
    this.tint.setFillStyle(NIGHT_TINT);
    audio.music('cindermouth_night');
  }

  private async intro(): Promise<void> {
    await ui.fade(0, 300);
    if (!this.leave) await pickTestSave();
    await this.camp();
    this.busy = false;
  }

  private showHud(on: boolean): void {
    for (const b of [this.hud, this.tray, this.waves, this.hover]) b.setVisible(on);
  }

  /** Between nights, by the anvil: choose a night, visit the forge or leave. */
  private async camp(): Promise<void> {
    this.team = [];
    this.begin();
    this.showHud(false);
    this.brannoc.setVisible(true);
    let cursor = 0;
    for (;;) {
      const { cinders } = session.state.vigil;
      const i = await ui.menu({
        x: 150, y: 84, w: 180, rowH: 16, title: 'By the Great Anvil', cancel: false, cursor,
        items: [{ label: 'Hold the light' }, { label: "Brannoc's forge", right: `Cinders ${cinders}` }, { label: 'How it works' }, { label: 'Leave' }],
      });
      cursor = i;
      if (i === 0 && (await this.chooseNight())) return;
      if (i === 1) await vigilForge();
      if (i === 2) await infoScreen([HELP_PAGE, REACTIONS_PAGE]);
      if (i === 3) return this.quit();
    }
  }

  /** Goes from the list of nights to the first orders. False if the player went back. */
  private async chooseNight(): Promise<boolean> {
    const { vigil } = session.state;
    const open = NIGHT_LIST.filter((_, k) => nightOpen(vigil, k)).length;
    const i = await ui.menu({
      x: 130, y: 84, w: 220, rowH: 16, title: 'Which night?', cursor: open - 1,
      items: NIGHT_LIST.map((n, k) => {
        const done = n.endless ? vigil.best.score && `Best ${vigil.best.score}` : vigil.stars[n.id] && `Stars ${vigil.stars[n.id]}/3`;
        return { label: n.endless ? n.name : `${k + 1}. ${n.name}`, right: k >= open ? 'Locked' : done || 'New', disabled: k >= open };
      }),
    });
    if (i < 0) return false;
    const night = NIGHT_LIST[i];
    await infoScreen([nightPage(night, i + 1, helpLight(vigil, night.id)), ...(vigil.stars[NIGHT_LIST[0].id] ? [] : [HELP_PAGE])]);
    return this.prepare(i);
  }

  /** Chooses who comes along, then sets the field up. */
  private async prepare(night: number): Promise<boolean> {
    const team = await vigilPrep(NIGHT_LIST[night]);
    if (!team) return false;
    this.night = night;
    this.team = team;
    this.begin();
    this.showHud(true);
    save();
    return true;
  }

  private explain(): Promise<void> {
    const { x, y } = this.cursor;
    return infoScreen(vigilPages(this.v, this.under(), !!this.v.buildAt(x, y)));
  }

  // ── Orders ──────────────────────────────────────────────

  private onKey(a: Parameters<Handler>[0], rep: boolean): void {
    if (this.busy || rep) return;
    if (a === 'menu') return this.togglePause();
    if (a === 'special') return this.done(this.v.strikeAnvil(), 'confirm');
    if (a === 'num') return this.quick(TRAY_KEYS.indexOf(input.digit));
    if (a === 'ok') void this.guard(() => this.choose());
    else if (a === 'info') void this.guard(() => this.explain());
    else if (a === 'back') {
      if (this.moving !== null) {
        this.moving = null;
        return audio.sfx('cancel');
      }
      void this.guard(() => this.pauseMenu());
    }
  }

  /** Time stands still while a menu is open. */
  private async guard(fn: () => Promise<void>): Promise<void> {
    this.busy = true;
    await fn();
    this.busy = false;
    this.held = 0;
  }

  private togglePause(): void {
    this.paused = !this.paused;
    audio.sfx(this.paused ? 'cancel' : 'confirm');
  }

  private say(s: string): void {
    this.texts.line.setText(s).setAlpha(1);
    this.tweens.killTweensOf(this.texts.line);
    ui.tweens.killTweensOf(this.texts.line);
    ui.tweens.add({ targets: this.texts.line, alpha: 0, delay: 1600, duration: 300 });
  }

  private done(why: string | null, sfx: string): void {
    if (why) this.say(why);
    audio.sfx(why ? 'deny' : sfx);
  }

  private quick(n: number): void {
    const { x, y } = this.cursor;
    if (n < BUILD_LIST.length) {
      const kind = BUILD_LIST[n].id;
      const why = this.v.buildBlock(kind, x, y);
      if (!why) this.v.build(kind, x, y);
      return this.done(why, 'build');
    }
    this.placeHere(n - BUILD_LIST.length);
  }

  /** The stance a Glim would take under the lantern. On a wall that is Back, if it can. */
  private stanceHere(slot: number): Stance {
    const r = this.v.roster[slot];
    return this.v.buildAt(this.cursor.x, this.cursor.y) && stancesOf(r.glim).includes('back') ? 'back' : r.stance;
  }

  private placeHere(slot: number): void {
    const { x, y } = this.cursor;
    if (!this.v.roster[slot]) return;
    const stance = this.stanceHere(slot);
    const why = this.v.placeBlock(slot, x, y, stance);
    if (!why) this.v.place(slot, x, y, stance);
    this.done(why, 'throw');
  }

  private unitHere(): GlimUnit | undefined {
    const { x, y } = this.cursor;
    return this.v.glimAt(x, y) ?? this.v.glims.find((g) => Math.round(g.x) === x && Math.round(g.y) === y);
  }

  /** Whoever is under the lantern, Glims first. */
  private under(): GlimUnit | DimUnit | undefined {
    const { x, y } = this.cursor;
    return this.unitHere() ?? this.v.dims.find((d) => !d.hidden && Math.hypot(d.x - x, d.y - y) < 0.9);
  }

  private async choose(): Promise<void> {
    const { x, y } = this.cursor;
    if (this.moving !== null) {
      const why = this.v.movePost(this.moving, x, y);
      if (!why) this.moving = null;
      return this.done(why, 'confirm');
    }
    const g = this.unitHere();
    if (g) return this.orders(g);
    const b = this.v.buildAt(x, y);
    const slots = this.v.roster.map((r, slot) => ({ r, slot })).filter(({ r }) => r.unit === null);
    interface Choice { label: string; right?: string; disabled?: boolean; plan?: Plan; run: () => void }
    const items: Choice[] = [
      ...(b ? [{ label: `Take down the ${BUILDS[b.kind].name}`, run: () => this.done(this.v.dismantle(b.id) ? null : 'Not now.', 'break') }] : BUILD_LIST.filter((d) => this.v.night.builds.includes(d.id)).map((d) => ({
        label: d.name, right: `${d.cost}`, disabled: !!this.v.buildBlock(d.id, x, y), plan: { kind: d.id }, run: () => this.quick(BUILD_LIST.indexOf(d)),
      }))),
      ...slots.map(({ r, slot }) => ({
        label: displayName(r.glim), right: `${r.rest > 0 ? 'resting' : STANCE_NAME[this.stanceHere(slot)]} ${r.cost}`, disabled: !!this.v.placeBlock(slot, x, y, this.stanceHere(slot)),
        plan: { slot, stance: this.stanceHere(slot) }, run: () => this.placeHere(slot),
      })),
    ];
    const card = ui.box(205);
    const i = await ui.menu({ x: x < 15 ? 316 : 12, y: 20, w: 152, rows: 10, items, onMove: (n) => this.preview(card, items[n].plan ?? null) });
    card.destroy();
    this.plan = null;
    this.planRoutes = [];
    items[i]?.run();
  }

  /** Shows on the field and on a card what a choice would do. */
  private preview(card: Box, plan: Plan | null): void {
    const { x, y } = this.cursor;
    const [px, py] = [x < 15 ? W - CARD_W - 4 : 4, 175];
    this.plan = plan;
    this.planRoutes = [];
    card.removeAll(true);
    if (!plan) return;
    if ('slot' in plan) return glimCard(card, px, py, plan.slot, plan.stance, this.v, !!this.v.buildAt(x, y), this.v.placeBlock(plan.slot, x, y, plan.stance));
    const refused = this.v.buildBlock(plan.kind, x, y);
    let note = '';
    if (!refused) {
      this.planRoutes = this.v.gates.map((g) => this.v.route(g, { kind: plan.kind, x, y }));
      const further = Math.max(...this.planRoutes.map((r, i) => r.length - this.v.route(this.v.gates[i]).length));
      const partner = this.v.partners({ kind: plan.kind, x, y })[0];
      const through = this.planRoutes.flat().some((p) => (p.x === x && p.y === y) || this.v.buildAt(p.x, p.y));
      if (partner) note = `Makes ${partner.reaction.name} with the ${BUILDS[partner.build.kind].name}.`;
      else if (through) note = 'Dims will break through here.';
      else note = further > 0 ? `Dims walk ${further} tiles further.` : 'Does not make their way longer.';
    }
    buildCard(card, px, py, plan.kind, this.v, note, refused);
  }

  private async orders(g: GlimUnit): Promise<void> {
    const other: Stance = g.stance === 'front' ? 'back' : 'front';
    const items = [
      { label: `Fight from the ${STANCE_NAME[other]}`, disabled: !stancesOf(g.glim).includes(other) },
      { label: 'New post' },
      { label: 'Call back', right: `+${Math.floor(this.v.roster[g.slot].cost / 2)}` },
    ];
    const i = await ui.menu({ x: this.cursor.x < 15 ? 316 : 12, y: 20, w: 152, title: displayName(g.glim), items });
    if (i === 0) this.done(this.v.setStance(g.id, other), 'confirm');
    else if (i === 1) {
      this.moving = g.id;
      this.say('Where to? Z: here   X: stay');
    } else if (i === 2) this.done(this.v.recall(g.id) ? null : 'Not now.', 'throw');
  }

  private async pauseMenu(): Promise<void> {
    if (this.v.night.endless) return this.watchMenu();
    const i = await ui.menu({ x: 165, y: 80, w: 150, rowH: 16, title: 'Vigil', items: [{ label: 'Go on' }, { label: 'Start over' }, { label: 'Change Glims' }, { label: 'Back to the anvil' }] });
    if (i === 1) this.begin();
    else if (i === 2) await this.prepare(this.night);
    else if (i === 3) await this.camp();
  }

  /** The Long Watch has no dawn, so the player says when it is enough. */
  private async watchMenu(): Promise<void> {
    const begun = this.v.time > 0;
    const i = await ui.menu({ x: 165, y: 80, w: 150, rowH: 16, title: 'The Long Watch', items: [{ label: 'Go on' }, { label: begun ? 'End the watch' : 'Back to the anvil' }] });
    if (i !== 1) return;
    if (!begun) return this.camp();
    this.v.endWatch();
    return this.finish();
  }

  private async quit(): Promise<void> {
    await ui.fade(1);
    if (this.leave) return this.leave(this.morning);
    this.scene.launch('Title');
    this.scene.stop();
  }

  // ── Time ────────────────────────────────────────────────

  override update(_t: number, ms: number): void {
    if (!this.v) return;
    if (!this.busy) this.moveCursor(ms);
    this.v.lantern = { ...this.cursor };
    if (!this.busy && !this.paused && !this.v.result) {
      this.acc += (ms / 1000) * STEPS_PER_SECOND * (input.held.has('run') ? FAST : 1);
      for (let n = 0; this.acc >= 1 && !this.v.result; n++) {
        this.acc = n < MAX_STEPS ? this.acc - 1 : 0;
        for (const e of this.v.step()) this.show(e);
      }
      this.showTip(ms);
      if (this.v.result) void this.guard(() => this.finish());
    }
    this.draw(ms);
  }

  private moveCursor(ms: number): void {
    const dir = input.dir();
    if (!dir) {
      this.lastDir = '';
      return;
    }
    if (dir !== this.lastDir) this.held = -HOLD_DELAY;
    else {
      this.held += ms;
      if (this.held < 0) return;
      this.held -= HOLD_REPEAT;
    }
    this.lastDir = dir;
    const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
    this.cursor.x = Phaser.Math.Clamp(this.cursor.x + dx, 0, this.built.w - 1);
    this.cursor.y = Phaser.Math.Clamp(this.cursor.y + dy, 0, this.built.h - 1);
  }

  private async finish(): Promise<void> {
    const { won } = this.v.result!;
    this.tipBox.removeAll(true);
    if (this.v.night.endless) return this.finishWatch();
    if (won) {
      audio.sfx('dawn');
      ui.flash(UI.accent, 900, 0.6);
      this.tint.setFillStyle(DAWN_TINT);
    } else {
      audio.sfx('faint');
      this.tint.setFillStyle(hex(RAMPS.slate[0]));
    }
    this.draw(0);
    await ui.wait(1500);
    audio.fanfare(won ? 'victory' : 'chapter');
    const morning = rewardNight(session.state, this.v, levelCap(session.state));
    const b = ui.box(190);
    summary(b, this.v, 60, 18, 360, morning.cinders);
    if (won) {
      ui.text(b, 240, 170, 'Z: Go on', UI.text, 0.5);
      await ui.key(['ok', 'back']);
      b.destroy();
      this.showHud(false);
      const field = VIGIL_FIELDS[this.v.night.field];
      this.morning = field.morning;
      await morningRewards(this.v, morning, field);
      return this.leave && morning.first && this.v.night.finale ? this.quit() : this.camp();
    }
    const offer = loseNight(session.state.vigil, this.v.night);
    save();
    if (offer) await this.offerLight();
    const i = await ui.menu({ x: 150, y: 167, w: 180, rowH: 16, cancel: false, parent: b, items: [{ label: 'Try again' }, { label: 'Change Glims' }, { label: 'Back to the anvil' }] });
    b.destroy();
    if (i === 1 && (await this.prepare(this.night))) return;
    if (i) return this.camp();
    this.begin();
  }

  /** Brannoc helps with a night that was lost again and again. It costs nothing. */
  private async offerLight(): Promise<void> {
    const question = `That one is stubborn. Shall I bring more coal? You begin with ${HELP_LIGHT} more light until you win it. It costs nothing.`;
    if ((await ui.ask(question, ['Yes, please', 'No, thanks'], 'Warden Brannoc')) !== 0) return;
    acceptHelp(session.state.vigil, this.v.night);
    audio.sfx('confirm');
    save();
  }

  /** The end of a Long Watch: the score, and whether it is the best so far. */
  private async finishWatch(): Promise<void> {
    audio.sfx('faint');
    this.tint.setFillStyle(hex(RAMPS.slate[0]));
    this.draw(0);
    await ui.wait(1200);
    const end = rewardWatch(session.state.vigil, this.v);
    audio.fanfare(end.record ? 'victory' : 'chapter');
    if (this.v.stats.giants) this.morning = VIGIL_FIELDS[this.v.night.field].morning;
    save();
    const b = ui.box(190);
    summary(b, this.v, 60, 18, 360, end.cinders, end);
    const i = await ui.menu({ x: 150, y: 167, w: 180, rowH: 16, cancel: false, parent: b, items: [{ label: 'Keep another watch' }, { label: 'Change Glims' }, { label: 'Back to the anvil' }] });
    b.destroy();
    if (i === 1 && (await this.prepare(this.night))) return;
    if (i) return this.camp();
    this.begin();
  }

  // ── What happens ────────────────────────────────────────

  private show(e: VigilEvent): void {
    switch (e.t) {
      case 'attack': {
        const [a, b] = [this.views.get(e.by), this.views.get(e.to)];
        if (!a || !b) return;
        if (e.contact) {
          const k = 6 / Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
          this.tweens.add({ targets: a.lunge, x: (b.x - a.x) * k, y: (b.y - a.y) * k, duration: 70, yoyo: true });
        } else this.shoot(a, b, TYPE_INFO[e.type].color);
        return;
      }
      case 'damage': {
        const w = this.views.get(e.id);
        if (!w) return;
        if (this.v.dims.some((d) => d.id === e.id && d.echo)) this.tip('echo');
        this.float(w.x, w.y - 18, `${e.amount}${e.crit ? '!' : ''}`, e.eff === 'strong' ? UI.accent : e.eff === 'weak' ? UI.textDim : UI.text);
        w.spr.setTintFill(0xffffff);
        this.time.delayedCall(60, () => w.spr.active && w.spr.clearTint());
        audio.sfx(e.eff === 'strong' ? 'hit' : 'weak');
        return;
      }
      case 'reaction': {
        const r = REACTIONS.find((q) => q.id === e.reaction)!;
        const [x, y] = [e.x * TILE + 8, e.y * TILE + 8];
        this.float(x, y - 26, `${r.name}!`, TYPE_INFO[r.pair[0]].light, 900);
        r.pair.forEach((type, i) => this.ring(x, y, TYPE_INFO[type].color, r.spreadAll ? 34 : 20, i * 60));
        this.tip('reaction');
        return audio.sfx('reaction');
      }
      case 'support': {
        const w = this.views.get(e.by);
        const mv = MOVES[e.move];
        if (w) this.float(w.x, w.y - 26, mv.name, TYPE_INFO[mv.type].light, 700);
        for (const id of e.to) {
          const t = this.views.get(id);
          if (t) this.ring(t.x, t.y - 6, TYPE_INFO[mv.type].color, 10);
        }
        return;
      }
      case 'heal': {
        const w = this.views.get(e.id);
        if (w) this.float(w.x, w.y - 18, `+${e.amount}`, UI.hpGood);
        return;
      }
      case 'pulse': {
        const b = this.v.builds.find((q) => q.id === e.build);
        const p = b && BUILDS[b.kind].pulse;
        const aura = b && BUILDS[b.kind].aura;
        if (b && p) this.ring(b.x * TILE + 8, b.y * TILE + 8, TYPE_INFO[p.type].color, p.range * TILE);
        if (b && aura) this.ring(b.x * TILE + 8, b.y * TILE + 8, UI.hpGood, aura.range * TILE);
        return;
      }
      case 'spawn': {
        const d = this.v.dims.find((q) => q.id === e.id);
        if (d) tipsFor(d.glim.species, d.boss).forEach((t) => this.tip(t));
        return;
      }
      case 'blow': return this.blow(e.n);
      case 'reminded': return this.remind(e.id);
      case 'faint': {
        const w = this.take(e.id);
        if (w) this.tweens.add({ targets: w.spr, alpha: 0, y: w.spr.y + 6, duration: 350, onComplete: () => w.spr.destroy() });
        this.tip('faint');
        return audio.sfx('faint');
      }
      case 'flame': {
        this.take(e.id)?.spr.destroy();
        this.tip('flame');
        shakeScreen(this, 250, 0.006);
        this.say(e.left ? `A flame went out. ${e.left} left.` : 'The last flame went out.');
        return audio.sfx('down');
      }
      case 'buildHit': {
        const s = this.buildImgs.get(e.build);
        if (s) this.tweens.add({ targets: s, x: s.x + 1, duration: 40, yoyo: true, repeat: 1, onComplete: () => this.placeBuilds() });
        return audio.sfx('bump');
      }
      case 'broke':
        this.tip('broke');
        return audio.sfx('crumble');
      case 'wave': {
        if (!e.boss) return audio.sfx('alert');
        audio.sfx('giant');
        shakeScreen(this, 700, 0.008);
        return this.say('The ground shakes...');
      }
      case 'relit':
        audio.sfx('relight');
        return this.say(`A flame burns again! ${e.left} are lit.`);
      default: return;
    }
  }

  /** One of Brannoc's eleven blows: a wave of light over the whole field. */
  private blow(n: number): void {
    const c = this.add.circle(ANVIL.x, ANVIL.y, 6).setStrokeStyle(3, hex(n % 2 ? UI.accent : RAMPS.red[4])).setDepth(1140);
    this.tweens.add({ targets: c, radius: 420, alpha: 0.1, duration: 650, onComplete: () => c.destroy() });
    this.tweens.add({ targets: this.brannoc, y: BRANNOC.y - 4, duration: 60, yoyo: true });
    shakeScreen(this, 120, 0.004);
    const t = this.add.bitmapText(ANVIL.x, ANVIL.y - 34, 'glim', `${n}`, 18).setOrigin(0.5).setTint(hex(UI.accent)).setDepth(1200);
    this.tweens.add({ targets: t, y: t.y - 6, alpha: 0, delay: 120, duration: 150, onComplete: () => t.destroy() });
    audio.sfx('anvil');
  }

  /** Removes a fighter's view, but leaves its sprite for a last animation. */
  private take(id: number): View | undefined {
    const w = this.views.get(id);
    this.views.delete(id);
    w?.shadow.destroy();
    return w;
  }

  /** The Dim remembers: its color comes back, it hops and runs home. */
  private remind(id: number): void {
    const w = this.take(id);
    if (!w) return;
    const species = w.spr.getData('species') as string;
    w.spr.clearTint().setAlpha(1).setTexture(glimKey(this, species, false, !w.big), w.big ? 0 : ROW.right * 2);
    this.ring(w.x, w.y - 6, UI.accent, 14);
    audio.sfx('sparkle');
    this.tweens.add({ targets: w.spr, y: w.spr.y - 8, duration: 130, yoyo: true, repeat: 1 });
    this.tweens.add({ targets: w.spr, x: w.spr.x + 70, alpha: 0, delay: 540, duration: 700, onComplete: () => w.spr.destroy() });
  }

  private float(x: number, y: number, s: string, color: string, ms = 550): void {
    const t = this.add.bitmapText(Math.round(x), Math.round(y), 'glim', s, 9).setOrigin(0.5, 0).setTint(hex(color)).setDepth(1200);
    this.tweens.add({ targets: t, y: y - 9, alpha: { from: 1, to: 0.2 }, duration: ms, onComplete: () => t.destroy() });
  }

  private shoot(a: View, b: View, color: string): void {
    const p = this.add.image(a.x, a.y - 8, 'ui/particles', 3).setTint(hex(color)).setDepth(1150);
    this.tweens.add({ targets: p, x: b.x, y: b.y - 6, duration: 140, onComplete: () => p.destroy() });
  }

  private ring(x: number, y: number, color: string, r: number, delay = 0): void {
    const c = this.add.circle(x, y, 3).setStrokeStyle(2, hex(color)).setDepth(1140);
    this.tweens.add({ targets: c, radius: r, alpha: 0, delay, duration: 320, onComplete: () => c.destroy() });
  }

  // ── Drawing ─────────────────────────────────────────────

  private draw(ms: number): void {
    const blink = Math.floor(this.time.now / 300) % 2;
    for (const a of this.built.anims) {
      const t = this.layers[a.layer === 'ground' ? 0 : 1].getTileAt(a.i % this.built.w, Math.floor(a.i / this.built.w));
      if (t) t.index = a.frames[blink % a.frames.length];
    }
    this.placeBuilds(blink);
    this.marks.clear();
    this.ground.clear();
    this.drawRoute();
    const alive = new Set<number>();
    for (const f of [...this.v.glims, ...this.v.dims]) {
      alive.add(f.id);
      this.drawUnit(f, ms);
    }
    for (const id of [...this.views.keys()]) if (!alive.has(id)) this.take(id)?.spr.destroy();
    this.drawCursor();
    this.drawPlan();
    const flick = 0.92 + 0.08 * Math.sin(this.time.now / 180);
    this.fireGlow.setAlpha((0.25 + 0.75 * (this.v.flames / this.v.maxFlames)) * flick);
    this.drawTexts();
    this.drawHover();
  }

  private placeBuilds(blink = 0): void {
    const now = new Set(this.v.builds.map((b) => b.id));
    for (const [id, s] of this.buildImgs) if (!now.has(id)) {
      s.destroy();
      this.buildImgs.delete(id);
    }
    for (const b of this.v.builds) {
      const s = this.buildImgs.get(b.id) ?? this.add.sprite(0, 0, 'ui/builds').setOrigin(0.5, 1).setDepth(10 + b.y);
      this.buildImgs.set(b.id, s);
      s.setFrame(buildFrame(b.kind) + (b.hp < b.maxHp / 2 ? 2 : 0) + blink);
      if (!this.tweens.isTweening(s)) s.setPosition(b.x * TILE + 8, (b.y + 1) * TILE);
    }
  }

  /** Small dots show the way the Dims will take. */
  private drawRoute(): void {
    const phase = Math.floor(this.time.now / 250) % 4;
    const planned = this.planRoutes.length > 0;
    const size = planned ? 3 : 2;
    const color = hex(planned ? RAMPS.teal[2] : UI.accent);
    for (const route of planned ? this.planRoutes : this.v.gates.map((g) => this.v.route(g))) route.forEach((p, i) =>
      this.ground.fillStyle(color, (i + phase) % 4 === 0 ? 0.9 : planned ? 0.5 : 0.2).fillRect(p.x * TILE + 7, p.y * TILE + 7, size, size));
  }

  private drawUnit(f: GlimUnit | DimUnit, ms: number): void {
    const dim = f.side === 'dim';
    const big = dim && f.boss;
    const x = f.x * TILE + 8;
    const y = f.y * TILE + 15 - (f.side === 'glim' && f.wall !== null ? WALL_HEIGHT : 0);
    let w = this.views.get(f.id);
    if (!w) {
      const key = dim ? dimKey(this, f.glim.species, !big) : glimKey(this, f.glim.species, false, true);
      const spr = this.add.sprite(x, y, key, 0).setOrigin(0.5, 1).setData('species', f.glim.species);
      w = { spr, shadow: this.add.image(x, y, 'ui/shadow').setAlpha(0.3).setDepth(5).setScale(big ? 2.5 : 1), row: dim ? ROW.left : ROW.right, x, y, lunge: { x: 0, y: 0 }, big };
      this.views.set(f.id, w);
    }
    const [dx, dy] = [x - w.x, y - w.y];
    const walking = ms > 0 && Math.hypot(dx, dy) > 0.05;
    if (walking) w.row = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? ROW.right : ROW.left) : dy > 0 ? ROW.down : ROW.up;
    w.x = x;
    w.y = y;
    const step = Math.floor(this.time.now / (walking ? 160 : 480)) % 2;
    const lift = dim && f.flies ? 5 + Math.round(Math.sin(this.time.now / 200 + f.id) * 2) : 0;
    w.spr.setFrame(big ? step : w.row * 2 + step).setPosition(Math.round(x + w.lunge.x), Math.round(y + w.lunge.y - lift)).setDepth(10 + f.y + (f.side === 'glim' ? 0.1 : 0));
    w.shadow.setPosition(Math.round(x), Math.round(y - 1));
    const unseen = dim && f.hidden;
    w.spr.setAlpha(unseen ? 0.15 : 1);
    w.shadow.setVisible(!unseen);
    if (unseen) return;
    const tall = big ? 60 : SPECIES[f.glim.species].overworld.size;
    this.drawMarks(f, Math.round(x), Math.round(y - lift - tall - 3), big ? 36 : 14);
  }

  /** HP, Echo and status above a fighter. */
  private drawMarks(f: GlimUnit | DimUnit, x: number, y: number, width: number): void {
    const g = this.marks;
    const frac = f.hp / f.maxHp;
    if (f.side === 'glim' || frac < 1) {
      g.fillStyle(hex(UI.bg)).fillRect(x - width / 2 - 1, y - 1, width + 2, 4);
      g.fillStyle(hex(f.side === 'glim' ? ui.hpColor(frac) : RAMPS.slate[2])).fillRect(x - width / 2, y, Math.max(1, Math.round(width * frac)), 2);
    }
    if (f.side === 'dim' && f.echo) {
      g.fillStyle(hex(UI.bg)).fillCircle(x, y - 5, 3.5);
      g.fillStyle(hex(TYPE_INFO[f.echo.type].color)).fillCircle(x, y - 5, 2.5);
    }
    if (f.status) {
      const c = { burn: RAMPS.red[3], poison: RAMPS.purple[3], chill: RAMPS.blue[4], daze: RAMPS.gold[1], sleep: RAMPS.slate[2] }[f.status.id];
      g.fillStyle(hex(c)).fillRect(x + width / 2 + 2, y - 1, 3, 4);
    }
  }

  private drawCursor(): void {
    const { x, y } = this.cursor;
    this.glow.setPosition(x * TILE + 8, y * TILE + 8).setScale((GLOW_RANGE * 2 * TILE) / 80 * 1.2);
    const mover = this.v.glims.find((g) => g.id === this.moving);
    if (this.moving !== null && !mover) this.moving = null;
    const shown = mover ?? this.unitHere();
    if (shown) {
      // Its post, and how far it goes from there.
      this.ground.lineStyle(1, hex(UI.accent), 0.5).strokeCircle(shown.post.x * TILE + 8, shown.post.y * TILE + 8, 3 * TILE);
    }
    const s = 1 + (Math.floor(this.time.now / 300) % 2);
    const [l, t, r, b] = [x * TILE - s, y * TILE - s, x * TILE + 15 + s, y * TILE + 15 + s];
    const g = this.marks.fillStyle(hex(mover ? RAMPS.teal[2] : UI.accent));
    for (const [cx, cy, ex, ey] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
      g.fillRect(ex > 0 ? cx : cx - 4, cy, 5, 1);
      g.fillRect(cx, ey > 0 ? cy : cy - 4, 1, 5);
    }
  }

  private reachRing(x: number, y: number, tiles: number, color: string): void {
    const [cx, cy, r] = [x * TILE + 8, y * TILE + 8, tiles * TILE];
    this.ground.fillStyle(hex(color), 0.1).fillCircle(cx, cy, r).lineStyle(1, hex(color), 0.8).strokeCircle(cx, cy, r);
  }

  /** How far things reach: what is being planned, or the structure under the lantern. Lines join towers that react. */
  private drawPlan(): void {
    for (const t of this.labels) t.destroy();
    this.labels = [];
    const { x, y } = this.cursor;
    if (this.plan && 'slot' in this.plan) {
      const { slot, stance } = this.plan;
      const reach = attackReach(this.v.roster[slot].glim.moves, stance, !!this.v.buildAt(x, y));
      return this.reachRing(x, y, stance === 'front' ? LEASH : reach, RAMPS.teal[2]);
    }
    const kind = this.plan?.kind ?? this.v.buildAt(x, y)?.kind;
    const { pulse, aura } = kind ? BUILDS[kind] : {};
    if (aura) this.reachRing(x, y, aura.range, UI.hpGood);
    if (!kind || !pulse) return;
    this.reachRing(x, y, pulse.range, TYPE_INFO[pulse.type].color);
    for (const { build, reaction } of this.v.partners({ kind, x, y })) {
      this.marks.lineStyle(1, hex(UI.accent), 0.9).lineBetween(x * TILE + 8, y * TILE + 8, build.x * TILE + 8, build.y * TILE + 8);
      this.labels.push(this.add.bitmapText(((x + build.x) / 2) * TILE + 8, ((y + build.y) / 2) * TILE - 12, 'glim', reaction.name, 9).setOrigin(0.5, 0).setTint(hex(UI.accent)).setDepth(1200));
    }
  }

  private drawWaves(): void {
    const next = this.v.nextWaves(WAVES_SHOWN);
    // Out of the way of the menu, which opens on the side the lantern is not on.
    const left = this.busy && this.cursor.x < 15;
    const key = `${left}${next.map((n) => `${n.wave.at}${n.wave.gate}/${Math.ceil(n.in)}`).join()}`;
    if (key === this.wavesKey) return;
    this.wavesKey = key;
    this.waves.removeAll(true);
    next.forEach(({ wave, in: wait }, i) => waveCard(this.waves, left ? 2 + i * (WAVE_W + 2) : W - 2 - (next.length - i) * (WAVE_W + 2), TOP, WAVE_W, wave, wait, this.v.gates.length > 1));
  }

  private drawTexts(): void {
    const { v } = this;
    this.flames.forEach((r, i) => r.setFillStyle(hex(i < v.flames ? RAMPS.red[4] : UI.panelLight)));
    const endless = !!v.night.endless;
    this.nightBar.setVisible(!endless);
    this.nightBack.setVisible(!endless);
    const part = Math.min(1, v.time / v.night.seconds);
    const at = DUSK * 60 + part * NIGHT_HOURS * 60;
    const m = Math.floor(at / 10) * 10;
    this.texts.time.setText(endless ? `${clockText(v.time)}   Score ${v.score}` : `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
    this.nightBar.setSize(Math.max(1, Math.round(80 * part)), 4);
    this.texts.light.setText(`Light ${Math.floor(v.light)}`);
    this.texts.slots.setText(`Glims ${v.glims.length}/${v.night.slots}`);
    const next = v.nextWaves(1)[0];
    this.texts.next.setText(next ? 'Coming next' : 'Hold on until dawn');
    this.drawWaves();
    this.texts.state.setText(this.paused && !this.busy && !v.result ? 'Paused   M: Go on   I: Info' : '');
    this.texts.blows.setText(v.canStrike ? 'B: Strike' : '');
    for (const [kind, c] of this.buildCells) {
      c.cost.setText(`${BUILDS[kind].cost}`);
      c.icon.setAlpha(v.light >= BUILDS[kind].cost ? 1 : 0.35);
    }
    v.roster.forEach((r, i) => {
      const c = this.glimCells[i];
      const busy = r.unit !== null;
      c.cost.setText(busy ? '' : `${r.cost}`);
      c.strong.setText(!busy && next && strongAgainst(r.glim, r.stance, SPECIES[next.wave.species].types) ? '^' : '');
      const rest = Math.ceil(r.rest);
      c.note.setText(busy ? 'Out' : rest > 0 ? (c.small ? `${rest}` : `Rest ${rest}`) : c.small ? STANCE_NAME[r.stance][0] : STANCE_NAME[r.stance]);
      c.icon.setAlpha(busy ? 0.3 : r.rest > 0 || v.light < r.cost || v.slotsLeft <= 0 ? 0.45 : 1);
    });
  }

  /** Who is under the lantern. */
  private drawHover(): void {
    const { x, y } = this.cursor;
    const f = this.busy ? undefined : this.under();
    const b = f || this.busy ? undefined : this.v.buildAt(x, y);
    const key = f ? `${f.id}/${Math.ceil(f.hp)}/${f.side === 'glim' ? f.stance : f.echo?.type}/${f.status?.id}/${x < 15}` : b ? `b${b.id}/${Math.ceil(b.hp)}/${x < 15}` : '';
    if (key === this.hoverKey) return;
    this.hoverKey = key;
    this.hover.removeAll(true);
    const [px, py] = [x < 15 ? W - 134 : 4, TRAY_Y - 50];
    if (f) {
      ui.panel(this.hover, px, py, 130, 46);
      ui.text(this.hover, px + 8, py + 7, `${f.side === 'dim' ? (f.boss ? 'Giant ' : 'Dim ') : ''}${displayName(f.glim)}`, UI.accent);
      ui.text(this.hover, px + 122, py + 7, `Lv ${f.glim.level}`, UI.textDim, 1);
      f.types.forEach((type, i) => ui.typeTag(this.hover, px + 8 + i * 25, py + 19, type));
      ui.text(this.hover, px + 122, py + 20, `${Math.ceil(f.hp)}/${f.maxHp}`, UI.text, 1);
      const note = f.side === 'glim' ? `${STANCE_NAME[f.stance]}${f.wall !== null ? ', on a wall' : ''}` : f.echo ? `Echo: ${TYPE_INFO[f.echo.type].name}` : 'No Echo';
      ui.text(this.hover, px + 8, py + 32, note, UI.textDim);
      if (f.status) ui.statusChip(this.hover, px + 100, py + 31, f.status.id);
    } else if (b) {
      const d = BUILDS[b.kind];
      const lines = ui.wrap(d.description, CARD_W - 18);
      const h = 30 + lines.length * 11;
      const [bx, by] = [x < 15 ? W - CARD_W - 4 : 4, TRAY_Y - h - 2];
      ui.panel(this.hover, bx, by, CARD_W, h);
      ui.text(this.hover, bx + 9, by + 8, d.name, UI.accent);
      ui.text(this.hover, bx + CARD_W - 9, by + 8, `HP ${Math.ceil(b.hp)}/${b.maxHp}`, UI.text, 1);
      ui.text(this.hover, bx + 9, by + 21, lines.join('\n'));
    }
  }
}
