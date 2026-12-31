// Everything the Vigil explains: cards beside a menu, and the pages behind the I key.
import { MOVES } from '../data/moves';
import { hex, RAMPS, UI } from '../data/palette';
import { STATUSES } from '../data/statuses';
import type { MoveData, TypeId } from '../data/schema';
import { REACTIONS, TYPE_INFO } from '../data/types';
import { BUILD_LIST, BUILDS } from '../data/vigil/builds';
import { GATE_NAME, type BuildData, type BuildId, type VigilNight, type VigilWave } from '../data/vigil/schema';
import { kindsOf, type WatchEnd } from '../engine/vigil/progress';
import { SPECIES } from '../data/species';
import { BEHAVIOR_TRAITS, GIANT_TRAIT, LOSS_HINTS, TYPE_TRAITS, VIGIL_REACTIONS, type TipId, type Trait } from '../data/vigil/words';
import { displayName, speciesOf, type GlimInstance } from '../engine/glim';
import { typeMultiplier, typesAgainst } from '../engine/typechart';
import { attackReach, baseSpeed, blockCount, moveRange, rechargeSeconds, stanceAttacks, type Stance } from '../engine/vigil/moves';
import type { DimUnit, GlimUnit, Vigil } from '../engine/vigil/vigil';
import { typeRow } from './fieldPage';
import { TYPE_PAGE, type InfoPage } from './infoPages';
import { dimKey, glimKey } from './sprites';
import { EXTRA_KEYS, NUMBER_KEYS } from './input';
import { ui, W, type Box } from './ui';

export const STANCE_NAME: Record<Stance, string> = { front: 'Front', back: 'Back' };
export const CARD_W = 214;
/** Structures always have the first keys and Glims the rest, whatever a night allows. */
export const TRAY_KEYS = `${NUMBER_KEYS}-${EXTRA_KEYS}`;
export const GLIM_KEYS = TRAY_KEYS.slice(BUILD_LIST.length);
const LINE = 11;
/** Frames of one structure in ui/builds: two whole, two cracked. */
export const BUILD_FRAMES = 4;

export const tiles = (n: number): string => `${Math.round(n * 10) / 10} tiles`;
const seconds = (n: number): string => `${n.toFixed(1)} s`;
export const rangeText = (mv: MoveData): string => (mv.category === 'status' ? 'Support' : mv.contact ? 'Touch' : tiles(moveRange(mv)));

/** What makes a Dim special, most important first. */
export function traitsOf(species: { types: readonly TypeId[]; overworld: { behavior: keyof typeof BEHAVIOR_TRAITS } }, boss = false): Trait[] {
  return [boss ? GIANT_TRAIT : null, ...species.types.map((t) => TYPE_TRAITS[t]), BEHAVIOR_TRAITS[species.overworld.behavior]].filter((t): t is Trait => !!t);
}

/** Whether a Glim has an attack for its stance that hits these types hard. */
export function strongAgainst(g: GlimInstance, stance: Stance, types: readonly TypeId[]): boolean {
  return stanceAttacks(g.moves, stance).some((mv) => typeMultiplier(mv.type, types) > 1.01);
}

/** The reactions a build's Echo can be part of, as "Volt: Blackout". */
function echoPartners(type: TypeId): string[] {
  return REACTIONS.filter((r) => r.pair.includes(type)).map((r) => `${TYPE_INFO[r.pair[r.pair[0] === type ? 1 : 0]].name}: ${r.name}`);
}

/** Two short lines: HP and damage, then reach. */
function buildFacts(d: BuildData, v: Vigil): string[] {
  const p = d.pulse;
  if (d.aura) return [`HP ${v.buildHp(d.id)}   Heals ${Math.round(v.auraHeal(d.id) * 100)}% every ${seconds(d.aura.every)}`, `Reach ${tiles(d.aura.range)}`];
  if (!p) return [`HP ${v.buildHp(d.id)}`, '+1 tile of reach for the Glim on top'];
  return [`HP ${v.buildHp(d.id)}   About ${v.pulseDamage(d.id)} damage every ${seconds(p.every)}`, `Reach ${tiles(p.range)}${p.push ? `   Pushes ${tiles(p.push)}` : ''}`];
}

/** A card in the corner under the menu. */
export function buildCard(b: Box, x: number, y: number, kind: BuildId, v: Vigil, note: string, refused: string | null): void {
  const d = BUILDS[kind];
  const about = ui.wrap(d.description, CARD_W - 18);
  const facts = refused ? [] : buildFacts(d, v);
  ui.panel(b, x, y, CARD_W, 92);
  ui.text(b, x + 9, y + 8, d.name, UI.accent);
  ui.text(b, x + CARD_W - 9, y + 8, `${d.cost} light`, RAMPS.gold[2], 1);
  ui.text(b, x + 9, y + 20, about.join('\n'));
  ui.text(b, x + 9, y + 20 + about.length * LINE, facts.join('\n'), UI.textDim);
  if (refused) ui.para(b, x + 9, y + 58, refused, CARD_W - 18, UI.hpLow);
  else ui.text(b, x + 9, y + 77, note, RAMPS.teal[2]);
}

export function glimCard(b: Box, x: number, y: number, slot: number, stance: Stance, v: Vigil, onWall: boolean, refused: string | null): void {
  const { glim, cost } = v.roster[slot];
  const wave = v.nextWaves(1)[0]?.wave;
  const foe = wave && speciesOf({ species: wave.species } as GlimInstance);
  ui.panel(b, x, y, CARD_W, 92);
  ui.text(b, x + 9, y + 8, displayName(glim), UI.accent);
  speciesOf(glim).types.forEach((t, i) => ui.typeTag(b, x + 80 + i * 24, y + 7, t));
  ui.text(b, x + CARD_W - 9, y + 8, `${cost} light`, RAMPS.gold[2], 1);
  const job = stance === 'front' ? `Front: holds up ${blockCount(glim)} at once` : `Back: reaches ${tiles(attackReach(glim.moves, stance, onWall))}${onWall ? ' from this wall' : ''}`;
  ui.text(b, x + 9, y + 20, job);
  stanceAttacks(glim.moves, stance).slice(0, 3).forEach((mv, i) => {
    ui.typeTag(b, x + 9, y + 32 + i * LINE, mv.type);
    ui.text(b, x + 36, y + 33 + i * LINE, mv.name);
    ui.text(b, x + CARD_W - 9, y + 33 + i * LINE, `Power ${mv.power}   ${rangeText(mv)}`, UI.textDim, 1);
  });
  if (refused) ui.para(b, x + 9, y + 68, refused, CARD_W - 18, UI.hpLow);
  else if (foe && strongAgainst(glim, stance, foe.types)) ui.text(b, x + 9, y + 74, `^ Strong against ${foe.name}, coming next`, UI.hpGood);
}

/** What to say about a kind of Dim the first time it comes, most important first. */
export function tipsFor(species: string, boss = false): TipId[] {
  const { types, overworld } = SPECIES[species];
  const about = [...types, overworld.behavior].filter((t): t is TipId & TypeId => t === 'gale' || t === 'stone' || ['hidden', 'timid', 'aggressive', 'sleepy'].includes(t));
  return boss ? ['giant'] : about;
}

// ── Pages ────────────────────────────────────────────────────

export const HELP_PAGE: InfoPage = {
  title: 'Hold the light until dawn',
  draw(b) {
    const part = (y: number, head: string, lines: string[]) => {
      ui.text(b, 14, y, head, UI.accent);
      lines.forEach((l, i) => ui.text(b, 14, y + 12 + i * LINE, l));
    };
    part(30, 'The night', [
      'Dims have lost their color. Each one that reaches the fire puts out a flame.',
      'Glims and structures remind them who they are. Hold on until dawn to win.',
      'Placing and building takes light. It grows by itself, and with every Dim reminded.',
    ]);
    part(82, 'Your Glims', [
      'Front Glims use moves that touch. They step out to meet Dims and hold them up.',
      'Back Glims use all other attacks, from a distance. They can stand on a Wall.',
      'Every hit leaves its Echo on a Dim for 3 seconds. The next hit can react with it.',
    ]);
    part(134, 'Keys', [
      'Arrows: move your lantern. Glims in its glow work 20% faster, and hidden Dims show up.',
      'Z: build, place or give orders, with a preview. Time stands still while you choose.',
      'The keys along the bottom build or place here at once, without a preview.',
      'M: pause or go on.   Hold Shift: faster.   X: menu.',
      'I: explains whatever is under your lantern, and leads to these pages.',
      'B: eleven blows on the anvil, on nights when Brannoc is there. Only once a night.',
    ]);
    part(219, 'Along the bottom', ['^ in green marks Glims that hit the next Dims hard. They are shown at the top right.']);
  },
};

export const structuresPage = (v: Vigil): InfoPage => ({
  title: 'Structures',
  draw(b) {
    BUILD_LIST.filter((d) => v.night.builds.includes(d.id)).forEach((d, i) => {
      const y = 26 + i * 50;
      ui.panel(b, 6, y, W - 12, 49);
      ui.image(b, 18, y + 12, 'ui/builds', BUILD_LIST.indexOf(d) * BUILD_FRAMES);
      ui.text(b, 44, y + 6, d.name, UI.accent);
      ui.text(b, W - 18, y + 6, `${d.cost} light`, RAMPS.gold[2], 1);
      ui.text(b, 44, y + 16, d.description);
      ui.text(b, 44, y + 26, buildFacts(d, v).join('   '), UI.textDim);
      ui.text(b, 44, y + 36, d.pulse ? `Its ${TYPE_INFO[d.pulse.type].name} Echo reacts with ${echoPartners(d.pulse.type).join(', ')}` : d.tip, RAMPS.teal[2]);
    });
    ui.para(b, 12, 229, 'Dims walk around a structure if that is not much further, and break it if it is. Taking one down gives back up to half its light.', 456, UI.textDim);
  },
});

export const REACTIONS_PAGE: InfoPage = {
  title: 'Echo reactions in a Vigil',
  draw(b) {
    ui.text(b, 12, 32, 'The colored dot above a Dim is its Echo. Hit it with the other type of a pair, in either order.');
    REACTIONS.forEach((r, i) => {
      const y = 52 + i * 19;
      ui.rect(b, 8, y - 3, 464, 18, i % 2 ? UI.bg : UI.panel);
      ui.typeChip(b, 12, y, r.pair[0]);
      ui.text(b, 54, y + 2, '+');
      ui.typeChip(b, 62, y, r.pair[1]);
      ui.text(b, 108, y + 2, r.name, UI.accent);
      ui.text(b, 172, y + 2, VIGIL_REACTIONS[r.id]);
    });
  },
};

function portrait(b: Box, key: string): void {
  ui.panel(b, 8, 28, 72, 72);
  ui.image(b, 12, 32, key);
}

/** The top of a page about somebody: picture, types, HP and status. */
function header(b: Box, f: GlimUnit | DimUnit, key: string): void {
  portrait(b, key);
  f.types.forEach((t, i) => ui.typeChip(b, 90 + i * 42, 30, t));
  ui.text(b, 180, 32, `Level ${f.glim.level}`, UI.textDim);
  ui.text(b, 240, 32, `HP ${Math.ceil(f.hp)}/${f.maxHp}`);
  if (f.status) {
    ui.statusChip(b, 320, 30, f.status.id);
    ui.text(b, 348, 32, STATUSES[f.status.id].name);
  }
}

function glimPage(g: GlimUnit): InfoPage {
  return {
    title: displayName(g.glim),
    draw(b) {
      header(b, g, glimKey(ui, g.glim.species, g.glim.alt));
      const front = g.stance === 'front';
      ui.para(b, 90, 48, front
        ? `Front: leaves its post to meet Dims up to 3 tiles away, and holds up ${blockCount(g.glim)} at once. Its attacks are the ones that touch.`
        : `Back: keeps its distance and attacks from up to ${tiles(attackReach(g.glim.moves, 'back', g.wall !== null))} away.${g.wall !== null ? ' On a wall it reaches further, and Dims cannot touch it.' : ' On a Wall it would reach 1 tile further.'}`, 376);
      ui.text(b, 90, 86, 'Support moves are used by themselves, whenever somebody needs them.', UI.textDim);
      const speed = baseSpeed(g.glim);
      const used = new Set(stanceAttacks(g.glim.moves, g.stance).map((m) => m.id));
      g.glim.moves.map((m) => MOVES[m]).forEach((mv, i) => {
        const y = 106 + i * 35;
        const on = mv.category === 'status' || used.has(mv.id);
        ui.panel(b, 6, y, W - 12, 33);
        ui.typeChip(b, 14, y + 6, mv.type);
        ui.text(b, 58, y + 8, mv.name, on ? UI.text : UI.textDim);
        ui.text(b, 170, y + 8, mv.power ? `Power ${mv.power}` : '', UI.textDim);
        ui.text(b, 240, y + 8, rangeText(mv), UI.textDim);
        ui.text(b, 310, y + 8, `every ${seconds(rechargeSeconds(mv) / speed)}`, UI.textDim);
        if (!on) ui.text(b, W - 16, y + 8, `${STANCE_NAME[front ? 'back' : 'front']} only`, UI.hpLow, 1);
        ui.text(b, 58, y + 20, mv.description, on ? UI.text : UI.textDim);
      });
    },
  };
}

function dimPage(d: DimUnit): InfoPage {
  const species = speciesOf(d.glim);
  return {
    title: `${d.boss ? 'Giant ' : 'Dim '}${displayName(d.glim)}`,
    draw(b) {
      header(b, d, dimKey(ui, d.glim.species, false));
      const { strong, weak } = typesAgainst(d.types);
      typeRow(b, 90, 50, 'Weak to', strong);
      typeRow(b, 90, 64, 'Resists', weak);
      let y = 112;
      ui.text(b, 14, y, 'How it behaves', UI.accent);
      for (const t of traitsOf(species, d.boss)) ui.text(b, 14, (y += 13), t.text);
      y += 22;
      ui.text(b, 14, y, 'Echo', UI.accent);
      if (!d.echo) ui.text(b, 14, y + 13, 'None. Any hit that is not Plain leaves one for 3 seconds.');
      else {
        const type = d.echo.type;
        ui.text(b, 14, (y += 13), `${TYPE_INFO[type].name}. Hit it now with:`);
        for (const r of REACTIONS.filter((q) => q.pair.includes(type))) {
          y += 14;
          ui.typeChip(b, 14, y, r.pair[r.pair[0] === type ? 1 : 0]);
          ui.text(b, 60, y + 2, r.name, UI.accent);
          ui.text(b, 124, y + 2, VIGIL_REACTIONS[r.id]);
        }
      }
    },
  };
}

/** The pages behind the I key, starting with whoever is under the lantern. */
export function vigilPages(v: Vigil, unit: GlimUnit | DimUnit | undefined, onBuild: boolean): InfoPage[] {
  const structures = v.night.builds.length ? [structuresPage(v)] : [];
  const rules = onBuild ? [...structures, HELP_PAGE] : [HELP_PAGE, ...structures];
  const about = unit ? [unit.side === 'glim' ? glimPage(unit) : dimPage(unit)] : [];
  return [...about, ...rules, REACTIONS_PAGE, TYPE_PAGE];
}

/** One group of Dims that is on its way. */
export function waveCard(b: Box, x: number, y: number, w: number, wave: VigilWave, wait: number, showGate: boolean): void {
  const s = speciesOf({ species: wave.species } as GlimInstance);
  ui.panel(b, x, y, w, 32);
  const { size } = s.overworld;
  const img = ui.add.image(x + 16, y + 16, dimKey(ui, wave.species), 0);
  if (size > 24) img.setScale(0.75);
  b.add(img);
  ui.text(b, x + 31, y + 6, `x${wave.n}`);
  if (showGate) ui.text(b, x + 5, y + 5, GATE_NAME[wave.gate].letter, RAMPS.teal[2]);
  const tag = traitsOf(s, wave.boss)[0]?.tag;
  if (tag) ui.text(b, x + w - 7, y + 6, tag, UI.accent, 1);
  s.types.forEach((t, i) => ui.typeTag(b, x + 31 + i * 23, y + 17, t));
  ui.text(b, x + w - 7, y + 18, `${Math.max(0, Math.ceil(wait))}`, UI.textDim, 1);
}

const COMING_W = 154;

/** Before a night: what is new, and who is on the way. */
export function nightPage(night: VigilNight, number: number, help: number): InfoPage {
  return {
    title: night.endless ? night.name : `Night ${number}: ${night.name}`,
    draw(b) {
      ui.text(b, 14, 30, night.endless ? 'How it goes' : 'New tonight', UI.accent);
      night.lesson.forEach((l, i) => ui.text(b, 14, 43 + i * 12, l));
      ui.text(b, 14, 86, 'You have', UI.accent);
      ui.text(b, 14, 99, `Room for ${night.slots} Glims at once, and ${night.light} light to begin with.`);
      const builds = night.builds.map((k) => BUILDS[k].name).join(', ');
      if (help) ui.text(b, 466, 86, `Brannoc adds ${help} light`, RAMPS.gold[2], 1);
      if (builds) ui.text(b, 14, 111, `Brannoc can build: ${builds}.`);
      ui.text(b, 14, 130, 'On the way', UI.accent);
      kindsOf(night).forEach((id, i) => {
        const [x, y] = [8 + (i % 3) * (COMING_W + 1), 142 + Math.floor(i / 3) * 35];
        const s = SPECIES[id];
        ui.panel(b, x, y, COMING_W, 33);
        const img = ui.add.image(x + 18, y + 16, dimKey(ui, id), 0);
        b.add(img);
        ui.text(b, x + 34, y + 7, s.name);
        traitsOf(s).filter((t) => t.tag).forEach((t, n) => ui.text(b, x + COMING_W - 8, y + 7 + n * 12, t.tag, UI.accent, 1));
        s.types.forEach((t, n) => ui.typeTag(b, x + 34 + n * 24, y + 18, t));
      });
    },
  };
}

/** Minutes and seconds, as on a stopwatch. */
export const clockText = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** The entry with the highest number, if there is one. */
const most = <T extends [string, number]>(list: T[]): T | undefined => list.sort((a, b) => b[1] - a[1])[0];

/** The panel in the morning: how it went, who did it, and what to try next. */
export function summary(b: Box, v: Vigil, x: number, y: number, w: number, cinders: number, watch?: WatchEnd): void {
  const { won, stars } = v.result!;
  const { stats } = v;
  const mid = x + w / 2;
  ui.panel(b, x, y, w, 146);
  ui.text(b, mid, y + 10, won ? 'Dawn!' : watch && v.flames ? 'You end the watch' : 'The fire went out', UI.accent, 0.5);
  if (won) for (let i = 0; i < 3; i++) {
    b.add(ui.add.image(mid - 22 + i * 22, y + 32, 'ui/particles', 4).setScale(2).setTint(hex(i < stars ? RAMPS.gold[2] : UI.panelLight)));
  }
  else if (watch) {
    ui.text(b, mid, y + 24, `Score ${v.score} in ${clockText(v.time)}`, UI.text, 0.5);
    const { score, seconds: held } = watch.before;
    ui.text(b, mid, y + 36, watch.record ? 'Your best watch so far!' : score ? `Your best is ${score} in ${clockText(held)}` : 'No Dim was reminded.', watch.record ? UI.hpGood : UI.textDim, 0.5);
  } else ui.text(b, mid, y + 27, 'It can be lit again. Nothing is lost.', UI.text, 0.5);
  const line = (n: number, label: string, text: string, color: string = UI.text) => {
    ui.text(b, x + 14, y + 50 + n * 14, label, UI.textDim);
    ui.text(b, x + 120, y + 50 + n * 14, text, color);
  };
  line(0, 'Dims reminded', `${stats.reminded}, with ${stats.reactions} ${stats.reactions === 1 ? 'reaction' : 'reactions'}`);
  const helpers: Array<[string, number]> = [
    ...Object.entries(stats.byGlim).map(([slot, n]): [string, number] => [displayName(v.roster[Number(slot)].glim), n]),
    ...Object.entries(stats.byBuild).map(([kind, n]): [string, number] => [`the ${BUILDS[kind as BuildId].name}`, n]),
  ];
  const best = most(helpers);
  line(1, 'Most by', best ? `${best[0]} (${best[1]})` : 'nobody', UI.accent);
  const reaction = most(Object.entries(stats.byReaction));
  line(2, 'Best reaction', reaction ? `${REACTIONS.find((r) => r.id === reaction[0])!.name} (${reaction[1]} times)` : 'none yet');
  const lost = Object.entries(stats.flamesTo).sort((p, q) => q[1] - p[1]);
  line(3, 'Flames lost', lost.length ? lost.slice(0, 3).map(([id, n]) => `${SPECIES[id].name} ${n}`).join(', ') : 'none!', lost.length ? UI.text : UI.hpGood);
  line(4, 'Glims fainted', `${stats.fainted}`);
  if (won || watch) ui.text(b, mid, y + 126, `Cinders for the forge: +${cinders}`, RAMPS.red[4], 0.5);
  if (won || watch || !lost.length) return;
  const why = stats.reminded ? tipsFor(lost[0][0]).find((t) => LOSS_HINTS[t]) : undefined;
  ui.text(b, mid, y + 126, (why && LOSS_HINTS[why]) ?? LOSS_HINTS.other, RAMPS.teal[2], 0.5);
}
