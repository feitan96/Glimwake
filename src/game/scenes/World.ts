import Phaser from 'phaser';
import { MAPS } from '../../data/maps';
import { ENDED, EPILOGUES } from '../../data/maps/theEnding';
import { ITEMS } from '../../data/items';
import { QUESTS } from '../../data/quests';
import { TRAINERS } from '../../data/trainers';
import { SPECIES } from '../../data/species';
import type { Cmd, EndingId, MapData, NpcDef, RaceDef } from '../../data/mapSchema';
import type { TrainerData } from '../../data/schema';
import type { RematchData } from '../../data/rematches';
import { RAMPS, UI } from '../../data/palette';
import { buildMap, type BuiltMap } from '../../engine/mapgrid';
import { createGlim, healFull, type GlimInstance } from '../../engine/glim';
import { formAtLevel } from '../../engine/progression';
import type { BattleResult, BattleSetup, PartyRef } from '../../engine/battle';
import { beamPath, type BeamPath } from '../../engine/beam';
import { followsClock, npcNow, restTargets, restUntil } from '../../engine/daytime';
import { rematchTrainer } from '../../engine/rematch';
import { levelCap } from '../../engine/levelCap';
import { claimAreas } from '../../engine/journal';
import { arrivalAt, markFound } from '../../engine/travel';
import { hasTide, tideIsLow } from '../../engine/tide';
import { slideOn } from '../../engine/ice';
import { gustState, PACE, windPush } from '../../engine/wind';
import { bondSteps, currentQuest, dueQuests } from '../../engine/quests';
import { addItem, INFINITE_ITEMS, isInfinite, isNight, MINUTES_PER_REAL_SECOND, receiveGlim, removeItem, type Facing } from '../../engine/state';
import { Actor, DIRS, EMOTE, OPP, TILE, dirTo } from '../actor';
import { audio } from '../audio';
import { ClockHud } from '../clockHud';
import { Companion } from '../companion';
import { RaceHud } from '../raceHud';
import { input, type Action } from '../input';
import { evolveReady, learnAll, welcome } from '../growth';
import { endCard, starterSelect, mainMenu, mapScreen } from '../screens';
import { rematchScreen } from '../rematchScreen';
import { shopScreen } from '../shopScreen';
import { vaultScreen } from '../vaultScreen';
import { check, fillText, rivalId, save, session, setStarter, usable } from '../session';
import { settings } from '../settings';
import { Snowfall } from '../snowfall';
import { glimKey, itemIcon } from '../sprites';
import { shakeScreen, ui } from '../ui';
import { WildManager, type Wild } from '../wild';
import type { BattleData } from './Battle';
import type { VigilData } from './Vigil';

/** Pixels the wind lifts the player over open sky. */
const LIFT = 5;
/** Seconds between pictures of moving tiles, and of the faster wind. */
const TILE_FRAME = 0.32;
const WIND_FRAME = 0.1;
/** Drawn over the night tint (8000) and the lamp glows (8001). */
const ABOVE_NIGHT = 8002;
/** Tiles that glow after dark. A tileset only has some of them. */
/** Echoes are the color of old ice. */
const ECHO_TINT = RAMPS.frost[1];
const LIGHT_TILES = [
  'lamp_top', 'waylamplit_tl', 'waylamplit_tr', 'campfire', 'wall_window', 'shrinelit_tr', 'i_hearth_b',
  'stall_fish_tr', 'stall_fruit_tr', 'stall_cloth_tr', 'stall_odds_tr', 'ferry_bow_tr',
  'echolamp_red_lit', 'echolamp_white_lit', 'echolamp_blue_lit', 'smalllantern_lit',
  'marklamp_lit', 'tower_1_4_bl', 'tower_1_3_tl', 'tower_open_bl', 'glassstar_lit', 'floorlamp_lit',
  'greatlamp_lit_tl', 'greatlamp_lit_br', 'greatlamp_flame_tl', 'greatlamp_flame_br', 'tower_lit_0_1_tr', 'tower_lit_1_0_br', 'tower_lit_2_1_tl',
];
/** Seconds for a full turn of the lighthouse, and how far its beams reach in pixels. */
const BEACON_TURN = 24;
const BEACON_REACH = 1400;
const DAY = 24 * 60;
const ALL: Facing[] = ['up', 'down', 'left', 'right'];

interface Npc extends Actor {
  def: NpcDef;
}

type FightOpts = Pick<BattleSetup, 'kind' | 'format' | 'enemies' | 'ambush' | 'ally' | 'practice' | 'lamps' | 'xpRate'> & {
  music: string;
  bg?: string;
  intro: string;
  trainers?: string[];
};

export class World extends Phaser.Scene {
  map!: MapData;
  built!: BuiltMap;
  player!: Actor;
  wild!: WildManager;
  companion!: Companion;
  busy = false;
  running = false;
  /** Seconds of protection left after a battle. */
  safe = 0;
  npcs = new Map<string, Npc>();
  private pickups = new Map<string, Phaser.GameObjects.Image>();
  private layers: Phaser.Tilemaps.Tilemap[] = [];
  private glows: Phaser.GameObjects.Image[] = [];
  private beam?: Phaser.GameObjects.Graphics;
  private snow!: Snowfall;
  private tint!: Phaser.GameObjects.Rectangle;
  private clockHud!: ClockHud;
  private night = false;
  /** A chapter just ended; told once its title card is gone. */
  private capRaised = false;
  /** Streets under water are open. */
  private low = false;
  /** Where the tide was last checked, so it is worked out once per step. */
  private tideSpot = '';
  /** Villagers still have to change places for the time of day. */
  private npcsDue = false;
  private animT = 0;
  private windT = 0;
  /** Seconds of play, for timed gusts. */
  private gustT = 0;
  /** Tiles where wild Glims never stand: lanes of wind, and where they put the player down. */
  private windyTiles = new Set<number>();
  private carried = false;
  /** Which way the player is sliding over ice. */
  private sliding: Facing | null = null;
  /** Somebody else the camera follows during a scene. */
  private eye: Actor | null = null;
  /** A script is moving people about, so the companion stays out of the picture. */
  private staged = false;
  /** An epilogue plays: the view travels, but the player is not there and nothing is kept. */
  private watching = false;
  /** The beams of the lighthouse, seen at night once it is lit. */
  private beams!: Phaser.GameObjects.Graphics;
  private race: { def: RaceDef; left: number } | null = null;
  private raceHud!: RaceHud;
  private turnDelay = 0;
  private standing = 1; // seconds since the last step ended
  private bumpT = 0;
  private npcTimer = new Map<string, number>();
  private autoT = 0;
  /** Glims at the level cap whose player stopped the change. They are not asked again until the journey is loaded. */
  private keepForm = new Set<string>();

  constructor() {
    super('World');
  }

  create(): void {
    this.npcs.clear();
    this.pickups.clear();
    this.layers = [];
    this.glows = [];
    this.player = undefined as unknown as Actor;
    this.map = undefined as unknown as MapData;
    this.safe = 0;
    this.keepForm.clear();
    this.wild = new WildManager(this);
    this.companion = new Companion(this);
    this.staged = false;
    this.watching = false;
    this.beams = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(ABOVE_NIGHT);
    this.tint = this.add.rectangle(0, 0, 480, 270, 0xffffff).setOrigin(0).setScrollFactor(0).setDepth(8000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.clockHud = new ClockHud(this);
    this.raceHud = new RaceHud(this);
    this.snow = new Snowfall(this);
    this.race = null;
    this.carried = false;
    if (!this.textures.exists('glow')) {
      const t = this.textures.createCanvas('glow', 80, 80)!;
      const c = t.getContext();
      c.fillStyle = RAMPS.gold[1];
      for (const [r, a] of [[38, 0.12], [28, 0.14], [18, 0.18], [9, 0.22]] as const) {
        c.globalAlpha = a;
        for (let y = -r; y <= r; y++) {
          const w = Math.floor(Math.sqrt(r * r - y * y));
          c.fillRect(40 - w, 40 + y, w * 2, 1);
        }
      }
      t.refresh();
    }
    input.base = (a, rep) => {
      if (!rep) this.onKey(a);
    };
    const p = session.state.pos;
    void this.enter(p.map, p.x, p.y, p.facing, true);
  }

  // ── map loading ──────────────────────────────────────────

  async enter(id: string, x: number, y: number, facing: Facing, first = false): Promise<void> {
    this.busy = true;
    const before = this.map;
    this.race = null;
    this.sliding = null;
    this.eye = null;
    this.raceHud.hide();
    if (!first) await ui.fade(1);
    this.wild.clear();
    for (const n of this.npcs.values()) n.destroy();
    this.npcs.clear();
    for (const p of this.pickups.values()) p.destroy();
    this.pickups.clear();
    this.player?.destroy();
    this.map = MAPS[id];
    if (!this.watching) markFound(session.state, id);
    const begun = this.watching ? [] : dueQuests(session.state);
    for (const q of begun) session.state.quests[q] = { stage: 0, done: false };
    this.low = tideIsLow(this.map, this.tileNames(), check, x, y, isNight(session.state.clock));
    this.tideSpot = '';
    this.rebuildTiles();
    this.player = new Actor(this, `chars/player${session.state.player.look}`, x, y, facing, 3);
    this.companion.reset();
    this.night = isNight(session.state.clock);
    this.npcsDue = false;
    for (const n of this.map.npcs) {
      const now = check(n.cond) ? npcNow(n, this.night) : null;
      if (now && followsClock(n) && now.x === x && now.y === y) this.npcsDue = true;
      else if (now) this.addNpc(now);
    }
    this.refreshPickups();
    this.snow.show(!!this.map.snowing);
    const cam = this.cameras.main;
    const mw = this.built.w * TILE;
    const mh = this.built.h * TILE;
    // Small rooms are centred; large maps scroll inside their edges.
    cam.setBounds(Math.min(0, (mw - 480) / 2), Math.min(0, (mh - 270) / 2), Math.max(480, mw), Math.max(270, mh));
    cam.setBackgroundColor(UI.bg);
    this.follow();
    cam.preRender();
    if (this.watching) {
      this.player.shadow.setVisible(false);
      this.updateTint();
      return ui.fade(0, 500);
    }
    this.savePos();
    this.wild.fill(true);
    this.safe = Math.max(this.safe, 1);
    audio.music(this.song());
    await ui.fade(0);
    if (!this.map.indoor && before?.id !== this.map.id) {
      const next = currentQuest(session.state);
      // Stepping out of a house is not arriving somewhere new.
      if (next && before?.area !== this.map.area) ui.arrivalToast(this.map.name, next.objective);
      else ui.toast(begun.length ? `New quest: ${QUESTS[begun[0]].name}` : this.map.name);
    }
    await this.areaGifts();
    if (this.map.onEnter) await this.run(this.map.onEnter);
    else this.busy = false;
  }

  /** Carries the player to a town's Waylamp. */
  private async travel(map: string): Promise<void> {
    const cam = this.cameras.main;
    const sparks = ui.box();
    audio.sfx('travel');
    ui.burst(sparks, this.player.px - cam.scrollX, this.player.py - cam.scrollY, UI.accent);
    ui.flash(UI.accent, 600);
    await ui.wait(450);
    sparks.destroy();
    const { x, y } = arrivalAt(map);
    await this.enter(map, x, y, 'down');
    this.autosave();
  }

  private song(): string {
    return (isNight(session.state.clock) && this.map.nightMusic) || this.map.music;
  }

  /** Music and villagers follow the clock when night falls or ends. */
  private followClock(): void {
    const night = isNight(session.state.clock);
    if (night !== this.night) {
      this.night = night;
      this.npcsDue = true;
      audio.music(this.song());
      this.refreshPickups();
      let sea = '';
      if (hasTide(this.map)) sea = this.map.frozenSea ? ' The sea freezes over.' : ' The tide goes out.';
      if (!this.map.indoor) ui.toast(night ? `Night falls.${sea}` : 'The sun is coming up.');
    }
    if (this.moveTide()) {
      const ice = this.map.frozenSea;
      if (ice) audio.sfx(this.low ? 'slide' : 'break');
      else audio.sfx('splash');
      if (!this.low) ui.toast(ice ? 'You are ashore. The ice breaks up behind you.' : 'The tide comes back in.');
    }
    if (this.npcsDue) this.npcsDue = !this.moveNpcs(false);
  }

  /** Lets the sea out at night and back in once nobody needs the streets. Returns true if it moved. */
  private moveTide(): boolean {
    const spot = `${this.player.x},${this.player.y},${this.night}`;
    if ((!this.night && !this.low) || this.player.moving || spot === this.tideSpot) return false;
    this.tideSpot = spot;
    const low = tideIsLow(this.map, this.tileNames(), check, this.player.x, this.player.y, this.night);
    if (low === this.low) return false;
    this.low = low;
    this.rebuildTiles();
    for (const g of [...this.wild.list]) if (this.solid(g.x, g.y)) this.wild.remove(g);
    return true;
  }

  private tileNames(): Record<string, number> {
    return this.cache.json.get(`tiles/${this.map.tileset}`) as Record<string, number>;
  }

  /** Puts villagers where they belong right now. Unless `all`, waits for those in view. Returns true once everyone has moved. */
  private moveNpcs(all: boolean): boolean {
    let done = true;
    for (const def of this.map.npcs.filter(followsClock)) {
      const want = check(def.cond) ? npcNow(def, this.night) : null;
      const have = this.npcs.get(def.id);
      if (want ? have?.def.x === want.x && have.def.y === want.y : !have) continue;
      const seen = !all && ((have && this.onScreen(have.x, have.y)) || (want && this.onScreen(want.x, want.y)));
      if (seen || (want && want.x === this.player.x && want.y === this.player.y)) {
        done = false;
        continue;
      }
      have?.destroy();
      this.npcs.delete(def.id);
      if (!want) continue;
      const g = this.wild.at(want.x, want.y);
      if (g) this.wild.remove(g);
      this.addNpc(want);
    }
    return done;
  }

  private async rest(): Promise<void> {
    const s = session.state;
    const targets = restTargets(s.clock);
    const i = await ui.ask('Rest here? Your team wakes up fully healed.', [...targets.map((t) => `Until ${t}`), 'Not now']);
    if (i >= targets.length) return;
    await ui.fade(1, 500);
    s.clock = restUntil(s.clock, targets[i]);
    this.healTeam();
    this.night = isNight(s.clock);
    this.npcsDue = !this.moveNpcs(true);
    this.refreshPickups();
    this.moveTide();
    this.wild.clear();
    this.wild.fill(true);
    this.updateTint();
    this.clockHud.update(s.clock);
    audio.music(this.song());
    audio.sfx('heal');
    this.savePos();
    save();
    await ui.wait(500);
    this.safe = 2;
    await ui.fade(0, 500);
    ui.toast(targets[i] === 'night' ? 'Night has fallen. Your team is rested.' : 'Good morning! Your team is rested.');
  }

  private healTeam(): void {
    for (const g of session.state.party) healFull(g);
    session.state.lastHeal = { map: this.map.id, x: this.player.x, y: this.player.y };
  }

  private rebuildTiles(): void {
    for (const l of this.layers) l.destroy();
    for (const g of this.glows) g.destroy();
    this.layers = [];
    this.glows = [];
    this.beam?.destroy();
    this.beam = undefined;
    const names = this.tileNames();
    const b = (this.built = buildMap(this.map, names, check, this.low));
    ([[b.ground, 0], [b.deco, 1], [b.over, 5000]] as const).forEach(([arr, depth]) => {
      const data: number[][] = [];
      for (let y = 0; y < b.h; y++) data.push(Array.from(arr.slice(y * b.w, (y + 1) * b.w)));
      const tm = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
      const ts = tm.addTilesetImage('t', `tiles/${this.map.tileset}`, TILE, TILE, 0, 0)!;
      tm.createLayer(0, ts, 0, 0)!.setDepth(depth);
      this.layers.push(tm);
    });
    this.windyTiles = new Set(b.winds.keys());
    for (const [i, wind] of b.winds) {
      const n = windPush(b, i, wind.dir);
      if (n !== null) this.windyTiles.add(n);
    }
    const lights = new Set(LIGHT_TILES.map((n) => names[n]).filter((n) => n !== undefined));
    for (let i = 0; i < b.w * b.h; i++) {
      const x = i % b.w;
      const y = Math.floor(i / b.w);
      // Every few tiles is enough: the glows overlap into one long light.
      const lava = this.map.glowingWater && this.map.rows[y][x] === '~' && x % 4 === 0 && y % 2 === 0;
      if (!lava && ![b.ground[i], b.deco[i], b.over[i]].some((t) => lights.has(t))) continue;
      this.glows.push(this.add.image(x * TILE + 8, y * TILE + 8, 'glow').setBlendMode(Phaser.BlendModes.ADD).setDepth(8001));
    }
    this.drawBeam();
    this.updateTint();
  }

  /** Two wide beams that turn round the lighthouse, wherever it stands from here. */
  private drawBeacon(): void {
    const g = this.beams.clear();
    const at = this.map.beacon;
    if (!at || !isNight(session.state.clock) || !check(ENDED)) return;
    const [x, y] = [at.x * TILE, at.y * TILE];
    const turn = (this.time.now / (BEACON_TURN * 1000)) * Math.PI * 2;
    const color = Phaser.Display.Color.HexStringToColor(RAMPS.gold[2]).color;
    for (const a of [turn, turn + Math.PI]) for (const wide of [0.11, 0.07, 0.035]) {
      const far = (b: number): [number, number] => [x + Math.cos(b) * BEACON_REACH, y + Math.sin(b) * BEACON_REACH];
      g.fillStyle(color, 0.07).fillTriangle(x, y, ...far(a - wide), ...far(a + wide));
    }
  }

  /** The map's beam of light as the mirrors stand now. */
  private lightPath(): BeamPath | null {
    return this.map.beam ? beamPath(this.map.beam, this.built, (flag) => !!session.state.flags[flag]) : null;
  }

  private drawBeam(): void {
    const path = this.lightPath();
    if (!path) return;
    const g = (this.beam = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(ABOVE_NIGHT));
    const color = Phaser.Display.Color.HexStringToColor(RAMPS.gold[2]).color;
    for (const [i, to] of path.points.entries()) {
      const from = path.points[i - 1];
      if (!from) continue;
      const [x0, x1] = [Math.min(from.x, to.x) * TILE + 8, Math.max(from.x, to.x) * TILE + 8];
      const [y0, y1] = [Math.min(from.y, to.y) * TILE + 8, Math.max(from.y, to.y) * TILE + 8];
      for (const [wide, alpha] of [[5, 0.12], [3, 0.2], [1, 0.45]] as const) g.fillStyle(color, alpha).fillRect(x0 - wide, y0 - wide, x1 - x0 + wide * 2, y1 - y0 + wide * 2);
    }
  }

  private addNpc(def: NpcDef): void {
    const [look, cols] = def.glim ? [glimKey(this, def.glim, false, true), 2 as const] : [`chars/${def.sprite}`, 3 as const];
    const a = new Actor(this, look, def.x, def.y, def.facing, cols) as Npc;
    a.def = def;
    if (def.echo) {
      a.sprite.setAlpha(0.75).setTint(Phaser.Display.Color.HexStringToColor(ECHO_TINT).color);
      a.shadow.setAlpha(0.1);
    }
    this.npcs.set(def.id, a);
  }

  private refreshPickups(): void {
    for (const it of this.map.items ?? []) {
      const want = !it.hidden && !session.state.picked.includes(it.id) && check(it.cond);
      const have = this.pickups.get(it.id);
      if (want && !have) {
        const ic = itemIcon(it.item);
        const img = this.add.image(it.x * TILE + 8, it.y * TILE + 6, ic.key, ic.frame).setDepth(it.shines ? ABOVE_NIGHT : 9 + it.y * 1.6);
        this.tweens.add({ targets: img, y: img.y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.pickups.set(it.id, img);
      } else if (!want && have) {
        have.destroy();
        this.pickups.delete(it.id);
      }
    }
  }

  // ── queries ──────────────────────────────────────────────

  solid(x: number, y: number): boolean {
    const b = this.built;
    return x < 0 || y < 0 || x >= b.w || y >= b.h || !!b.solid[y * b.w + x];
  }

  npcAt(x: number, y: number): Npc | undefined {
    for (const n of this.npcs.values()) if (n.x === x && n.y === y) return n;
    return undefined;
  }

  blocked(x: number, y: number): boolean {
    return this.solid(x, y) || !!this.npcAt(x, y);
  }

  /** Wind blows here, or blows people here. */
  windy(x: number, y: number): boolean {
    return this.windyTiles.has(y * this.built.w + x);
  }

  onScreen(x: number, y: number): boolean {
    const v = this.cameras.main;
    const px = x * TILE;
    const py = y * TILE;
    return px > v.scrollX - 24 && px < v.scrollX + 488 && py > v.scrollY - 24 && py < v.scrollY + 288;
  }

  // ── frame update ─────────────────────────────────────────

  override update(_t: number, ms: number): void {
    if (!this.player) return;
    const dt = Math.min(0.05, ms / 1000);
    const s = session.state;
    this.animT += dt;
    if (this.animT > TILE_FRAME) {
      this.animT = 0;
      this.animateTiles();
    }
    this.windT += dt;
    if (this.windT > WIND_FRAME) {
      this.windT = 0;
      this.animateWind();
    }
    this.standing += dt;
    this.player.update(dt);
    for (const n of this.npcs.values()) n.update(dt);
    for (const g of this.wild.list) g.update(dt);
    const free = !this.busy && !input.captured;
    if (free) {
      // Time starts with the first Glim, so the opening always happens in the morning.
      if (s.party.length) s.clock += dt * MINUTES_PER_REAL_SECOND;
      this.safe = Math.max(0, this.safe - dt);
      this.autoT += dt;
      this.gustT += dt;
      if (!this.player.moving && !this.blow() && !this.slide() && !this.runRace(dt) && !this.sneakTip()) this.walk(dt);
      else if (this.player.moving) this.runRace(dt);
      if (!this.busy) {
        this.wild.update(dt);
        this.npcIdle(dt);
        this.followClock();
      }
      this.updateTint();
    }
    if (!this.busy) this.staged = false;
    this.companion.update(dt, this.staged || this.watching);
    this.clockHud.update(s.clock, this.watching);
    this.drawBeacon();
    this.player.sprite.setAlpha(this.watching ? 0 : free && this.safe > 0 && !this.race && Math.floor(this.time.now / 90) % 2 ? 0.45 : 1);
    const lift = this.solid(this.player.x, this.player.y) ? LIFT : 0;
    this.player.hop += (lift - this.player.hop) * Math.min(1, dt * 12);
    this.follow();
    this.snow.update();
  }

  /** Lets the wind carry the player one tile on. Returns whether it did. */
  private blow(): boolean {
    const p = this.player;
    const i = p.y * this.built.w + p.x;
    const wind = this.built.winds.get(i);
    const to = wind && gustState(wind, this.gustT) === 'blowing' ? windPush(this.built, i, wind.dir) : null;
    const [x, y] = to === null ? [0, 0] : [to % this.built.w, Math.floor(to / this.built.w)];
    if (!wind || to === null || this.npcAt(x, y) || this.wild.at(x, y)) {
      this.carried = false;
      return false;
    }
    if (!this.carried) audio.sfx('wind');
    this.carried = true;
    p.step(wind.dir, PACE.wind, () => this.arrive());
    return true;
  }

  /** Lets the player slide one tile on over the ice. Returns whether they did. */
  private slide(): boolean {
    const p = this.player;
    const dir = this.sliding;
    const to = dir && slideOn(this.built, p.y * this.built.w + p.x, dir);
    const [x, y] = to === null ? [0, 0] : [to % this.built.w, Math.floor(to / this.built.w)];
    if (!dir || to === null || this.npcAt(x, y) || this.wild.at(x, y)) {
      this.sliding = null;
      p.gliding = false;
      return false;
    }
    if (!p.gliding) audio.sfx('slide');
    p.gliding = true;
    this.running = false;
    p.step(dir, PACE.slide, () => this.arrive());
    return true;
  }

  /** Counts a race down. Returns true when it ends. */
  private runRace(dt: number): boolean {
    const r = this.race;
    if (!r) return false;
    r.left = Math.max(0, r.left - dt);
    this.raceHud.show(r.left);
    // Nobody stops a runner, wild or not.
    this.safe = Math.max(this.safe, 0.5);
    const { x, y } = this.player;
    if (this.player.moving || this.solid(x, y)) return false;
    const { goal, win, lose } = r.def;
    const there = x >= goal.x && x < goal.x + goal.w && y >= goal.y && y < goal.y + goal.h;
    if (!there && r.left > 0) return false;
    this.race = null;
    this.raceHud.hide();
    void this.run(there ? win : lose);
    return true;
  }

  /** The first time a wild Glim is close by, explain how to sneak. */
  private sneakTip(): boolean {
    const s = session.state;
    const p = this.player;
    if (s.flags.sneak_tip || !usable() || !this.wild.list.some((g) => g.mode !== 'hidden' && Math.abs(g.x - p.x) + Math.abs(g.y - p.y) <= 6 && this.onScreen(g.x, g.y))) return false;
    s.flags.sneak_tip = true;
    void this.guard(async () => {
      await ui.say([
        'A wild Glim! It only sees what is in front of it, but it hears running from any side.',
        'To sneak up: walk, circle behind it, then bump into its back. Your team gets double Speed on the first turn!',
        'You can read this again in the Journal, under Sneaking.',
      ]);
      this.safe = 2;
    });
    return true;
  }

  private follow(): void {
    const at = this.eye ?? this.player;
    this.cameras.main.centerOn(Math.round(at.px), Math.round(at.py - 8));
  }

  private animateTiles(): void {
    const n = Math.floor(this.time.now / 320);
    const { built } = this;
    for (const a of built.anims) {
      const x = a.i % built.w;
      const y = Math.floor(a.i / built.w);
      if (!this.onScreen(x, y)) continue;
      const t = this.layers[a.layer === 'ground' ? 0 : 1].getTileAt(x, y);
      if (t) t.index = a.frames[n % a.frames.length];
    }
  }

  private animateWind(): void {
    const n = Math.floor(this.time.now / (WIND_FRAME * 1000));
    for (const { i, wind, frames, stirring, calm } of this.built.windTiles) {
      const x = i % this.built.w;
      const y = Math.floor(i / this.built.w);
      if (!this.onScreen(x, y)) continue;
      const t = this.layers[1].getTileAt(x, y);
      const now = gustState(wind, this.gustT);
      if (t) t.index = now === 'blowing' ? frames[n % frames.length] : now === 'stirring' ? stirring : calm;
    }
  }

  private updateTint(): void {
    if (this.map.indoor && !this.map.dark) {
      this.tint.setVisible(false);
      for (const g of this.glows) g.setAlpha(0.35);
      return;
    }
    const h = this.map.dark ? 0 : (session.state.clock % 1440) / 60;
    // hour, r, g, b, lamp glow
    const keys = [[0, 105, 115, 190, 1], [4.5, 105, 115, 190, 1], [6.5, 255, 214, 190, 0.3], [9, 255, 255, 255, 0], [16.5, 255, 255, 255, 0], [18.5, 255, 190, 150, 0.6], [20.5, 105, 115, 190, 1], [24, 105, 115, 190, 1]];
    let i = 0;
    while (i < keys.length - 2 && h >= keys[i + 1][0]) i++;
    const f = (h - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
    const v = (k: number) => keys[i][k] + (keys[i + 1][k] - keys[i][k]) * f;
    this.tint.setVisible(true).setFillStyle((Math.round(v(1)) << 16) | (Math.round(v(2)) << 8) | Math.round(v(3)));
    const flick = 0.92 + 0.08 * Math.sin(this.time.now / 180);
    for (const g of this.glows) g.setAlpha(v(4) * flick);
  }

  private walk(dt: number): void {
    const d = input.dir();
    const p = this.player;
    this.running = false;
    if (!d) {
      this.turnDelay = 0;
      return;
    }
    if (p.facing !== d && this.standing > 0.06 && this.turnDelay === 0) {
      // A quick tap only turns.
      p.face(d);
      this.turnDelay = 0.08;
      return;
    }
    if (this.turnDelay > 0) {
      this.turnDelay -= dt;
      if (this.turnDelay > 0) return;
      this.turnDelay = 0;
    }
    p.face(d);
    const x = p.x + DIRS[d][0];
    const y = p.y + DIRS[d][1];
    const g = this.wild.at(x, y);
    if (g && this.safe <= 0 && usable() > 0) {
      void this.engage(g, true, d);
      return;
    }
    if (g || this.blocked(x, y)) {
      this.standing = 1;
      if (this.time.now - this.bumpT > 350) {
        this.bumpT = this.time.now;
        audio.sfx('bump');
      }
      return;
    }
    this.running = input.held.has('run') !== !!settings.run;
    if (this.built.slick[y * this.built.w + x]) this.sliding = d;
    p.step(d, this.running ? PACE.run : PACE.walk, () => this.arrive());
  }

  private arrive(): void {
    const p = this.player;
    this.standing = 0;
    if (this.busy) return;
    this.savePos();
    const i = p.y * this.built.w + p.x;
    if (this.built.habitats[i].includes('fern')) audio.sfx('rustle');
    if (this.built.habitats[i].includes('shallows')) audio.sfx('wade');
    const item = (this.map.items ?? []).find((it) => it.x === p.x && it.y === p.y && this.pickups.has(it.id));
    if (item) return void this.guard(() => this.pick(item.id));
    const warp = this.map.warps.find((w) => w.x === p.x && w.y === p.y);
    if (warp) {
      audio.sfx(warp.sfx ?? 'step');
      void this.enter(warp.to, warp.tx, warp.ty, warp.facing).then(() => this.autosave());
      return;
    }
    const tr = (this.map.triggers ?? []).find((t) => p.x >= t.x && p.x < t.x + (t.w ?? 1) && p.y >= t.y && p.y < t.y + (t.h ?? 1) && check(t.cond) && !(t.once && session.state.flags[t.once]));
    if (tr) {
      if (tr.once) session.state.flags[tr.once] = true;
      return void this.run(tr.script);
    }
    this.checkTrainers();
  }

  private autosave(): void {
    if (this.autoT < 20 || session.state.party.length === 0) return;
    this.autoT = 0;
    save();
  }

  private savePos(): void {
    // Halfway over a gap the last solid ground counts, so a save never starts in the sky.
    if (this.solid(this.player.x, this.player.y)) return;
    session.state.pos = { map: this.map.id, x: this.player.x, y: this.player.y, facing: this.player.facing };
  }

  private npcIdle(dt: number): void {
    for (const n of this.npcs.values()) {
      if (n.moving || (!n.def.wander && !n.def.spin)) continue;
      const t = (this.npcTimer.get(n.def.id) ?? 1 + Math.random() * 3) - dt;
      this.npcTimer.set(n.def.id, t <= 0 ? 1.2 + Math.random() * 3 : t);
      if (t > 0) continue;
      const d = ALL[Math.floor(Math.random() * 4)];
      const x = n.x + DIRS[d][0];
      const y = n.y + DIRS[d][1];
      const r = n.def.wander ?? 0;
      const ok = r && Math.abs(x - n.def.x) <= r && Math.abs(y - n.def.y) <= r && !this.blocked(x, y) && !this.built.door[y * this.built.w + x] && !this.wild.at(x, y) && !(this.player.x === x && this.player.y === y);
      if (ok && Math.random() < 0.6) n.step(d, 2.5);
      else n.face(d);
    }
  }

  // ── keys & interaction ───────────────────────────────────

  private onKey(a: Action): void {
    if (this.busy || !this.player || this.player.moving || !this.scene.isActive()) return;
    // Enter confirms inside menus, but opens the menu out here. X is the run button.
    if (a === 'menu' || input.code === 'Enter' || (a === 'back' && input.code !== 'KeyX')) {
      void this.guard(async () => {
        audio.sfx('confirm');
        this.savePos();
        let choice = await mainMenu();
        // Leaving the list without a battle goes back to the menu.
        while (choice === 'rebattle' && !(await this.rebattle())) choice = await mainMenu('Rebattle');
        if (choice && choice !== 'rebattle') await this.travel(choice.travel);
      });
    } else if (a === 'ok') this.interact();
  }

  private async guard(fn: () => Promise<unknown>): Promise<void> {
    this.busy = true;
    try {
      await fn();
    } finally {
      this.busy = false;
    }
  }

  private interact(): void {
    const p = this.player;
    const x = p.x + DIRS[p.facing][0];
    const y = p.y + DIRS[p.facing][1];
    const n = this.npcAt(x, y);
    if (n) {
      if (!n.moving) void this.guard(() => this.talk(n));
      return;
    }
    const g = this.wild.at(x, y);
    if (g && usable() > 0) return void this.engage(g, true, p.facing);
    const items = (this.map.items ?? []).filter((it) => !session.state.picked.includes(it.id) && check(it.cond));
    const it = items.find((q) => q.x === x && q.y === y) ?? items.find((q) => q.hidden && q.x === p.x && q.y === p.y);
    if (it) return void this.guard(() => this.pick(it.id));
    const sign = this.map.signs?.find((q) => q.x === x && q.y === y);
    if (sign) return void this.guard(() => ui.say(sign.later && check(sign.later.cond) ? sign.later.text : sign.text));
    const act = this.map.interacts?.find((q) => q.x === x && q.y === y);
    if (act) return void this.run(act.script);
    if (this.companion.at(x, y)) void this.guard(() => this.companion.greet());
  }

  private async pick(id: string): Promise<void> {
    const it = this.map.items!.find((q) => q.id === id)!;
    session.state.picked.push(id);
    this.pickups.get(id)?.destroy();
    this.pickups.delete(id);
    await this.give(it.item, it.n ?? 1, true);
    if (it.onPick) await this.exec(it.onPick);
  }

  private async give(item: string, n: number, found = false): Promise<void> {
    addItem(session.state, item, n);
    audio.sfx('item');
    const name = ITEMS[item].name;
    if (isInfinite(session.state, item)) return ui.say(`${found ? 'You found' : 'You received'} ${name}s! They never run out.`);
    await ui.say(`${found ? 'You found' : 'You received'} ${n > 1 ? `${n} x ${name}` : `a ${name}`}!`);
  }

  private async talk(n: Npc): Promise<void> {
    const back = n.facing;
    n.face(OPP[this.player.facing]);
    const t = n.def.trainer ? TRAINERS[n.def.trainer] : undefined;
    if (t) {
      if (session.state.flags[`beat_${t.id}`]) await this.lines(t.after, t.name);
      else await this.trainerFight([n]);
    } else if (n.def.script) await this.exec(n.def.script);
    if (!t && !n.def.wander) n.face(back);
  }

  /** "KIT: hello" lines carry their own speaker tag. */
  private async lines(ls: string[], who: string): Promise<void> {
    for (const l of ls) {
      const m = /^([A-Z]{2,}): (.*)$/.exec(l);
      await ui.say(fillText(m ? m[2] : l), m ? m[1][0] + m[1].slice(1).toLowerCase() : who);
    }
  }

  // ── trainers ─────────────────────────────────────────────

  private sees(n: Npc): boolean {
    const t = n.def.trainer;
    if (!t || !n.def.sight || session.state.flags[`beat_${t}`] || n.moving) return false;
    if (TRAINERS[t].doublesSpecialist && usable() < 2) return false;
    const [dx, dy] = DIRS[n.facing];
    for (let i = 1; i <= n.def.sight; i++) {
      const x = n.x + dx * i;
      const y = n.y + dy * i;
      if (x === this.player.x && y === this.player.y) return true;
      if (this.blocked(x, y)) return false;
    }
    return false;
  }

  private checkTrainers(): void {
    if (usable() === 0 || this.safe > 0) return;
    const seen = [...this.npcs.values()].filter((n) => this.sees(n));
    if (!seen.length) return;
    void this.guard(async () => {
      const team = usable() >= 2 && !seen.some((n) => TRAINERS[n.def.trainer!].doublesSpecialist);
      const group = seen.slice(0, team ? 2 : 1);
      audio.sfx('alert');
      for (const n of group) n.showEmote(EMOTE.alert, 700);
      await ui.wait(650);
      for (const n of group) {
        while (Math.abs(n.x - this.player.x) + Math.abs(n.y - this.player.y) > 1) {
          const d = dirTo(n.x, n.y, this.player.x, this.player.y);
          const g = this.wild.at(n.x + DIRS[d][0], n.y + DIRS[d][1]);
          if (g) this.wild.remove(g);
          await this.stepP(n, d, 5);
        }
      }
      this.player.face(dirTo(this.player.x, this.player.y, group[0].x, group[0].y));
      await this.trainerFight(group);
    });
  }

  private async trainerFight(group: Npc[]): Promise<void> {
    const ts = group.map((n) => TRAINERS[n.def.trainer!]);
    if (usable() === 0) return ui.say('None of your Glims can battle right now.');
    if (ts[0].doublesSpecialist && usable() < 2) return this.lines(ts[0].waitForTwo ?? ['Come back with two Glims that can fight!'], ts[0].name);
    for (const t of ts) await this.lines(t.intro, t.name);
    const res = await this.fightTrainers(ts, undefined);
    if (res.winner !== 0) await this.blackout();
  }

  private party(t: TrainerData): PartyRef {
    const glims = t.team.map((g) => createGlim(g.species === '$rival' ? formAtLevel(rivalId(), g.level) : g.species, g.level, session.rng, { moves: g.moves, alt: false, metAt: 'trainer' }));
    return { name: t.name, glims, controller: 'ai', ai: t.ai, tactic: t.tactic, says: t.says, wakes: t.wakes };
  }

  private trainerFightOpts(ts: TrainerData[], ally: TrainerData | undefined, bg?: string): FightOpts {
    const double = ts.length > 1 || !!ts[0].doublesSpecialist || !!ally;
    const same = ts.length > 1 && ts[0].name === ts[1].name;
    const enemies = ts.map((t) => this.party(t));
    // Two unnamed agents need telling apart in battle text.
    if (same) enemies[1].name = `Other ${ts[1].name}`;
    const people = ts.flatMap((t) => (t.partner ? [t.sprite, t.partner] : [t.sprite]));
    return {
      kind: 'trainer', format: double ? 'double' : 'single', enemies, ally: ally && this.party(ally), lamps: ts[0].lamps, bg,
      music: ts[0].music ?? 'trainer', trainers: people,
      intro: `${same ? `Two ${ts[0].name}s` : ts.map((t) => t.name).join(' and ')} ${people.length > 1 ? 'want' : 'wants'} to battle!`,
    };
  }

  /** Fights old opponents again for as long as the player likes. Returns whether there was a battle. */
  private async rebattle(): Promise<boolean> {
    let last: RematchData | undefined;
    for (;;) {
      const r = await rematchScreen(last);
      if (!r) return !!last;
      last = r;
      const grown = (id: string) => rematchTrainer(TRAINERS[id], session.state.party);
      const ts = [grown(r.trainer), ...(r.with ? [grown(r.with)] : [])];
      await this.fight({ ...this.trainerFightOpts(ts, r.ally ? grown(r.ally) : undefined, MAPS[r.map].battleBg), practice: true });
    }
  }

  private async fightTrainers(ts: TrainerData[], ally: TrainerData | undefined, bg?: string): Promise<BattleResult> {
    const res = await this.fight(this.trainerFightOpts(ts, ally, bg));
    if (res.winner !== 0) return res;
    let money = 0;
    for (const t of ts) {
      session.state.flags[`beat_${t.id}`] = true;
      if (!session.state.defeated.includes(t.id)) session.state.defeated.push(t.id);
      money += t.reward;
      if (t.defeat.some((l) => l !== '...')) await this.lines(t.defeat, t.name);
    }
    if (money) {
      session.state.money += money;
      audio.sfx('coin');
      ui.toast(`Earned ${money} @`);
    }
    return res;
  }

  // ── wild encounters ──────────────────────────────────────

  async engage(g: Wild, byPlayer: boolean, dir: Facing): Promise<void> {
    if (this.busy || usable() === 0) return;
    this.busy = true;
    try {
      const p = this.player;
      let ambush: 0 | 1 | null = null;
      if (g.mode === 'hidden') {
        g.reveal();
        audio.sfx('alert');
        await ui.wait(380);
      } else if (byPlayer && (g.facing === dir || g.mode === 'sleep')) ambush = 0;
      else if (!byPlayer && p.facing === dir) ambush = 1;
      while (p.moving || g.moving) await ui.wait(16);
      if (ambush === null) {
        if (byPlayer) g.face(OPP[dir]);
        else p.face(OPP[dir]);
      }
      if (ambush !== null) {
        p.showEmote(ambush === 0 ? EMOTE.note : EMOTE.alert, 450);
        await ui.wait(260);
      }
      const near = g.partner && Math.abs(g.partner.x - g.x) + Math.abs(g.partner.y - g.y) <= 5 ? g.partner : null;
      const pal = usable() >= 2 ? near : null;
      const group = pal ? [g, pal] : [g];
      const glims = group.map((q) => createGlim(q.species, q.level, session.rng, { alt: q.alt, metAt: this.map.name }));
      const name = SPECIES[g.species].name;
      const res = await this.fight({
        kind: 'wild', format: pal ? 'double' : 'single', ambush, music: 'battle', xpRate: Math.min(...group.map((q) => q.xpRate)),
        enemies: [{ name: 'Wild', glims, controller: 'ai', ai: 'wild' }],
        intro: pal ? `Two wild ${pal.species === g.species ? `${name} are` : 'Glims are'} travelling together!` : `A wild ${name} appeared!`,
      });
      if (res.winner === 1) return await this.blackout();
      if (res.reason === 'run') {
        this.wild.calmAll(6);
        for (const q of group) q.calm = 20;
      } else for (const q of group) this.wild.remove(q);
      this.safe = 2;
      await this.areaGifts();
    } finally {
      this.busy = false;
    }
  }

  // ── battles ──────────────────────────────────────────────

  private async fight(o: FightOpts): Promise<BattleResult> {
    const s = session.state;
    audio.music(o.music);
    audio.sfx('battle');
    await ui.battleWipe();
    // Practice uses copies, so nothing that happens in it reaches the real team or bag.
    const team = o.practice ? structuredClone(s.party) : s.party;
    if (o.practice) team.forEach(healFull);
    const levels = new Map(s.party.map((g) => [g.uid, g.level]));
    const result = await new Promise<BattleResult>((resolve) => {
      const data: BattleData = {
        intro: o.intro,
        trainers: o.trainers ?? [],
        bg: `bg/battle_${o.bg ?? this.map.battleBg}`,
        done: resolve,
        setup: {
          kind: o.kind, format: o.format, enemies: o.enemies, ally: o.ally, ambush: o.ambush, practice: o.practice, lamps: o.lamps, xpRate: o.xpRate, levelCap: levelCap(s),
          player: { name: s.player.name, glims: team, controller: 'player', ai: 'trainer' },
          difficulty: s.difficulty, seed: Math.floor(Math.random() * 2 ** 31), night: isNight(s.clock), bag: o.practice ? {} : s.bag, infinite: o.practice ? [] : INFINITE_ITEMS.filter((i) => isInfinite(s, i)),
        },
      };
      this.scene.launch('Battle', data);
      this.scene.sleep();
    });
    for (const k of Object.keys(s.bag)) if (s.bag[k] <= 0) delete s.bag[k];
    if (result.winner === 0 && !o.practice) {
      await learnAll(s.party, result.pendingLearns);
      for (const g of s.party) if (result.participants.includes(g.uid)) g.friendship = Math.min(255, g.friendship + 2);
      if (result.bonded) await welcome(result.bonded);
      await evolveReady(s.party, levels, result.participants, this.map.area, this.keepForm);
    }
    await ui.fade(1, 180);
    this.scene.stop('Battle');
    this.scene.wake();
    this.follow();
    audio.music(this.song());
    await ui.fade(0);
    return result;
  }

  /** A battle with the only Glim of its kind. Says how it ended: 0 bonded, 1 beaten, 2 lost, 3 left. */
  private async meetLegend(species: string, level: number): Promise<number> {
    const { name } = SPECIES[species];
    const res = await this.fight({
      kind: 'wild', format: 'single', ambush: null, music: 'legend',
      enemies: [{ name: 'Wild', glims: [createGlim(species, level, session.rng, { alt: false, metAt: this.map.name })], controller: 'ai', ai: 'warden' }],
      intro: `${name} is watching you.`,
    });
    this.safe = 2;
    if (res.winner === 1) return 2;
    return res.reason === 'bond' ? 0 : res.reason === 'run' ? 3 : 1;
  }

  /** Nights by the Great Anvil. After a win the player wakes up there the next morning, or else nothing here has changed. */
  private async vigil(): Promise<void> {
    const s = session.state;
    this.savePos();
    await ui.fade(1);
    const morning = await new Promise<Parameters<NonNullable<VigilData['done']>>[0]>((done) => {
      const data: VigilData = { done };
      this.scene.launch('Vigil', data);
      this.scene.sleep();
    });
    this.scene.stop('Vigil');
    this.scene.wake();
    if (morning) {
      s.clock = restUntil(s.clock, 'morning');
      await this.enter(morning.map, morning.x, morning.y, morning.facing);
      this.busy = true;
      this.healTeam();
      save();
      return;
    }
    this.follow();
    audio.music(this.song());
    await ui.fade(0);
  }

  /** Thanks the player for each area whose journal page is now full. */
  private async areaGifts(): Promise<void> {
    for (const { map, reward } of claimAreas(session.state)) {
      audio.fanfare('victory');
      const gift = `${reward.n} x ${ITEMS[reward.item].name}`;
      await ui.say([`You have bonded with every wild Glim in ${MAPS[map].name}! That journal page is full.`, `There is a note from Orlo tucked inside. "Marvelous work! ${reward.n > 1 ? 'These are' : 'This is'} for you." You received ${gift}!`]);
    }
  }

  private async blackout(): Promise<void> {
    this.busy = true;
    await ui.fade(1, 500);
    await ui.say('Your lantern gutters low, and someone kind leads you home...');
    for (const g of session.state.party) healFull(g);
    const h = session.state.lastHeal;
    this.safe = 2;
    await this.enter(h.map, h.x, h.y, 'down');
    audio.sfx('heal');
    ui.toast('Your team is fully rested.');
    save();
  }

  // ── scripts ──────────────────────────────────────────────

  async run(script: Cmd[]): Promise<void> {
    await this.guard(() => this.exec(script));
  }

  private who(id: string): Actor | undefined {
    return id === 'player' ? this.player : this.npcs.get(id);
  }

  private stepP(a: Actor, d: Facing, speed: number): Promise<void> {
    const i = (a.y + DIRS[d][1]) * this.built.w + a.x + DIRS[d][0];
    a.gliding = !!this.built.slick[i];
    return new Promise((r) => a.step(d, speed, r));
  }

  /** Runs commands in order. Returns false if a lost battle cut the script short. */
  private async exec(cmds: Cmd[]): Promise<boolean> {
    const s = session.state;
    for (const c of cmds) {
      if ('move' in c || 'camera' in c || 'show' in c) this.staged = true;
      if ('say' in c) await ui.say((Array.isArray(c.say) ? c.say : [c.say]).map(fillText), c.who);
      else if ('choice' in c) s.flags[c.into] = await ui.ask('What will you do?', c.choice);
      else if ('if' in c) {
        if (!(await this.exec((check(c.if) ? c.then : c.else) ?? []))) return false;
      } else if ('set' in c) {
        const cap = levelCap(s);
        s.flags[c.set] = c.value ?? true;
        if (levelCap(s) > cap) this.capRaised = true;
        this.flagChanged(c.set);
      } else if ('unset' in c) {
        delete s.flags[c.unset];
        this.flagChanged(c.unset);
      }
      else if ('give' in c) await this.give(c.give, c.n ?? 1);
      else if ('take' in c) removeItem(s, c.take, c.n ?? 1);
      else if ('money' in c) s.money += c.money;
      else if ('heal' in c) {
        this.healTeam();
      } else if ('rest' in c) await this.rest();
      else if ('shop' in c) await shopScreen(c.shop);
      else if ('travel' in c) {
        this.savePos();
        const to = await mapScreen();
        if (to) {
          await this.travel(to);
          this.busy = true;
        }
      } else if ('vault' in c) await vaultScreen();
      else if ('vigil' in c) await this.vigil();
      else if ('battle' in c) {
        const ts = [TRAINERS[c.battle], ...(c.with ? [TRAINERS[c.with]] : [])];
        if (ts[0].doublesSpecialist && usable() < 2) {
          await this.lines(ts[0].waitForTwo ?? ['Come back with two Glims that can fight!'], ts[0].name);
          return false;
        }
        await this.lines(ts[0].intro, ts[0].name);
        const res = await this.fightTrainers(ts, c.ally ? TRAINERS[c.ally] : undefined, c.bg);
        if (res.winner === 1 && c.lose !== 'continue') {
          await this.blackout();
          return false;
        }
      } else if ('legend' in c) {
        s.flags[c.into] = await this.meetLegend(c.legend, c.level);
        this.rebuildTiles(); // the place may look different without it
      } else if ('starter' in c) await this.chooseStarter();
      else if ('move' in c) {
        const a = this.who(c.move);
        const D = { U: 'up', D: 'down', L: 'left', R: 'right' } as const;
        if (a) for (const ch of c.path) await this.stepP(a, D[ch as 'U'], c.speed ?? 4);
      } else if ('face' in c) {
        const a = this.who(c.face);
        a?.face(c.dir === 'player' ? dirTo(a.x, a.y, this.player.x, this.player.y) : c.dir);
      } else if ('camera' in c) this.eye = c.camera === 'player' ? null : this.who(c.camera) ?? null;
      else if ('emote' in c) {
        this.who(c.emote)?.showEmote(EMOTE[c.icon], 800);
        if (c.icon === 'alert') audio.sfx('alert');
        await ui.wait(700);
      } else if ('show' in c) {
        const def = this.map.npcs.find((n) => n.id === c.show);
        if (def && !this.npcs.has(def.id)) {
          const g = this.wild.at(def.x, def.y);
          if (g) this.wild.remove(g);
          this.addNpc(def);
        }
      } else if ('hide' in c) {
        this.npcs.get(c.hide)?.destroy();
        this.npcs.delete(c.hide);
      } else if ('warp' in c) {
        await this.enter(c.warp, c.x, c.y, c.facing ?? 'down');
        this.busy = true;
      } else if ('wait' in c) await ui.wait(c.wait);
      else if ('music' in c) audio.music(c.music === this.map.music ? this.song() : c.music);
      else if ('sfx' in c) audio.sfx(c.sfx);
      else if ('quest' in c) this.quest(c.quest, c.stage, c.done);
      else if ('chapter' in c) {
        await ui.chapter(c.chapter, c.sub);
        if (this.capRaised) ui.toast(`Level cap raised to ${levelCap(s)}`);
        this.capRaised = false;
      }
      else if ('race' in c) {
        const def = this.map.races?.find((r) => r.id === c.race);
        if (def) this.race = { def, left: def.seconds };
        audio.sfx('horn');
      } else if ('autosave' in c) {
        this.savePos();
        if (save()) audio.sfx('save');
      } else if ('watch' in c) await this.watch(c.watch);
      else if ('theEnd' in c) await endCard(c.theEnd);
      else if ('until' in c) s.clock = restUntil(s.clock, c.until);
      else if ('beam' in c) {
        if (this.lightPath()?.lit && !(await this.exec(c.beam))) return false;
      } else if ('shake' in c) shakeScreen(this, c.shake, 0.006);
      else if ('flash' in c) ui.flash(UI.accent, 900);
    }
    this.refreshPickups();
    return true;
  }

  /** Plays an epilogue in its places. Afterwards the clock and every flag are as they were, and the screen is dark. */
  private async watch(id: EndingId): Promise<void> {
    const s = session.state;
    const kept = { clock: s.clock, flags: { ...s.flags } };
    this.watching = true;
    delete s.flags.ending_relit;
    delete s.flags.ending_chosen;
    s.flags[`ending_${id}`] = true;
    audio.music('epilogue');
    try {
      for (const { map, x, y, hour, script } of EPILOGUES[id]) {
        await ui.fade(1, 500);
        s.clock = Math.floor(kept.clock / DAY) * DAY + hour * 60;
        await this.enter(map, x, y, 'down');
        await this.exec(script);
      }
      await ui.fade(1, 700);
    } finally {
      Object.assign(s, kept);
      this.watching = false;
    }
  }

  /** Redraws the map when it depends on a flag that just changed. */
  private flagChanged(flag: string): void {
    const parts = [...(this.map.objects ?? []), ...(this.map.winds ?? [])];
    if (parts.some((o) => o.cond && JSON.stringify(o.cond).includes(`"${flag}"`))) this.rebuildTiles();
    // Turned wind puts people down somewhere else, and that spot has to be clear.
    for (const g of [...this.wild.list]) if (this.windy(g.x, g.y)) this.wild.remove(g);
  }

  private async chooseStarter(): Promise<void> {
    const id = await starterSelect();
    const name = SPECIES[id].name;
    setStarter(id);
    const g = createGlim(id, 5, session.rng, { metAt: this.map.name });
    audio.fanfare('victory');
    await ui.say(`You chose ${name}!`);
    if ((await ui.ask(`Give ${name} a nickname?`)) === 0) g.nickname = (await ui.textField(`${name}'s nickname`, '', 10, true)) ?? undefined;
    receiveGlim(session.state, g);
  }

  private quest(id: string, stage?: number, done?: boolean): void {
    const q = session.state.quests;
    const cur = q[id];
    // Hearing about a quest again never moves it backwards.
    if (cur?.done || (!done && cur && (stage ?? 0) <= cur.stage)) return;
    q[id] = { stage: stage ?? cur?.stage ?? 0, done: !!done };
    ui.toast(`${done ? 'Quest complete' : cur ? 'New objective' : 'New quest'}: ${QUESTS[id].name}`);
    if (done) audio.fanfare('victory');
  }

  /** Playtest hook: put one specific Glim near the player. */
  debugSpawn(species: string, level: number, dx: number, dy: number, alt = false): Wild {
    return this.wild.create({ species, habitat: ['fern', 'grass', 'floor'], levels: [level, level], weight: 1 }, this.player.x + dx, this.player.y + dy, alt);
  }
}
