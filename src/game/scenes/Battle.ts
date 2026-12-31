// Battle presentation. The engine decides everything and returns a list of
// events; this scene collects the player's choices and plays the events back.
import Phaser from 'phaser';
import { ITEMS } from '../../data/items';
import { MOVES, REST_INFO } from '../../data/moves';
import { RAMPS, UI, hex } from '../../data/palette';
import { STATUSES } from '../../data/statuses';
import type { MoveData, StageKey, StatusId, TypeId } from '../../data/schema';
import { REACTIONS, TYPE_INFO } from '../../data/types';
import { Battle as Engine, type Action, type BattleEvent, type BattleResult, type BattleSetup, type Combatant, type EchoState } from '../../engine/battle';
import { displayName, MAX_LEVEL, maxHp, speciesOf } from '../../engine/glim';
import { xpProgress } from '../../engine/levelCap';
import type { Timing } from '../../engine/progression';
import { markSeen } from '../../engine/state';
import { effectivenessLabel, multiplierText, typeMultiplier } from '../../engine/typechart';
import { audio } from '../audio';
import { input, type Handler } from '../input';
import { fieldPage, STAGE_TAG, turnsLeft } from '../fieldPage';
import { glimList } from '../glimList';
import { infoScreen, REACTION_PAGE, STATUS_PAGE, TYPE_PAGE } from '../infoPages';
import { session } from '../session';
import { settings } from '../settings';
import { countText } from '../../engine/state';
import { glimKey, idle, itemIcon, trainerImage } from '../sprites';
import { INFO, shakeScreen, ui, W, type Box, type MenuItem } from '../ui';

export interface BattleData {
  intro: string;
  trainers: string[];
  bg: string;
  done: (r: BattleResult) => void;
  setup: BattleSetup;
}

type Ev<T extends BattleEvent['t']> = Extract<BattleEvent, { t: T }>;

interface Mon {
  dim?: boolean; // a partner that is still half asleep
  id: string;
  side: 0 | 1;
  slot: number;
  spr: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  x: number;
  y: number;
  data: Ev<'send'>;
  hud: Box;
  hudY: number;
  marks: Partial<Record<StageKey, number>>;
}

const BACK = Symbol('back');
/** First of the two frames (unlit, lit) in ui/lanterns; tin is 0. */
const LANTERN_FRAME: Record<string, number> = { brass_lantern: 2, silver_lantern: 4, starglass_lantern: 6 };
/** Particle frame used by each type. */
const PFRAME: Record<TypeId, number> = { ember: 2, tide: 3, grove: 2, stone: 0, volt: 4, gale: 6, frost: 1, shade: 3, plain: 4 };
const EFF_COLOR = { strong: UI.hpGood, weak: UI.hpLow, neutral: UI.textDim };
const INFO_HINT = 'I: Info';
const TILE = 16;
/** Shown as floating text on the target, so the message box skips them. */
const FLOATED = new Set(['A critical hit!', "It's strong!", "It's resisted..."]);

/** How long (ms) a line that a trainer says in battle stays, unless a key is pressed. */
const SPOKEN_HOLD = 2200;

export class BattleScene extends Phaser.Scene {
  private e!: Engine;
  private d!: BattleData;
  private mons = new Map<string, Mon>();
  private panel!: Box;
  private line!: Phaser.GameObjects.BitmapText;
  private badge!: Box;
  private fields!: Box;
  private lamps!: Box;
  /** Lamps on the screen, or -1 before the first look at them. */
  private lampsShown = -1;
  private marks!: Box;
  private mist: Array<Phaser.GameObjects.GameObject | null> = [null, null];
  private lantern: Phaser.GameObjects.Image | null = null;
  /** True while the player decides. Turns left are only shown then: the engine is ahead of what is played back. */
  private choosing = false;
  /** What the player is being asked for; read by the playtest bot. */
  probe = { stage: '', id: '', cur: 0, target: -1, r: 0 };

  constructor() {
    super('Battle');
  }

  create(data: BattleData): void {
    this.d = data;
    this.e = new Engine(data.setup);
    this.mons.clear();
    this.mist = [null, null];
    this.lantern = null;
    this.choosing = false;
    this.probe = { stage: '', id: '', cur: 0, target: -1, r: 0 };
    this.add.image(0, 0, data.bg).setOrigin(0).setScale(1.05).setPosition(-12, -7);
    this.panel = ui.box(60);
    this.badge = ui.box(55);
    this.fields = ui.box(55);
    this.lamps = ui.box(55);
    this.lampsShown = -1;
    this.marks = ui.box(58);
    ui.panel(this.panel, 0, 206, W, 64);
    this.line = ui.text(this.panel, 14, 220, '');
    this.events.once('shutdown', () => {
      for (const m of this.mons.values()) m.hud.destroy();
      for (const b of [this.panel, this.badge, this.fields, this.lamps, this.marks]) b.destroy();
    });
    void this.main();
  }

  private get k(): number {
    return settings.battle ? 0.5 : 1;
  }

  private wait(ms: number): Promise<void> {
    return ui.wait(ms * this.k);
  }

  private tw(cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((r) => this.tweens.add({ ...cfg, duration: Number(cfg.duration ?? 200) * this.k, onComplete: () => r() }));
  }

  // ── flow ─────────────────────────────────────────────────

  private async main(): Promise<void> {
    const start = this.e.start();
    const foes = start.filter((e) => e.t === 'send' && e.side === 1) as Array<Ev<'send'>>;
    const mine = start.filter((e) => e.t === 'send' && e.side === 0) as Array<Ev<'send'>>;
    const rest = start.filter((e) => e.t !== 'send');
    const trainer = this.d.setup.kind === 'trainer';
    if (trainer) {
      const ts = this.d.trainers.map((t, i, a) => trainerImage(this, t, 560, 132).setData('x', a.length > 1 ? 325 + i * 84 : 370));
      await ui.fade(0, 200);
      await Promise.all(ts.map((t) => this.tw({ targets: t, x: t.getData('x'), duration: 420, ease: 'Quad.out' })));
      await this.say(this.d.intro, 700);
      await Promise.all(ts.map((t) => this.tw({ targets: t, x: 580, duration: 300, ease: 'Quad.in' })));
      ts.forEach((t) => t.destroy());
      for (const s of foes) {
        await this.send(s);
        const p = this.e.partyForSlot(1, s.slot);
        await this.say(`${p.name} sent out ${s.name}!`);
      }
    } else {
      await Promise.all([ui.fade(0, 200), ...foes.map((s) => this.send(s, true))]);
      if (foes.some((f) => f.alt)) {
        audio.sfx('sparkle');
        await this.say('It has unusual colors!', 600);
      }
      await this.say(this.d.intro, 700);
    }
    for (const s of mine) {
      const p = this.e.partyForSlot(0, s.slot);
      await this.send(s);
      await this.say(p.controller === 'player' ? `Go, ${s.name}!` : p.wakes?.enters ?? `${p.name} sent out ${s.name}!`, p.wakes ? SPOKEN_HOLD : undefined);
    }
    await this.play(rest);
    while (!this.e.result) {
      const acts = await this.choose();
      for (const [id, a] of acts) if (a.kind === 'bond') acts.set(id, { ...a, timing: await this.ring() });
      await this.play(this.e.submitTurn(acts));
      for (const slot of this.e.pendingReplacements()) {
        const i = await this.pickSwap('Who goes next?', [], false);
        await this.play(this.e.submitReplacement(slot, i as number));
        const m = this.mons.get(`0-${slot}`);
        if (m) await this.say(`Go, ${m.data.name}!`);
      }
    }
    await this.finish(this.e.result);
  }

  private async finish(r: BattleResult): Promise<void> {
    this.setMarks([]);
    if (r.winner === 1) await this.say('Your team has no strength left...', 1100);
    else if (r.reason === 'defeat') {
      audio.fanfare('victory');
      await this.say(this.d.setup.kind === 'trainer' ? `You won against ${this.d.setup.enemies.map((e) => e.name).join(' and ')}!` : 'You won the battle!', 1100);
    }
    this.line.setText('');
    this.d.done(r);
  }

  private async say(text: string, hold = 420): Promise<void> {
    const t = ui.wrap(text, W - 40).join('\n');
    if (settings.battle) this.line.setText(t);
    else await ui.type(this.line, t);
    await ui.keyOr(settings.battle ? 330 + hold * 0.25 : hold);
  }

  // ── sprites & HUD ────────────────────────────────────────

  private spot(side: 0 | 1, slot: number): [number, number] {
    const two = this.e.slots === 2;
    if (side === 1) return two ? [308 + slot * 84, 119 + slot * 5] : [370, 131];
    return two ? [74 + slot * 88, 188 + slot * 7] : [120, 193];
  }

  private async send(s: Ev<'send'>, quiet = false): Promise<void> {
    this.drop(s.id);
    if (s.side === 1 || this.partners(s.uid)) markSeen(session.state, s.species); // foes, and a partner's Glims
    const [x, y] = this.spot(s.side, s.slot);
    const shadow = this.add.image(x, y - 3, 'ui/shadow').setAlpha(0.35).setScale(3, 1.5);
    const spr = this.add.image(x, y, glimKey(this, s.species, s.alt)).setOrigin(0.5, 1).setFlipX(s.side === 0).setDepth(10 + s.slot + (s.side === 0 ? 4 : 0));
    idle(this, spr, 420 + s.slot * 60);
    const hud = ui.box(50);
    const hudY = s.side === 1 ? 6 + s.slot * 34 : this.e.slots === 2 ? 128 + s.slot * 34 : 162;
    const m: Mon = { id: s.id, side: s.side, slot: s.slot, spr, shadow, x, y, data: { ...s }, hud, hudY, marks: {} };
    m.dim = this.partners(s.uid) && !!this.d.setup.ally?.wakes;
    this.mons.set(s.id, m);
    this.drawHud(m);
    hud.x = s.side === 1 ? -170 : 170;
    ui.tweens.add({ targets: hud, x: 0, duration: 260 * this.k, ease: 'Quad.out' });
    if (quiet) {
      spr.x = x + 90;
      await this.tw({ targets: spr, x, duration: 380, ease: 'Quad.out' });
      return;
    }
    audio.sfx('throw');
    this.puff(x, y - 28, UI.accent, 4, 14, 44);
    spr.setTintFill(hex(UI.accent)).setScale(0.1);
    await this.tw({ targets: spr, scale: 1, duration: 240, ease: 'Back.out' });
    this.untint(m);
  }

  /** Whether this Glim is the partner's. Its place can change hands, and the engine is ahead of what is played back. */
  private partners(uid: string): boolean {
    return !!this.d.setup.ally?.glims.some((g) => g.uid === uid);
  }

  /** Back to its own colors, which are dim for a partner that is still half asleep. */
  private untint(m: Mon): void {
    if (m.dim) m.spr.setTint(hex(RAMPS.slate[2]));
    else m.spr.clearTint();
  }

  private drop(id: string): void {
    const m = this.mons.get(id);
    if (!m) return;
    this.mons.delete(id);
    m.spr.destroy();
    m.shadow.destroy();
    m.hud.destroy();
  }

  private drawHud(m: Mon, tag?: string): void {
    const b = m.hud;
    const s = m.data;
    b.removeAll(true);
    const x = m.side === 1 ? 6 : 318;
    const y = m.hudY;
    const w = 156;
    ui.rect(b, x, y, w, 32, UI.bg);
    ui.rect(b, x + 1, y + 1, w - 2, 30, UI.panel);
    ui.rect(b, m.side === 1 ? x + 1 : x + w - 3, y + 1, 2, 30, TYPE_INFO[speciesOf(this.glimOf(s)).types[0]].color);
    const nm = ui.text(b, x + 7, y + 4, s.name, this.partners(m.data.uid) ? RAMPS.teal[2] : UI.text);
    ui.text(b, x + w - 7, y + 4, `Lv${s.level}`, UI.textDim, 1);
    const c = this.choosing ? this.e.byId(m.id) : null;
    if (s.status) ui.statusChip(b, x + 11 + nm.width, y + 3, s.status, c ? turnsLeft(this.e, c) : undefined);
    const f = s.hp / s.maxHp;
    const bw = m.side === 0 ? 88 : 140;
    ui.bar(b, x + 8, y + 16, bw, 4, f, ui.hpColor(f));
    if (m.side === 0) ui.text(b, x + w - 7, y + 13, `${Math.ceil(s.hp)}/${s.maxHp}`, UI.text, 1);
    // Stamina pips, with the types beside them
    const pw = Math.min(8, Math.floor(88 / s.maxStamina));
    for (let i = 0; i < s.maxStamina; i++) ui.rect(b, x + 8 + i * pw, y + 24, pw - 1, 3, i < s.stamina ? UI.stamina : UI.panelLight);
    const { types } = speciesOf(this.glimOf(s));
    types.forEach((t, i) => ui.typeTag(b, x + w - 6 - (types.length - i) * 23, y + 21, t));
    if (m.side === 0 && !this.partners(m.data.uid)) {
      const xf = xpProgress(s, this.d.setup.levelCap ?? MAX_LEVEL);
      ui.rect(b, x + 1, y + 30, Math.round((w - 4) * xf), 1, UI.xp);
    }
    // Stat changes sit outside the box, on the side facing the field.
    const st = (Object.entries(m.marks) as Array<[StageKey, number]>).filter(([, v]) => v);
    st.forEach(([key, v], i) => {
      const label = `${STAGE_TAG[key]}${v > 0 ? '+' : ''}${v}`;
      const cx = m.side === 1 ? x + w + 4 : x - 38;
      const cy = y + i * 11;
      ui.rect(b, cx, cy, 34, 10, v > 0 ? RAMPS.green[1] : RAMPS.red[1]);
      ui.text(b, cx + 17, cy + 2, label, UI.text, 0.5);
    });
    if (tag) {
      const tw = ui.measure(tag) + 10;
      // Below the stat marks, on the side facing the field.
      const ty = y + 21;
      ui.rect(b, x - tw - 2, ty, tw, 11, UI.accent);
      ui.text(b, x - tw + 3, ty + 2, tag, UI.textDark);
    }
  }

  private glimOf(s: Ev<'send'>) {
    return { species: s.species } as Parameters<typeof speciesOf>[0];
  }

  private drawEcho(echo: EchoState | null): void {
    const b = this.badge;
    b.removeAll(true);
    if (!echo) return;
    const x = 218;
    ui.rect(b, x, 6, 78, 17, UI.bg, 0.85);
    ui.rect(b, x, 6, 78, 1, TYPE_INFO[echo.type].color);
    ui.rect(b, x, 22, 78, 1, TYPE_INFO[echo.type].color);
    ui.text(b, x + 7, 11, 'Echo', UI.text);
    ui.typeChip(b, x + 34, 9, echo.type);
    b.setAlpha(0);
    ui.tweens.add({ targets: b, alpha: 1, duration: 160 });
  }

  private drawFields(): void {
    const b = this.fields;
    b.removeAll(true);
    let y = 27;
    const tag = (name: string, turns: number, c: string) => {
      const s = this.choosing && turns ? `${name} ${turns}` : name;
      const w = ui.measure(s) + 10;
      ui.rect(b, 257 - Math.round(w / 2), y, w, 11, c);
      ui.text(b, 257, y + 2, s, UI.text, 0.5);
      y += 13;
    };
    for (const side of [0, 1] as const) {
      if (this.mist[side]) tag(side ? 'Foes in mist' : 'Your side in mist', this.e.mist[side], RAMPS.slate[1]);
      if (this.e.gustLane[side] > 0) tag(side ? 'Foe tailwind' : 'Tailwind', this.e.gustLane[side], RAMPS.teal[0]);
    }
  }

  /** The lamps round the battle, and what the light that is left does to the player's side. */
  private drawLamps(lit: number, count: number): void {
    const b = this.lamps;
    b.removeAll(true);
    const names = this.cache.json.get('tiles/tower') as Record<string, number>;
    const sheet = this.textures.get('tiles/tower');
    const cols = Math.floor(sheet.getSourceImage().width / TILE);
    for (const n of ['floorlamp', 'floorlamp_lit']) if (!sheet.has(n)) sheet.add(n, 0, (names[n] % cols) * TILE, Math.floor(names[n] / cols) * TILE, TILE, TILE);
    const x = W - 10 - count * 17;
    ui.rect(b, x - 4, 5, count * 17 + 7, 33, UI.bg, 0.85);
    for (let i = 0; i < count; i++) b.add(ui.add.image(x + i * 17, 7, 'tiles/tower', i < lit ? 'floorlamp_lit' : 'floorlamp').setOrigin(0));
    const loss = Math.round((count - lit) * this.d.setup.lamps!.loss * 100);
    ui.text(b, x + (count * 17) / 2, 27, loss ? `Your side -${loss}%` : 'All lit', loss ? UI.hpLow : UI.accent, 0.5);
  }

  /** Bobbing arrows over the Glims a choice would affect. */
  private setMarks(ids: string[], strong = false): void {
    this.marks.removeAll(true);
    for (const m of this.mons.values()) this.untint(m);
    for (const id of ids) {
      const m = this.mons.get(id);
      if (!m) continue;
      const y = m.y - 74;
      const a = ui.text(this.marks, m.x, y, '`', UI.accent).setScale(strong ? 2 : 1);
      a.x = Math.round(m.x - a.width / 2);
      ui.tweens.add({ targets: a, y: y + 4, duration: 260, yoyo: true, repeat: -1 });
      if (strong) m.spr.setTint(0xffe0a0);
    }
  }

  // ── choosing actions ─────────────────────────────────────

  private async choose(): Promise<Map<string, Action>> {
    const team = this.e.playerControlled();
    const plan = new Map<string, Action>();
    this.choosing = true;
    this.drawFields();
    this.tags(plan);
    let i = 0;
    while (i < team.length) {
      const c = team[i];
      const a = await this.command(c, plan, i > 0);
      if (a === BACK) {
        i--;
        plan.delete(team[i].id);
        this.tags(plan);
        continue;
      }
      plan.set(c.id, a);
      this.tags(plan);
      if (a.kind === 'run') break; // Running is a team decision.
      i++;
    }
    // Everyone needs an action; a partner waits while you run.
    this.setMarks([]);
    this.line.setText('');
    this.choosing = false;
    this.drawFields();
    for (const m of this.mons.values()) this.drawHud(m);
    return plan;
  }

  /** Shows what each planned Glim will do, with the reaction it would set off. */
  private tags(plan: Map<string, Action>): void {
    for (const m of this.mons.values()) {
      const a = plan.get(m.id);
      const c = this.e.byId(m.id);
      let tag: string | undefined;
      if (a && c) {
        if (a.kind === 'move') {
          const r = this.e.previewReaction(c, a.move, plan).reaction;
          tag = MOVES[a.move].name + (r ? ` > ${r.name}` : '');
        } else tag = { rest: 'Rest', swap: 'Swap', item: 'Item', bond: 'Bond', run: this.runLabel() }[a.kind];
      }
      this.drawHud(m, tag);
    }
  }

  private async command(c: Combatant, plan: Map<string, Action>, canBack: boolean): Promise<Action | typeof BACK> {
    let cur = 0;
    const others = [...plan.values()];
    for (;;) {
      this.setMarks([c.id]);
      this.line.setText(`What will\n${displayName(c.glim)} do?`);
      const bench = this.e.benchFor(0, c.slot).filter((i) => !others.some((o) => o.kind === 'swap' && o.partyIndex === i));
      const planned = (id: string) => others.filter((o) => (o.kind === 'item' || o.kind === 'bond') && o.item === id).length;
      const have = (id: string) => (this.d.setup.infinite?.includes(id) ? Infinity : (this.d.setup.bag?.[id] ?? 0) - planned(id));
      const items = Object.keys(ITEMS).filter((i) => ITEMS[i].usableInBattle && ITEMS[i].use?.kind !== 'lantern' && have(i) > 0);
      const lamps = Object.keys(ITEMS).filter((i) => ITEMS[i].use?.kind === 'lantern' && have(i) > 0);
      const canBond = this.e.canBond() && lamps.length > 0 && !others.some((o) => o.kind === 'bond');
      const list: MenuItem[] = [
        { label: 'Fight' }, { label: 'Item', disabled: !items.length }, { label: 'Bond', disabled: !canBond },
        { label: 'Swap', disabled: !bench.length }, { label: this.runLabel(), disabled: !this.e.canRun() }, { label: 'Team' },
      ];
      this.probe.stage = 'command';
      this.probe.id = c.id;
      const menuBox = this.box();
      ui.text(menuBox, 14, 254, INFO_HINT, UI.textDim);
      const i = await ui.menu({
        x: 190, y: 211, w: 284, rowH: 20, cols: 3, items: list, cursor: cur, cancel: canBack, frame: false, parent: menuBox, allowDisabled: true, info: true,
        onMove: (n) => (cur = n),
      });
      menuBox.destroy();
      this.probe.stage = '';
      if (i === INFO) {
        await this.showInfo();
        continue;
      }
      if (i === -1) return BACK;
      cur = i;
      if (list[i].disabled) {
        audio.sfx('deny');
        ui.toast(this.whyNot(i, lamps.length));
        continue;
      }
      if (i === 0) {
        const a = await this.fight(c, plan);
        if (a !== BACK) return a;
      } else if (i === 1) {
        const a = await this.pickItem(items, have);
        if (a !== BACK) return a;
      } else if (i === 2) {
        const n = lamps.length === 1 ? 0 : await ui.menu({ x: 300, y: 206 - lamps.length * 18 - 28, w: 174, rowH: 18, title: 'Raise which lantern?', items: lamps.map((l) => ({ label: ITEMS[l].name, right: countText(have(l)), icon: itemIcon(l) })) });
        if (n >= 0) return { kind: 'bond', item: lamps[n], timing: 'good' };
      } else if (i === 3) {
        const n = await this.pickSwap(`Swap ${displayName(c.glim)} for...`, others, true);
        if (n !== BACK) return { kind: 'swap', partyIndex: n };
      } else if (i === 4) return { kind: 'run' };
      else await this.showInfo();
    }
  }

  private runLabel(): string {
    return this.d.setup.practice ? 'Give up' : 'Run';
  }

  private whyNot(i: number, lamps: number): string {
    if (i === 1 && this.d.setup.practice) return 'Practice battles are fought without items.';
    if (i === 1) return 'You have nothing to use in battle.';
    if (i === 3) return 'No one else is ready to fight.';
    if (i === 4) return "You can't walk away from a trainer battle.";
    if (this.d.setup.kind === 'trainer') return "These Glims already have a partner.";
    if (!lamps) return 'You are out of lanterns.';
    return this.e.foesOf(this.e.playerControlled()[0]).length > 1 ? 'Bond when only one wild Glim is left.' : 'One lantern at a time.';
  }

  /** Temporary parent so a menu sits with the command panel. The caller destroys it. */
  private box(): Box {
    const b = ui.box(61);
    this.panel.add(b);
    return b;
  }

  /** Writes a move's exact multiplier against each foe, in the order they stand. Returns the width. */
  private drawMults(b: Box, x: number, y: number, mv: MoveData, foes: Combatant[]): number {
    let at = x;
    for (const f of foes) {
      const m = this.multOn(mv, f);
      at += ui.text(b, at, y, multiplierText(m), EFF_COLOR[effectivenessLabel(m)]).width + 8;
    }
    return at - x - 8;
  }

  /** Everyone a move will touch, for the arrows. */
  private reach(c: Combatant, mv: MoveData): string[] {
    const ally = this.e.allyOf(c);
    switch (mv.target) {
      case 'self': return [c.id];
      case 'ally': return ally ? [ally.id] : [];
      case 'allySide': return [c.id, ...(ally ? [ally.id] : [])];
      case 'all': return [...this.e.foesOf(c).map((f) => f.id), ...(ally ? [ally.id] : [])];
      default: return this.e.foesOf(c).map((f) => f.id);
    }
  }

  private lastMove = new Map<string, number>();

  private async fight(c: Combatant, plan: Map<string, Action>): Promise<Action | typeof BACK> {
    const moves = c.glim.moves;
    const n = moves.length + 1;
    const b = ui.box(70);
    const foes = this.e.foesOf(c);
    let cur = Math.min(this.lastMove.get(c.glim.uid) ?? 0, n - 1);
    let target = -1; // index into foes while choosing a target
    const top = 196;
    const draw = () => {
      b.removeAll(true);
      ui.panel(b, 0, top, 296, 74);
      ui.panel(b, 296, top, 184, 74, 'select');
      for (let i = 0; i < n; i++) {
        const y = top + 8 + i * 12;
        const on = i === cur;
        if (on) ui.rect(b, 6, y - 1, 284, 12, UI.panelLight);
        if (on) ui.text(b, 9, y + 1, '{', UI.accent);
        if (i === moves.length) {
          ui.text(b, 74, y + 1, 'Rest', on ? UI.accent : UI.text);
          ui.text(b, 154, y + 1, INFO_HINT, UI.textDim);
          ui.text(b, 284, y + 1, `+${Math.ceil(c.maxStamina / 2)} Stamina`, UI.stamina, 1);
          continue;
        }
        const mv = MOVES[moves[i]];
        const ok = this.e.canUseMove(c, mv.id);
        ui.typeChip(b, 18, y, mv.type);
        ui.categoryIcon(b, 58, y, mv.category);
        ui.text(b, 74, y + 1, mv.name, !ok ? UI.textDim : on ? UI.accent : UI.text);
        const r = this.e.previewReaction(c, mv.id, plan).reaction;
        if (r) ui.text(b, 154, y + 1, `* ${r.name}`, RAMPS.gold[2]);
        else if (mv.category !== 'status') this.drawMults(b, 154, y + 1, mv, foes);
        const cost = this.e.moveCost(c, mv);
        for (let p = 0; p < cost; p++) ui.rect(b, 281 - p * 6, y + 3, 4, 5, ok ? UI.stamina : UI.hpLow);
      }
      this.drawInfo(b, c, cur === moves.length ? null : MOVES[moves[cur]], plan, target >= 0 ? foes[target] : null);
      if (cur < moves.length) this.tags(new Map([...plan, [c.id, { kind: 'move', move: moves[cur] } as Action]]));
      else this.tags(plan);
      if (target >= 0) this.setMarks([foes[target].id], true);
      else this.setMarks(cur === moves.length ? [c.id] : this.reach(c, MOVES[moves[cur]]));
    };
    const end = (a: Action | typeof BACK) => {
      b.destroy();
      this.tags(plan);
      this.lastMove.set(c.glim.uid, cur);
      return a;
    };
    for (;;) {
      draw();
      this.probe = { ...this.probe, stage: 'fight', cur, target };
      const a = await ui.key(['up', 'down', 'left', 'right', 'ok', 'back', 'info']);
      this.probe.stage = '';
      if (a === 'info') {
        audio.sfx('blip');
        await this.showInfo();
        continue;
      }
      if (target >= 0) {
        if (a === 'back') {
          audio.sfx('cancel');
          target = -1;
        } else if (a === 'ok') {
          audio.sfx('confirm');
          return end({ kind: 'move', move: moves[cur], target: foes[target].id });
        } else {
          audio.sfx('blip');
          target = (target + 1) % foes.length;
        }
        continue;
      }
      if (a === 'back') {
        audio.sfx('cancel');
        return end(BACK);
      }
      if (a === 'up' || a === 'down') {
        cur = (cur + (a === 'up' ? n - 1 : 1)) % n;
        audio.sfx('blip');
      } else if (a === 'ok') {
        if (cur === moves.length) {
          audio.sfx('confirm');
          return end({ kind: 'rest' });
        }
        const mv = MOVES[moves[cur]];
        if (!this.e.canUseMove(c, mv.id)) {
          audio.sfx('deny');
          ui.toast(mv.target === 'ally' && !this.e.allyOf(c) ? 'It needs a partner beside it.' : 'Not enough Stamina. Rest to recover.');
          continue;
        }
        audio.sfx('confirm');
        if (mv.target === 'enemy' && foes.length > 1) {
          target = Math.max(0, foes.findIndex((f) => effectivenessLabel(this.multOn(mv, f)) === 'strong'));
          continue;
        }
        return end({ kind: 'move', move: mv.id, target: this.e.targetsFor(c, mv.id)[0] });
      }
    }
  }

  private drawInfo(b: Box, c: Combatant, mv: MoveData | null, plan: Map<string, Action>, target: Combatant | null): void {
    const x = 306;
    const y = 204;
    if (!mv) {
      ui.text(b, x, y + 1, REST_INFO.name, UI.accent);
      ui.para(b, x, y + 14, REST_INFO.description, 164);
      return;
    }
    const foes = this.e.foesOf(c);
    const shown = target ?? (foes.length === 1 && mv.target !== 'self' && mv.target !== 'ally' && mv.target !== 'allySide' ? foes[0] : null);
    ui.categoryIcon(b, x, y - 1, mv.category);
    ui.text(b, x + 17, y + 1, mv.power ? `Power ${mv.power}` : 'Support', UI.text);
    ui.text(b, 470, y + 1, mv.accuracy ? `Accuracy ${mv.accuracy}` : 'Never misses', UI.textDim, 1);
    const r = this.e.previewReaction(c, mv.id, plan).reaction;
    let line = y + 13;
    if (shown && mv.category !== 'status') {
      const nm = ui.text(b, x, line, displayName(shown.glim), UI.text);
      speciesOf(shown.glim).types.forEach((t, i) => ui.typeTag(b, x + nm.width + 6 + i * 23, line - 1, t));
      const mult = this.multOn(mv, shown);
      ui.text(b, 470, line, multiplierText(mult), EFF_COLOR[effectivenessLabel(mult)], 1);
    } else {
      const who = { enemy: 'Hits: one foe', enemies: 'Hits: every foe', all: 'Hits: everyone else', ally: 'Helps: partner', self: 'Helps: itself', allySide: 'Helps: your side' }[mv.target];
      ui.text(b, x, line, target ? `Target: ${displayName(target.glim)}` : who, UI.textDim);
      // A reaction hides the numbers in the list.
      if (r) this.drawMults(b, x + 92, line, mv, foes);
    }
    line += 13;
    const causes = r?.status?.status ?? mv.effects.flatMap((q) => (q.kind === 'status' && q.chance >= 1 ? [q.status] : []))[0];
    const words = [r ? `${r.name}! ${r.description}` : mv.description, causes && `${STATUSES[causes].brief}.`].filter(Boolean).join(' ');
    ui.para(b, x, line, words, 166, r ? RAMPS.gold[2] : UI.text);
  }

  private async pickSwap(title: string, others: Action[], cancel: boolean): Promise<number | typeof BACK> {
    const party = this.d.setup.player.glims;
    const can = (i: number) => party[i].hp > 0 && !this.e.isActive(party[i]) && !others.some((o) => o.kind === 'swap' && o.partyIndex === i);
    this.line.setText('');
    const i = await this.teamList(title, can, (n) => (can(n) ? '' : 'Going in'), cancel);
    return i < 0 ? BACK : i;
  }

  /** The player's team to choose from, starting on the first Glim that can be chosen. */
  private teamList(title: string, can: (i: number) => boolean, note: (i: number) => string = () => '', cancel = true): Promise<number> {
    const party = this.d.setup.player.glims;
    return glimList(party, {
      x: 90, y: 2, title, cancel, cursor: Math.max(0, party.findIndex((_, i) => can(i))),
      disabled: (i) => !can(i),
      note: (i) => (this.e.isActive(party[i]) ? 'Fighting' : note(i)),
      status: (g) => this.e.status.get(g.uid)?.id,
    });
  }

  private async pickItem(items: string[], have: (id: string) => number): Promise<Action | typeof BACK> {
    let cur = 0;
    for (;;) {
      const note = ui.box(210);
      const i = await ui.menu({
        x: 240, y: 206 - items.length * 18 - 14, w: 234, rowH: 18, cursor: cur, items: items.map((id) => ({ label: ITEMS[id].name, right: countText(have(id)), icon: itemIcon(id) })),
        onMove: (n) => {
          note.removeAll(true);
          ui.panel(note, 0, 206, W, 64);
          ui.para(note, 14, 220, ITEMS[items[n]].description, W - 40);
        },
      });
      note.destroy();
      if (i < 0) return BACK;
      cur = i;
      const use = ITEMS[items[i]].use!;
      const party = this.d.setup.player.glims;
      const ok = (n: number) => {
        const g = party[n];
        const act = this.e.all().find((q) => q.glim === g);
        if (use.kind === 'revive') return g.hp <= 0;
        if (g.hp <= 0) return false;
        if (use.kind === 'heal') return g.hp < maxHp(g);
        if (use.kind === 'healFull') return g.hp < maxHp(g) || this.e.status.has(g.uid);
        if (use.kind === 'cure') return this.e.status.has(g.uid);
        if (use.kind === 'stamina') return !!act && act.stamina < act.maxStamina;
        return false;
      };
      const t = await this.teamList(`Use ${ITEMS[items[i]].name} on...`, ok);
      if (t >= 0) return { kind: 'item', item: items[i], partyIndex: t };
    }
  }

  /** Pages about this battle and the rules, back to the same choice afterwards. */
  private async showInfo(): Promise<void> {
    await infoScreen([fieldPage(this.e), STATUS_PAGE, TYPE_PAGE, REACTION_PAGE]);
  }

  // ── bonding ring ─────────────────────────────────────────

  private async ring(): Promise<Timing> {
    const foe = this.e.active[1].find((c) => c && c.glim.hp > 0)!;
    const m = this.mons.get(foe.id)!;
    const cx = m.x;
    const cy = m.y - 30;
    this.line.setText('Press Z when the light meets the ring!');
    const g = this.add.graphics().setDepth(50);
    const goal = 22;
    const s = { r: 78 };
    let pressed = false;
    const h: Handler = (a, rep) => {
      if (!rep && a === 'ok') pressed = true;
    };
    input.push(h);
    let timing: Timing = 'miss';
    // Two passes, the second a little quicker.
    for (const ms of [1250, 950]) {
      s.r = 78;
      const t0 = this.time.now;
      while (!pressed && s.r > 8) {
        s.r = 78 - ((this.time.now - t0) / ms) * 70;
        this.probe.stage = 'ring';
        this.probe.r = s.r;
        const near = Math.abs(s.r - goal);
        g.clear();
        g.fillStyle(hex(UI.accent), 0.12).fillCircle(cx, cy, goal + 8);
        g.lineStyle(3, hex(RAMPS.gold[1]), 0.9).strokeCircle(cx, cy, goal);
        g.lineStyle(2, hex(near <= 3 ? UI.text : near <= 8 ? UI.hpGood : RAMPS.ink[4])).strokeCircle(cx, cy, Math.max(1, s.r));
        await new Promise((r) => this.events.once('update', r));
      }
      if (pressed) break;
    }
    input.remove(h);
    this.probe.stage = '';
    if (pressed) {
      const d = Math.abs(s.r - goal);
      timing = d <= 3.5 ? 'perfect' : d <= 9 ? 'good' : 'miss';
    }
    audio.sfx(timing === 'perfect' ? 'sparkle' : timing === 'good' ? 'confirm' : 'deny');
    this.float(cx, cy - 34, timing === 'perfect' ? 'Perfect!' : timing === 'good' ? 'Good!' : 'Off beat', timing === 'miss' ? UI.textDim : UI.accent, 2);
    await this.wait(420);
    g.destroy();
    return timing;
  }

  // ── event playback ───────────────────────────────────────

  private async play(evs: BattleEvent[]): Promise<void> {
    for (let i = 0; i < evs.length; i++) {
      const e = evs[i];
      switch (e.t) {
        case 'msg':
          if (!FLOATED.has(e.text)) await this.say(e.text, e.spoken ? SPOKEN_HOLD : undefined);
          break;
        case 'send':
          await this.send(e);
          break;
        case 'recall': {
          const m = this.mons.get(e.id);
          if (!m) break;
          audio.sfx('whoosh');
          m.spr.setTintFill(hex(UI.accent));
          await this.tw({ targets: m.spr, scale: 0.1, duration: 200 });
          this.drop(e.id);
          break;
        }
        case 'move': {
          // The "used" and reaction messages are shown with the animation.
          let j = i + 1;
          const used = evs[j];
          if (used?.t === 'msg') {
            await this.say(used.text, 180);
            j++;
          }
          if (evs[j]?.t === 'reaction') {
            await this.reaction((evs[j] as Ev<'reaction'>).reaction, e);
            j += 2;
          }
          i = j - 1;
          await this.animate(e);
          break;
        }
        case 'damage':
          await this.hurt(e);
          break;
        case 'heal': {
          const m = this.mons.get(e.id);
          if (!m) break;
          audio.sfx('heal');
          this.rise(m, UI.hpGood, 1);
          this.float(m.x, m.y - 60, `+${e.amount}`, UI.hpGood);
          await this.hpTo(m, e.hp, e.maxHp);
          break;
        }
        case 'miss': {
          const m = this.mons.get(e.id);
          if (!m) break;
          audio.sfx('whoosh');
          this.float(m.x, m.y - 60, 'Miss', UI.textDim);
          const dx = m.side === 0 ? -14 : 14;
          await this.tw({ targets: m.spr, x: m.x + dx, duration: 100, yoyo: true });
          break;
        }
        case 'protected': {
          const m = this.mons.get(e.id);
          if (m) await this.shield(m, UI.accent);
          break;
        }
        case 'status':
          this.setStatus(e.id, e.status);
          break;
        case 'statusEnd':
          this.setStatus(e.id, null);
          break;
        case 'stage': {
          const m = this.mons.get(e.id);
          if (!m) break;
          m.marks[e.stat] = (m.marks[e.stat] ?? 0) + e.amount;
          this.drawHud(m);
          audio.sfx(e.amount > 0 ? 'up' : 'down');
          this.rise(m, e.amount > 0 ? UI.accent : RAMPS.purple[3], 6, e.amount < 0);
          await this.wait(180);
          break;
        }
        case 'stamina': {
          const m = this.mons.get(e.id);
          if (!m) break;
          const gain = e.value > m.data.stamina;
          m.data.stamina = e.value;
          m.data.maxStamina = e.max;
          this.drawHud(m);
          if (gain) {
            audio.sfx('up');
            this.rise(m, UI.stamina, 0);
            await this.wait(200);
          }
          break;
        }
        case 'faint': {
          const m = this.mons.get(e.id);
          if (!m) break;
          audio.sfx('faint');
          m.shadow.destroy();
          // Sinks out of sight behind the edge of its platform, fading into motes.
          this.puff(m.x, m.y - 24, TYPE_INFO[speciesOf(this.glimOf(m.data)).types[0]].light, 0, 12, 40);
          await this.tw({ targets: m.spr, y: m.y + 18, alpha: 0, duration: 420, ease: 'Quad.in' });
          this.drop(e.id);
          break;
        }
        case 'echo':
          this.drawEcho(e.echo);
          if (e.echo) {
            audio.sfx('echo');
            await this.wait(140);
          }
          break;
        case 'field':
          if (e.effect === 'mist') this.setMist(e.side, e.on);
          if (e.effect === 'shelter' && e.on) for (const m of this.mons.values()) if (m.side === e.side) void this.shield(m, RAMPS.teal[2]);
          this.drawFields();
          await this.wait(150);
          break;
        case 'lamps': {
          const before = this.lampsShown;
          this.lampsShown = e.lit;
          this.drawLamps(e.lit, e.count);
          if (before < 0) break; // the battle has only just begun
          audio.sfx(e.lit < before ? 'deny' : 'waylamp');
          await this.wait(250);
          break;
        }
        case 'wake': {
          const m = this.mons.get(e.id);
          if (!m) break;
          audio.sfx('relight');
          for (let n = 0; n < 3; n++) {
            m.spr.setTintFill(hex(UI.accent));
            this.puff(m.x, m.y - 28, UI.accent, 0, 14, 60);
            await this.wait(110);
            this.untint(m);
            await this.wait(110);
          }
          m.dim = false;
          this.untint(m);
          this.rise(m, RAMPS.gold[2], 4);
          break;
        }
        case 'bondThrow':
          await this.throwLantern(e);
          break;
        case 'bondShake':
          audio.sfx('shake');
          this.lantern?.setFrame(e.n % 2 ? 1 : 0);
          this.puff(this.lantern!.x, this.lantern!.y - 8, UI.accent, 0, 5, 18);
          await this.tw({ targets: this.lantern, angle: 14, duration: 90, yoyo: true, repeat: 1 });
          await this.wait(260);
          break;
        case 'bondResult':
          await this.bondEnd(e.success);
          break;
        case 'run':
          if (e.success) {
            audio.sfx('whoosh');
            const mine = [...this.mons.values()].filter((m) => m.side === 0);
            await this.tw({ targets: mine.flatMap((m) => [m.spr, m.shadow]), x: '-=200', duration: 300, ease: 'Quad.in' });
          }
          break;
        case 'xp': {
          const m = [...this.mons.values()].find((q) => q.side === 0 && q.data.uid === e.uid);
          if (!m) {
            if (e.levels.length) audio.sfx('levelup');
            break;
          }
          this.floatUi(396, m.hudY - 4, `+${e.amount} XP`, UI.xp);
          m.data.xp = e.xp;
          m.data.level = e.level;
          m.data.hp = e.hp;
          m.data.maxHp = e.maxHp;
          if (e.levels.length) {
            audio.sfx('levelup');
            this.rise(m, RAMPS.gold[2], 4);
          }
          this.drawHud(m);
          await this.wait(360);
          break;
        }
        case 'reaction':
        case 'end':
          break;
      }
    }
  }

  private setStatus(id: string, s: StatusId | null): void {
    const m = this.mons.get(id);
    if (!m) return;
    m.data.status = s;
    this.drawHud(m);
    if (s) this.rise(m, { burn: RAMPS.red[3], poison: RAMPS.purple[3], chill: RAMPS.frost[1], daze: RAMPS.gold[2], sleep: RAMPS.slate[2] }[s], s === 'daze' ? 4 : 0);
  }

  private async hpTo(m: Mon, hp: number, max: number): Promise<void> {
    m.data.maxHp = max;
    const ms = Math.min(550, 160 + (Math.abs(m.data.hp - hp) / max) * 700);
    const s = { v: m.data.hp };
    await this.tw({
      targets: s, v: hp, duration: ms,
      onUpdate: () => {
        m.data.hp = s.v;
        if (m.hud.active) this.drawHud(m);
      },
    });
    m.data.hp = hp;
    if (m.hud.active) this.drawHud(m);
  }

  private async hurt(e: Ev<'damage'>): Promise<void> {
    const m = this.mons.get(e.id);
    if (!m) return;
    audio.sfx(e.crit ? 'crit' : e.eff === 'strong' ? 'strong' : e.eff === 'weak' || e.source === 'status' ? 'weak' : 'hit');
    const big = e.crit || e.eff === 'strong';
    const share = e.amount / e.maxHp;
    shakeScreen(this, big ? 220 : 120, Math.min(0.016, 0.003 + share * 0.014) * (big ? 1.3 : 1));
    this.float(m.x, m.y - 58, `${e.amount}`, big ? RAMPS.gold[2] : UI.text, big ? 2 : 1);
    const note = [e.crit ? 'Critical!' : '', e.eff === 'strong' ? 'Strong!' : e.eff === 'weak' ? 'Resisted' : ''].filter(Boolean).join(' ');
    if (note) this.float(m.x, m.y - 78, note, e.crit || e.eff === 'strong' ? UI.accent : UI.textDim);
    if (big) {
      // Hit-stop: hold the impact for a beat.
      m.spr.setTintFill(0xffffff);
      await this.wait(90);
    }
    const flash = async () => {
      for (let i = 0; i < 3; i++) {
        m.spr.setTintFill(i % 2 ? 0xffffff : hex(UI.hpLow));
        await this.wait(45);
        this.untint(m);
        await this.wait(45);
      }
    };
    const kick = m.side === 0 ? -7 : 7;
    void this.tw({ targets: m.spr, x: m.x + kick, duration: 70, yoyo: true });
    await Promise.all([flash(), this.hpTo(m, e.hp, e.maxHp)]);
  }

  // ── animation pieces ─────────────────────────────────────

  private async reaction(id: string, mv: Ev<'move'>): Promise<void> {
    const r = REACTIONS.find((q) => q.id === id)!;
    audio.sfx('reaction');
    const [a, c] = r.pair.map((t) => TYPE_INFO[t]);
    ui.flash(a.light, 260, 0.45);
    shakeScreen(this, 160, 0.004);
    const b = ui.box(80);
    ui.rect(b, 0, 86, W, 34, UI.bg, 0.85);
    ui.rect(b, 0, 86, W, 2, a.color);
    ui.rect(b, 0, 118, W, 2, c.color);
    const t = ui.text(b, 0, 92, r.name, RAMPS.gold[2]).setScale(2);
    t.x = Math.round(240 - t.width / 2);
    ui.text(b, 240, 110, 'Echo reaction', UI.text, 0.5);
    b.setScale(1, 1).setX(-W);
    for (const id2 of mv.targets) {
      const m = this.mons.get(id2);
      if (m) {
        this.puff(m.x, m.y - 28, a.color, PFRAME[r.pair[0]], 10, 46);
        this.puff(m.x, m.y - 28, c.light, PFRAME[r.pair[1]], 10, 34);
      }
    }
    await ui.tweenP({ targets: b, x: 0, duration: 140 * this.k, ease: 'Quad.out' });
    await this.wait(560);
    await ui.tweenP({ targets: b, x: W, duration: 130 * this.k, ease: 'Quad.in' });
    b.destroy();
  }

  private part(x: number, y: number, frame: number, color: string, depth = 30): Phaser.GameObjects.Image {
    return this.add.image(x, y, 'ui/particles', frame).setTint(hex(color)).setDepth(depth);
  }

  private puff(x: number, y: number, color: string, frame: number, n: number, r: number): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
      const d = r * (0.6 + Math.random() * 0.4);
      const p = this.part(x, y, frame, color);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, alpha: 0, duration: (300 + Math.random() * 200) * this.k, ease: 'Quad.out', onComplete: () => p.destroy() });
    }
  }

  private rise(m: Mon, color: string, frame: number, fall = false): void {
    for (let i = 0; i < 9; i++) {
      const y = m.y - (fall ? 54 : 6) - Math.random() * 14;
      const p = this.part(m.x - 26 + Math.random() * 52, y, frame, color).setAlpha(0);
      if (fall && frame === 6) p.setAngle(90);
      this.tweens.add({ targets: p, y: y + (fall ? 40 : -44), alpha: { from: 1, to: 0 }, delay: i * 28 * this.k, duration: 420 * this.k, onComplete: () => p.destroy() });
    }
  }

  private float(x: number, y: number, s: string, color: string, scale = 1): void {
    const ax = Phaser.Math.Clamp(x, 34, W - 34);
    this.floatUi(ax, y, s, color, scale);
  }

  private floatUi(x: number, y: number, s: string, color: string, scale = 1): void {
    const b = ui.box(75);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const o = ui.text(b, 0, y + oy * scale, s, UI.bg).setScale(scale);
      o.x = Math.round(x - o.width / 2) + ox * scale;
    }
    const t = ui.text(b, 0, y, s, color).setScale(scale);
    t.x = Math.round(x - t.width / 2);
    ui.tweens.add({ targets: b, y: -12, duration: 220 * this.k, ease: 'Quad.out' });
    ui.tweens.add({ targets: b, alpha: 0, delay: 620 * this.k, duration: 200, onComplete: () => b.destroy() });
  }

  private async shield(m: Mon, color: string): Promise<void> {
    audio.sfx('shield');
    const g = this.add.graphics().setDepth(40).setPosition(m.x, m.y - 30);
    g.fillStyle(hex(color), 0.25).fillCircle(0, 0, 36).lineStyle(2, hex(color)).strokeCircle(0, 0, 36);
    g.setScale(0.3);
    await this.tw({ targets: g, scale: 1, duration: 160, ease: 'Back.out' });
    await this.tw({ targets: g, alpha: 0, duration: 220 });
    g.destroy();
  }

  private setMist(side: 0 | 1, on: boolean): void {
    this.mist[side]?.destroy();
    this.mist[side] = null;
    if (!on) return;
    const c = this.add.container(side ? 370 : 120, side ? 112 : 172).setDepth(20);
    for (let i = 0; i < 9; i++) {
      const y = -20 + i * 5;
      const r = this.add.rectangle(-60 + ((i * 47) % 120), y, 60 + ((i * 31) % 50), 4, hex(RAMPS.ink[5]), 0.3);
      c.add(r);
      this.tweens.add({ targets: r, x: r.x + (i % 2 ? 26 : -26), duration: 2200 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    this.mist[side] = c;
  }

  private async animate(e: Ev<'move'>): Promise<void> {
    const mv = MOVES[e.move];
    const me = this.mons.get(e.id);
    const ts = e.targets.map((t) => this.mons.get(t)).filter((m): m is Mon => !!m);
    if (!me || !ts.length) return;
    const { color, light } = TYPE_INFO[mv.type];
    const f = PFRAME[mv.type];
    const dir = me.side === 0 ? 1 : -1;
    const mx = me.x;
    const my = me.y - 30;
    const cx = ts.reduce((a, m) => a + m.x, 0) / ts.length;
    const cy = ts.reduce((a, m) => a + m.y - 30, 0) / ts.length;
    switch (mv.anim) {
      case 'strike': {
        await this.tw({ targets: me.spr, x: mx - dir * 10, duration: 110, ease: 'Quad.out' });
        audio.sfx('whoosh');
        await this.tw({ targets: me.spr, x: mx + (cx - mx) * 0.28, y: me.y + (cy + 30 - me.y) * 0.28, duration: 90, ease: 'Quad.in' });
        for (const t of ts) {
          for (let i = 0; i < 3; i++) {
            const s = this.part(t.x - 12 + i * 12, t.y - 40 + i * 8, 7, i === 1 ? light : color, 35).setScale(3).setAlpha(0).setFlipX(dir < 0);
            this.tweens.add({ targets: s, alpha: { from: 1, to: 0 }, delay: i * 35 * this.k, duration: 200 * this.k, onComplete: () => s.destroy() });
          }
          this.puff(t.x, t.y - 30, light, f, 8, 34);
        }
        void this.tw({ targets: me.spr, x: mx, y: me.y, duration: 170, ease: 'Quad.out' });
        break;
      }
      case 'projectile': {
        audio.sfx('throw');
        void this.tw({ targets: me.spr, x: mx - dir * 5, duration: 70, yoyo: true });
        await Promise.all(ts.flatMap((t) => [0, 1, 2, 3].map(async (i) => {
          await this.wait(i * 55);
          const p = this.part(mx + dir * 24, my, f, i % 2 ? light : color, 35).setScale(i === 0 ? 2 : 1);
          const s = { q: 0 };
          await this.tw({
            targets: s, q: 1, duration: 260,
            onUpdate: () => p.setPosition(Phaser.Math.Linear(mx + dir * 24, t.x, s.q), Phaser.Math.Linear(my, t.y - 30, s.q) - Math.sin(s.q * Math.PI) * 24).setAngle(s.q * 360),
          });
          p.destroy();
        })));
        for (const t of ts) this.puff(t.x, t.y - 30, light, f, 10, 32);
        break;
      }
      case 'burst': {
        audio.sfx('up');
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const p = this.part(mx + Math.cos(a) * 44, my + Math.sin(a) * 36, f, i % 2 ? color : light, 35);
          this.tweens.add({ targets: p, x: mx, y: my, duration: 260 * this.k, ease: 'Quad.in', onComplete: () => p.destroy() });
        }
        await this.wait(280);
        audio.sfx('whoosh');
        for (const t of ts) {
          this.puff(t.x, t.y - 30, color, f, 16, 58);
          this.puff(t.x, t.y - 30, light, 3, 10, 34);
          const g = this.add.graphics().setDepth(34).setPosition(t.x, t.y - 30);
          g.fillStyle(hex(light), 0.8).fillCircle(0, 0, 30);
          g.setScale(0.2);
          void this.tw({ targets: g, scale: 1.3, alpha: 0, duration: 240 }).then(() => g.destroy());
        }
        await this.wait(130);
        break;
      }
      case 'wave': {
        audio.sfx('splash');
        for (let i = 0; i < 3; i++) {
          const g = this.add.graphics().setDepth(34).setPosition(mx + dir * 20, my);
          g.lineStyle(4 - i, hex(i % 2 ? light : color)).strokeEllipse(0, 0, 40, 56);
          g.setScale(0.3);
          void this.tw({ targets: g, x: cx, y: cy, scale: 1.5, alpha: { from: 1, to: 0.2 }, delay: i * 70, duration: 340, ease: 'Sine.in' }).then(() => g.destroy());
          for (let n = 0; n < 5; n++) {
            const p = this.part(mx + dir * 24, my - 20 + n * 10, f, light, 35);
            this.tweens.add({ targets: p, x: cx + dir * 30, y: cy - 24 + n * 12, alpha: 0.2, delay: i * 70 * this.k, duration: 360 * this.k, onComplete: () => p.destroy() });
          }
        }
        await this.wait(400);
        break;
      }
      case 'heal':
        // Draining moves pull motes back from the target.
        if (mv.category !== 'status') {
          for (const t of ts) for (let i = 0; i < 8; i++) {
            const p = this.part(t.x - 16 + Math.random() * 32, t.y - 46 + Math.random() * 32, f, i % 2 ? color : light, 35);
            this.tweens.add({ targets: p, x: mx, y: my, delay: i * 30 * this.k, duration: 300 * this.k, ease: 'Quad.in', onComplete: () => p.destroy() });
          }
          audio.sfx('whoosh');
          await this.wait(380);
        } else {
          for (const t of ts) this.rise(t, light, 1);
          await this.wait(220);
        }
        break;
      case 'shield':
        await Promise.all(ts.map((t) => this.shield(t, light)));
        break;
      case 'buff': {
        void this.tw({ targets: me.spr, y: me.y - 7, duration: 90, yoyo: true });
        this.puff(mx, my, light, f, 10, 36);
        await this.wait(200);
        if (mv.target === 'enemy') for (const t of ts) this.rise(t, color, f, true);
        await this.wait(120);
        break;
      }
    }
  }

  // ── lantern ──────────────────────────────────────────────

  private bondMon: Mon | null = null;

  private async throwLantern(e: Ev<'bondThrow'>): Promise<void> {
    const m = (this.bondMon = this.mons.get(e.target) ?? null);
    if (!m) return;
    const base = LANTERN_FRAME[e.item] ?? 0;
    const l = (this.lantern = this.add.image(120, 150, 'ui/lanterns', base).setScale(2).setDepth(32).setOrigin(0.5, 0));
    if (base) l.setData('b', base);
    audio.sfx('throw');
    const s = { q: 0 };
    await this.tw({ targets: s, q: 1, duration: 460, onUpdate: () => l.setPosition(Phaser.Math.Linear(120, m.x, s.q), Phaser.Math.Linear(150, m.y - 92, s.q) - Math.sin(s.q * Math.PI) * 40) });
    l.setFrame(base + 1);
    audio.sfx('sparkle');
    const beam = this.add.graphics().setDepth(5);
    beam.fillStyle(hex(UI.accent), 0.3).fillTriangle(m.x, m.y - 66, m.x - 40, m.y, m.x + 40, m.y);
    m.spr.setTintFill(hex(UI.accent));
    await this.tw({ targets: m.spr, scale: 0.12, y: m.y - 62, duration: 380, ease: 'Quad.in' });
    m.spr.setVisible(false);
    beam.destroy();
    await this.wait(260);
  }

  private async bondEnd(ok: boolean): Promise<void> {
    const m = this.bondMon;
    const l = this.lantern;
    if (!m || !l) return;
    if (ok) {
      l.setFrame((l.getData('b') ?? 0) + 1);
      audio.sfx('bonded');
      ui.flash(UI.accent, 400, 0.6);
      this.puff(l.x, l.y + 16, UI.accent, 4, 18, 70);
      this.puff(l.x, l.y + 16, RAMPS.gold[2], 0, 12, 44);
      await this.wait(700);
      return;
    }
    audio.sfx('break');
    this.puff(l.x, l.y + 16, RAMPS.ink[4], 0, 10, 40);
    l.destroy();
    this.lantern = null;
    m.spr.setVisible(true);
    await this.tw({ targets: m.spr, scale: 1, y: m.y, duration: 220, ease: 'Back.out' });
    this.untint(m);
  }

  // Playtest hooks.
  moveData(id: string): MoveData {
    return MOVES[id];
  }
  multOn(mv: MoveData, foe: Combatant): number {
    return typeMultiplier(mv.type, speciesOf(foe.glim).types);
  }
  get engine(): Engine {
    return this.e;
  }
}

