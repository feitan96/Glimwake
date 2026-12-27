// A player that reads the game's state but acts only through real key presses.
import { Driver } from './driver';

export interface St {
  map: string; x: number; y: number; facing: string; moving: boolean; busy: boolean; captured: boolean; raw: boolean;
  battle: boolean; stage: string; title: boolean; party: string; money: number;
}

const STATE = `(() => { const g = glimwake, s = g.session.state, w = g.game.scene.getScene('World'), b = g.game.scene.getScene('Battle');
  const on = g.game.scene.isActive('Battle'); const p = w && w.player;
  return { map: w?.map?.id ?? '', x: p?.x ?? 0, y: p?.y ?? 0, facing: p?.facing ?? '', moving: !!p?.moving, busy: !!w?.busy, captured: g.input.captured, raw: !!g.input.raw,
    battle: on, stage: on ? b.probe.stage : '', title: g.game.scene.isActive('Title'),
    party: (s?.party ?? []).map(q => q.species + q.level + ':' + q.hp).join(' '), money: s?.money ?? 0 }; })()`;

/** Best affordable move and target for the Glim being commanded. */
const PLAN = `(() => { const b = glimwake.game.scene.getScene('Battle'), e = b.engine, c = e.byId(b.probe.id); const foes = e.foesOf(c);
  let best = { i: c.glim.moves.length, t: 0, v: 5 };
  c.glim.moves.forEach((m, i) => { if (!e.canUseMove(c, m)) return; const mv = b.moveData(m); foes.forEach((f, t) => {
    const v = mv.power ? mv.power * b.multOn(mv, f) * (e.previewReaction(c, m, new Map()).reaction ? 1.4 : 1) * (mv.target === 'enemies' ? foes.length : 1) * (mv.category === 'physical' ? c.stats.atk : c.stats.mag) / 50 : 4;
    if (v > best.v) best = { i, t, v }; }); });
  const f = foes[0]; return { ...best, n: c.glim.moves.length + 1, foe: f.glim.hp / f.stats.hp, foes: foes.length, canBond: e.canBond(), first: e.playerControlled()[0] === c, have: glimwake.session.state.party.some(q => q.species === f.glim.species), sp: f.glim.species }; })()`;

export class Bot {
  battles = 0;
  bondWanted = new Set<string>();
  shots: Record<string, string> = {};
  private wasBattle = false;
  constructor(public d: Driver) {}

  st(): Promise<St> {
    return this.d.eval<St>(STATE);
  }

  private async once(stage: string): Promise<void> {
    if (!this.shots[stage]) return;
    await this.d.wait(150);
    await this.d.shot(this.shots[stage]);
    delete this.shots[stage];
  }

  /** Handles one battle decision or advances one message. */
  async battleStep(s: St): Promise<void> {
    const d = this.d;
    if (!this.wasBattle) {
      this.wasBattle = true;
      this.battles++;
    }
    if (s.stage === 'command') {
      const p = await d.eval<{ i: number; t: number; n: number; foe: number; canBond: boolean; first: boolean; have: boolean; sp: string }>(PLAN);
      await this.once('command');
      if (process.env.TRACE) console.log('   ', JSON.stringify(p), await d.eval(`glimwake.game.scene.getScene('Battle').engine.active.flat().filter(Boolean).map(c => c.glim.species + c.glim.level + ' ' + c.glim.hp + '/' + c.stats.hp + ' s' + c.stamina + ' ' + c.glim.moves).join(' | ')`), 'lanterns', await d.eval(`JSON.stringify(glimwake.session.state.bag)`));
      const lamps = await d.eval<number>(`(glimwake.session.state.difficulty !== 'hard' ? 1 : glimwake.session.state.bag.tin_lantern ?? 0) + (glimwake.session.state.bag.brass_lantern ?? 0) + (glimwake.session.state.bag.silver_lantern ?? 0)`);
      if (p.canBond && p.first && lamps && this.bondWanted.has(p.sp) && !p.have && p.foe < 0.5) {
        await d.press('ArrowRight', 60);
        await d.press('ArrowRight', 60);
        await d.press('z', 150);
        const kinds = await d.eval<number>(`['tin_lantern', 'brass_lantern', 'silver_lantern'].filter(k => glimwake.session.state.bag[k] > 0 || (k === 'tin_lantern' && glimwake.session.state.difficulty !== 'hard')).length`);
        if (kinds > 1) await d.press('z', 150); // choose a lantern
        return;
      }
      await d.press('z', 60);
      await this.once('fight');
      for (let k = 0; k < 6; k++) {
        const cur = await d.eval<number>(`glimwake.game.scene.getScene('Battle').probe.cur`);
        if (cur === p.i) break;
        await d.press('ArrowDown', 30);
      }
      await d.press('z', 60);
      const q = await d.eval<{ stage: string; target: number }>(`glimwake.game.scene.getScene('Battle').probe`);
      if (q.stage === 'fight' && q.target >= 0) {
        await this.once('target');
        if (q.target !== p.t) await d.press('ArrowRight', 30);
        await d.press('z', 60);
      }
      return;
    }
    if (s.stage === 'fight') return void (await d.press('x'));
    if (s.stage === 'ring') {
      await this.once('ring');
      const end = Date.now() + 4000;
      while (Date.now() < end) {
        const q = await d.eval<{ stage: string; r: number }>(`glimwake.game.scene.getScene('Battle').probe`);
        if (q.stage !== 'ring') return;
        if (q.r < 26) return void (await d.press('z'));
        await d.wait(8);
      }
      return;
    }
    await this.once('anim');
    if (s.raw) return void (await d.press('Escape'));
    if (s.captured) return void (await d.press('z', 50));
    await d.wait(50);
  }

  /** Handles whatever is on screen until the player can walk again. */
  async settle(ms = 240000): Promise<void> {
    const end = Date.now() + ms;
    for (;;) {
      const s = await this.st();
      if (!s.battle) this.wasBattle = false;
      if (s.battle) await this.battleStep(s);
      else if (s.raw) await this.d.press('Escape');
      else if (s.captured) await this.d.press('z', 60);
      else if (s.busy || !s.map) await this.d.wait(60);
      else return;
      if (Date.now() > end) {
        await this.d.shot('stuck');
        throw new Error(`Stuck: ${JSON.stringify(s)}`);
      }
    }
  }

  /** Walks (or runs) to a tile, handling anything that happens on the way. */
  async goTo(x: number, y: number, o: { run?: boolean; near?: boolean; bump?: boolean } = {}): Promise<void> {
    const d = this.d;
    const start = (await this.st()).map;
    let held = '';
    const release = async () => {
      if (held) await d.page.keyboard.up(held);
      held = '';
    };
    if (o.run) await d.page.keyboard.down('Shift');
    const end = Date.now() + 90000;
    try {
      for (;;) {
        const s = await this.st();
        if (s.captured || s.battle || s.busy) {
          await release();
          await this.settle();
          continue;
        }
        if (s.map !== start) return;
        const near = Math.abs(s.x - x) + Math.abs(s.y - y);
        if (near === 0 || (o.near && near === 1)) {
          await release();
          await d.wait(60);
          const q = await this.st();
          if (!q.busy && !q.captured && !q.moving) {
            const dist = Math.abs(q.x - x) + Math.abs(q.y - y);
            if (dist === 0 || (o.near && dist === 1)) return;
          }
          continue;
        }
        // On a map with wind the search runs forward, and a lane or a slide over ice counts as one step to where it ends. Timed gusts count as walls.
        const fly = (avoid: boolean) => d.eval<string | null>(`(() => { const w = glimwake.game.scene.getScene('World'), b = w.built, W = b.w; const from = w.player.y * W + w.player.x, goal = ${y} * W + ${x};
          const D = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: W, ArrowUp: -W }, K = { right: 1, left: -1, down: W, up: -W };
          const on = (i) => { const q = b.winds.get(i); return q && q.on && !q.pulse ? q : null; };
          const rest = (i, k) => { while (k && b.slick[i] && !b.solid[i + k]) i += k; for (let q = on(i); q; q = on(i)) { const n = i + K[q.dir]; if (b.solid[n] && !on(n)) break; i = n; } return i; };
          if (from === goal || w.sliding || rest(from) !== from) return '';
          const first = new Map([[from, '']]); const q = [from];
          while (q.length) { const i = q.shift(); for (const [key, k] of Object.entries(D)) { const n = i + k; const nx = n % W, ny = Math.floor(n / W); if (n < 0 || n >= W * b.h || Math.abs(nx - i % W) > 1) continue;
            if (n === goal) return first.get(i) || key;
            if (w.blocked(nx, ny) || b.winds.get(n)?.pulse || w.map.warps.some(o => o.x === nx && o.y === ny) || (${avoid} && w.wild.list.some(g => Math.abs(g.x - nx) + Math.abs(g.y - ny) < 2))) continue;
            const to = rest(n, k); if (first.has(to)) continue; first.set(to, first.get(i) || key); q.push(to); if (to === goal) return first.get(to); } }
          return null; })()`);
        const find = (avoid: boolean) => d.eval<string | null>(`(() => { const w = glimwake.game.scene.getScene('World'), b = w.built, W = b.w; const from = w.player.y * W + w.player.x, goal = ${y} * W + ${x};
          const prev = new Map([[goal, -1]]); const q = [goal]; const D = [1, -1, W, -W];
          while (q.length && !prev.has(from)) { const i = q.shift(); for (const k of D) { const n = i + k; if (prev.has(n) || n < 0 || n >= b.w * b.h) continue; const nx = n % W, ny = Math.floor(n / W);
            if (Math.abs(nx - i % W) > 1) continue; if (n !== from && (w.blocked(nx, ny) || (${avoid} && w.wild.list.some(g => Math.abs(g.x - nx) + Math.abs(g.y - ny) < 2)) || w.map.warps.some(o => o.x === nx && o.y === ny))) continue; prev.set(n, i); q.push(n); } }
          if (from === goal) return ''; if (!prev.has(from)) return null; const n = prev.get(from); return { [1]: 'ArrowRight', [-1]: 'ArrowLeft', [W]: 'ArrowDown', [-W]: 'ArrowUp' }[n - from]; })()`);
        const search = (await d.eval<boolean>(`glimwake.game.scene.getScene('World').built.winds.size > 0 || glimwake.game.scene.getScene('World').built.slick.some(Boolean)`)) ? fly : find;
        const dir = (o.bump ? null : await search(true)) ?? (await search(false));
        if (dir === '') {
          await release();
          await d.wait(16);
          continue;
        }
        if (!dir) throw new Error(`No path in ${s.map} from ${s.x},${s.y} to ${x},${y}`);
        if (dir !== held) {
          await release();
          await d.page.keyboard.down(dir);
          held = dir;
        }
        await d.wait(16);
        if (Date.now() > end) {
          await d.shot('stuck');
          throw new Error(`Never reached ${x},${y} in ${s.map}; at ${s.x},${s.y}`);
        }
      }
    } finally {
      await release();
      if (o.run) await d.page.keyboard.up('Shift');
    }
  }

  /** Walks next to a tile (solid or an NPC), faces it and presses Z. */
  async use(x: number, y: number, run = true): Promise<void> {
    await this.goTo(x, y, { near: true, run });
    const s = await this.st();
    const k = s.x < x ? 'ArrowRight' : s.x > x ? 'ArrowLeft' : s.y < y ? 'ArrowDown' : 'ArrowUp';
    const want = { ArrowRight: 'right', ArrowLeft: 'left', ArrowDown: 'down', ArrowUp: 'up' }[k];
    if (s.facing !== want) await this.d.press(k, 60);
    await this.d.press('z', 120);
  }
}
