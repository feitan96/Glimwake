// Everything the Vigil explains: cards beside a menu, and the pages behind the I key.
import { MOVES } from '../data/moves';
import { RAMPS, UI } from '../data/palette';
import { STATUSES } from '../data/statuses';
import type { MoveData, TypeId } from '../data/schema';
import { REACTIONS, TYPE_INFO } from '../data/types';
import { BUILD_LIST, BUILDS } from '../data/vigil/builds';
import type { BuildData, BuildId, VigilWave } from '../data/vigil/schema';
import { BEHAVIOR_TRAITS, GIANT_TRAIT, TYPE_TRAITS, VIGIL_REACTIONS, type Trait } from '../data/vigil/words';
import { displayName, speciesOf, type GlimInstance } from '../engine/glim';
import { typeMultiplier, typesAgainst } from '../engine/typechart';
import { attackReach, baseSpeed, blockCount, moveRange, rechargeSeconds, stanceAttacks, type Stance } from '../engine/vigil/moves';
import type { DimUnit, GlimUnit, Vigil } from '../engine/vigil/vigil';
import { typeRow } from './fieldPage';
import { TYPE_PAGE, type InfoPage } from './infoPages';
import { dimKey, glimKey } from './sprites';
import { ui, W, type Box } from './ui';

export const STANCE_NAME: Record<Stance, string> = { front: 'Front', back: 'Back' };
export const CARD_W = 214;
const LINE = 11;

const tiles = (n: number): string => `${Math.round(n * 10) / 10} tiles`;
const seconds = (n: number): string => `${n.toFixed(1)} s`;
const rangeText = (mv: MoveData): string => (mv.category === 'status' ? 'Support' : mv.contact ? 'Touch' : tiles(moveRange(mv)));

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
  if (!p) return [`HP ${d.hp}`, '+1 tile of reach for the Glim on top'];
  return [`HP ${d.hp}   About ${v.pulseDamage(d.id)} damage every ${seconds(p.every)}`, `Reach ${tiles(p.range)}${p.push ? `   Pushes ${tiles(p.push)}` : ''}`];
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
      '1 to 3: build here at once.   4 to 0: place that Glim here at once.',
      'M: pause or go on.   Hold Shift: faster.   X: menu.',
      'I: explains whatever is under your lantern, and leads to these pages.',
    ]);
    part(208, 'Along the bottom', ['^ in green marks Glims that hit the next Dims hard. They are shown at the top right.']);
  },
};

export const structuresPage = (v: Vigil, icon: (b: Box, x: number, y: number, kind: BuildId) => void): InfoPage => ({
  title: 'Structures',
  draw(b) {
    BUILD_LIST.forEach((d, i) => {
      const y = 28 + i * 62;
      ui.panel(b, 6, y, W - 12, 59);
      icon(b, 16, y + 20, d.id);
      ui.text(b, 44, y + 9, d.name, UI.accent);
      ui.text(b, W - 18, y + 9, `${d.cost} light`, RAMPS.gold[2], 1);
      ui.text(b, 44, y + 21, d.description);
      ui.text(b, 44, y + 33, buildFacts(d, v).join('   '), UI.textDim);
      if (d.pulse) ui.text(b, 44, y + 45, `Its ${TYPE_INFO[d.pulse.type].name} Echo reacts with ${echoPartners(d.pulse.type).join(', ')}`, RAMPS.teal[2]);
      else ui.text(b, 44, y + 45, 'Close every way with walls and the Dims break through one of them.', RAMPS.teal[2]);
    });
    ui.para(b, 12, 220, 'Dims walk around a structure if that is not much further, and break it if it is. Taking one down gives back up to half its light.', 456, UI.textDim);
  },
});

const REACTIONS_PAGE: InfoPage = {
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
export function vigilPages(unit: GlimUnit | DimUnit | undefined, onBuild: boolean, structures: InfoPage): InfoPage[] {
  const rules = onBuild ? [structures, HELP_PAGE] : [HELP_PAGE, structures];
  const about = unit ? [unit.side === 'glim' ? glimPage(unit) : dimPage(unit)] : [];
  return [...about, ...rules, REACTIONS_PAGE, TYPE_PAGE];
}

/** One group of Dims that is on its way. */
export function waveCard(b: Box, x: number, y: number, w: number, wave: VigilWave, wait: number): void {
  const s = speciesOf({ species: wave.species } as GlimInstance);
  ui.panel(b, x, y, w, 32);
  const { size } = s.overworld;
  const img = ui.add.image(x + 16, y + 16, dimKey(ui, wave.species), 0);
  if (size > 24) img.setScale(0.75);
  b.add(img);
  ui.text(b, x + 31, y + 6, `x${wave.n}`);
  const tag = traitsOf(s, wave.boss)[0]?.tag;
  if (tag) ui.text(b, x + w - 7, y + 6, tag, UI.accent, 1);
  s.types.forEach((t, i) => ui.typeTag(b, x + 31 + i * 23, y + 17, t));
  ui.text(b, x + w - 7, y + 18, `${Math.max(0, Math.ceil(wait))}`, UI.textDim, 1);
}
