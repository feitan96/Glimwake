// Web Audio chiptune player: pulse / triangle / noise voices with a lookahead
// scheduler, plus synthesised sound effects. No audio files are used.
import { SONGS, type Wave } from '../data/music';
import { settings } from './settings';

const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function freq(n: string): number {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  if (!m) return 0;
  const semi = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** ((semi - 9) / 12);
}

interface Note { at: number; len: number; f: number; drum?: string }
interface Track { wave: Wave; vol: number; notes: Note[]; steps: number }

function parse(notes: string): { notes: Note[]; steps: number } {
  const out: Note[] = [];
  let at = 0;
  for (const tok of notes.split(/\s+/)) {
    if (!tok || tok === '|') continue;
    const [n, l] = tok.split(':');
    const len = l ? Number(l) : 1;
    if (n === 'k' || n === 's' || n === 'h') out.push({ at, len, f: 0, drum: n });
    else if (n !== '.') out.push({ at, len, f: freq(n) });
    at += len;
  }
  return { notes: out, steps: at };
}

class Playing {
  gain: GainNode;
  private tracks: Track[];
  private step: number;
  private start: number;
  private cursors: Array<{ i: number; loop: number }>;
  private timer = 0;
  done = false;

  constructor(private a: Audio, public id: string, dest: AudioNode, private onDone?: () => void) {
    const s = SONGS[id];
    const ctx = a.ctx!;
    this.gain = ctx.createGain();
    this.gain.connect(dest);
    this.step = 60 / s.bpm / s.stepsPerBeat;
    this.start = ctx.currentTime + 0.06;
    this.tracks = s.tracks.map((t) => ({ wave: t.wave, vol: t.vol, ...parse(t.notes) }));
    this.cursors = this.tracks.map(() => ({ i: 0, loop: 0 }));
    this.timer = window.setInterval(() => this.pump(), 40);
    this.pump();
  }

  private pump(): void {
    const ctx = this.a.ctx!;
    const horizon = ctx.currentTime + 0.2;
    const loop = SONGS[this.id].loop;
    let finished = true;
    this.tracks.forEach((t, k) => {
      const c = this.cursors[k];
      for (;;) {
        if (c.i >= t.notes.length) {
          if (!loop || t.notes.length === 0) {
            if (this.start + t.steps * this.step > ctx.currentTime) finished = false;
            return;
          }
          c.i = 0;
          c.loop++;
        }
        finished = false;
        const n = t.notes[c.i];
        const at = this.start + (c.loop * t.steps + n.at) * this.step;
        if (at > horizon) return;
        c.i++;
        // A background tab throttles timers: skip notes that are already late.
        if (at < ctx.currentTime - 0.05) continue;
        if (n.drum) this.a.drum(n.drum, at, t.vol, this.gain);
        else this.a.tone(t.wave, n.f, at, n.len * this.step * 0.92, t.vol, this.gain);
      }
    });
    if (finished && !this.done) {
      this.stop(0.05);
      this.onDone?.();
    }
  }

  stop(fade = 0.35): void {
    if (this.done) return;
    this.done = true;
    clearInterval(this.timer);
    const ctx = this.a.ctx!;
    this.gain.gain.setValueAtTime(this.gain.gain.value, ctx.currentTime);
    this.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + fade);
    window.setTimeout(() => this.gain.disconnect(), fade * 1000 + 400);
  }
}

class Audio {
  ctx: AudioContext | null = null;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private noiseBuf!: AudioBuffer;
  private waves: Partial<Record<Wave, PeriodicWave>> = {};
  private cur: Playing | null = null;
  want: string | null = null;

  /** Browsers only allow sound after a key press. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      this.ctx = new AudioContext();
    } catch {
      return;
    }
    const ctx = this.ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.musicBus.connect(comp);
    this.sfxBus.connect(comp);
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const [k, duty] of [['pulse12', 0.125], ['pulse25', 0.25], ['pulse50', 0.5]] as const) {
      const N = 32;
      const re = new Float32Array(N);
      const im = new Float32Array(N);
      for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
      this.waves[k] = ctx.createPeriodicWave(re, im);
    }
    this.volumes();
    if (this.want) this.music(this.want);
  }

  volumes(): void {
    if (!this.ctx) return;
    this.musicBus.gain.value = (settings.music / 10) ** 1.5 * 1.1;
    this.sfxBus.gain.value = (settings.sfx / 10) ** 1.5 * 1.1;
  }

  music(id: string | null): void {
    this.want = id;
    if (!this.ctx) return;
    if (this.cur && !this.cur.done && this.cur.id === id) return;
    this.cur?.stop();
    this.cur = id && SONGS[id] ? new Playing(this, id, this.musicBus) : null;
  }

  /** Plays a one-shot tune, then returns to whatever should be playing. */
  fanfare(id: string): void {
    if (!this.ctx || !SONGS[id]) return;
    this.cur?.stop(0.1);
    this.cur = new Playing(this, id, this.musicBus, () => {
      this.cur = null;
      if (this.want) this.music(this.want);
    });
  }

  tone(wave: Wave, f: number, at: number, len: number, vol: number, dest: AudioNode, slideTo?: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const pw = this.waves[wave];
    if (pw) o.setPeriodicWave(pw);
    else o.type = 'triangle';
    o.frequency.setValueAtTime(f, at);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), at + len);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.006);
    if (wave === 'triangle') g.gain.setValueAtTime(vol, at + len * 0.8);
    else g.gain.linearRampToValueAtTime(vol * 0.55, at + Math.min(len * 0.6, 0.25));
    g.gain.linearRampToValueAtTime(0, at + len);
    o.connect(g).connect(dest);
    o.start(at);
    o.stop(at + len + 0.02);
  }

  noise(at: number, len: number, vol: number, dest: AudioNode, cut: number, type: BiquadFilterType = 'lowpass'): void {
    const ctx = this.ctx!;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = type;
    fl.frequency.value = cut;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    s.connect(fl).connect(g).connect(dest);
    s.start(at, Math.random() * 0.5);
    s.stop(at + len + 0.02);
  }

  drum(d: string, at: number, vol: number, dest: AudioNode): void {
    if (d === 'k') this.tone('triangle', 130, at, 0.11, vol * 5, dest, 40);
    else if (d === 's') this.noise(at, 0.12, vol * 2.2, dest, 1800, 'highpass');
    else this.noise(at, 0.035, vol * 1.6, dest, 6500, 'highpass');
  }

  sfx(id: string): void {
    if (!this.ctx || this.ctx.state !== 'running' || settings.sfx === 0) return;
    const t = this.ctx.currentTime + 0.002;
    const d = this.sfxBus;
    const p = (f: number, at: number, len: number, vol = 0.16, to?: number, w: Wave = 'pulse25') => this.tone(w, f, t + at, len, vol, d, to);
    const n = (at: number, len: number, vol: number, cut: number, type: BiquadFilterType = 'lowpass') => this.noise(t + at, len, vol, d, cut, type);
    const seq = (fs: number[], gap: number, len: number, vol = 0.14, w: Wave = 'pulse25') => fs.forEach((f, i) => p(f, i * gap, len, vol, undefined, w));
    switch (id) {
      case 'blip': p(620, 0, 0.035, 0.09); break;
      case 'text': p(430 + Math.random() * 60, 0, 0.02, 0.045, undefined, 'pulse12'); break;
      case 'confirm': seq([660, 990], 0.05, 0.07, 0.12); break;
      case 'cancel': seq([520, 350], 0.05, 0.07, 0.1); break;
      case 'deny': seq([180, 150], 0.07, 0.08, 0.14, 'pulse50'); break;
      case 'bump': p(110, 0, 0.07, 0.25, 70, 'triangle'); break;
      case 'step': n(0, 0.03, 0.05, 900); break;
      case 'wade': n(0, 0.08, 0.07, 1500, 'bandpass'); break;
      case 'rustle': n(0, 0.09, 0.09, 3500, 'highpass'); break;
      case 'door': n(0, 0.06, 0.3, 500); p(200, 0.07, 0.09, 0.2, 130, 'triangle'); break;
      case 'alert': seq([880, 1320], 0.07, 0.13, 0.17); break;
      case 'question': p(500, 0, 0.12, 0.1, 760); break;
      case 'hit': n(0, 0.13, 0.5, 1400); p(210, 0, 0.1, 0.2, 80, 'triangle'); break;
      case 'strong': n(0, 0.22, 0.7, 2600); p(300, 0, 0.2, 0.26, 50, 'pulse50'); break;
      case 'weak': n(0, 0.08, 0.28, 600); break;
      case 'crit': n(0, 0.28, 0.75, 4200); p(900, 0, 0.18, 0.2, 90, 'pulse12'); break;
      case 'whoosh': n(0, 0.18, 0.2, 1600, 'bandpass'); break;
      case 'faint': p(420, 0, 0.5, 0.2, 60); break;
      case 'levelup': seq([523, 659, 784, 1047], 0.07, 0.12); break;
      case 'up': seq([440, 554, 659], 0.05, 0.08, 0.1); break;
      case 'down': seq([440, 370, 294], 0.05, 0.08, 0.1); break;
      case 'throw': p(300, 0, 0.22, 0.14, 1100); break;
      case 'shake': seq([740, 620], 0.08, 0.09, 0.13); break;
      case 'bonded': seq([523, 659, 784, 1047, 1319], 0.09, 0.2, 0.15); break;
      case 'break': n(0, 0.16, 0.4, 3000, 'highpass'); p(500, 0, 0.2, 0.15, 160); break;
      case 'sparkle': seq([1568, 2093, 2637, 2093], 0.06, 0.09, 0.08, 'pulse12'); break;
      case 'echo': p(784, 0, 0.3, 0.09, undefined, 'triangle'); p(784, 0.12, 0.3, 0.05, undefined, 'triangle'); p(784, 0.24, 0.3, 0.03, undefined, 'triangle'); break;
      case 'reaction': seq([392, 587, 880, 1175], 0.045, 0.16, 0.15); n(0.1, 0.3, 0.35, 2200); break;
      case 'heal': seq([523, 784, 659, 1047], 0.09, 0.16, 0.11, 'triangle'); break;
      case 'shield': seq([330, 495], 0.04, 0.2, 0.16, 'triangle'); break;
      case 'jingle': case 'item': seq([659, 784, 988, 1319], 0.08, 0.14, 0.13); break;
      case 'save': seq([587, 880], 0.09, 0.14, 0.1, 'triangle'); break;
      case 'battle': for (let i = 0; i < 6; i++) p(200 + i * 110, i * 0.06, 0.08, 0.17, 700 - i * 60, 'pulse50'); break;
      case 'slide': n(0, 0.22, 0.05, 4200, 'bandpass'); break;
      case 'splash': n(0, 0.25, 0.3, 1100); break;
      case 'waylamp': seq([262, 392, 523, 784, 1047], 0.08, 0.3, 0.1, 'triangle'); break;
      case 'travel': seq([392, 523, 659, 784, 1047, 1319], 0.05, 0.22, 0.09, 'triangle'); n(0, 0.45, 0.06, 3000); break;
      case 'horn': p(147, 0, 0.6, 0.16, undefined, 'pulse50'); p(110, 0, 0.6, 0.2, undefined, 'triangle'); n(0.5, 0.5, 0.15, 900); break;
      case 'lift': n(0, 0.9, 0.16, 700, 'bandpass'); seq([165, 175, 185, 196, 208], 0.16, 0.16, 0.12, 'triangle'); p(988, 0.85, 0.3, 0.1, undefined, 'triangle'); break;
      case 'vane': n(0, 0.12, 0.2, 900); seq([311, 415, 554], 0.09, 0.14, 0.11, 'triangle'); n(0.25, 0.45, 0.16, 1500, 'bandpass'); break;
      case 'wind': n(0, 0.55, 0.22, 1300, 'bandpass'); p(260, 0, 0.4, 0.05, 620, 'triangle'); break;
      case 'bell': for (const [f, vol, len] of [[131, 0.24, 2.6], [262, 0.14, 2.2], [314, 0.09, 1.6], [523, 0.07, 1.2]] as const) p(f, 0, len, vol, undefined, 'triangle'); n(0, 0.06, 0.3, 2400); break;
      case 'build': n(0, 0.07, 0.3, 1200); p(165, 0, 0.08, 0.2, 90, 'triangle'); n(0.13, 0.07, 0.3, 1500); p(196, 0.13, 0.1, 0.2, 110, 'triangle'); break;
      case 'crumble': n(0, 0.35, 0.45, 900); n(0.1, 0.3, 0.3, 2200); p(120, 0, 0.3, 0.2, 50, 'triangle'); break;
      case 'anvil': n(0, 0.03, 0.3, 5000, 'highpass'); for (const [f, vol, len] of [[131, 0.2, 0.3], [1245, 0.1, 0.5], [1865, 0.06, 0.4], [2637, 0.04, 0.25]] as const) p(f, 0, len, vol, undefined, 'triangle'); break;
      case 'giant': p(73, 0, 1.1, 0.26, 55, 'pulse50'); p(110, 0.1, 1, 0.24, 82, 'triangle'); n(0, 1.1, 0.25, 400); break;
      case 'dawn': seq([392, 494, 587, 784, 988, 1175], 0.13, 0.6, 0.1, 'triangle'); break;
      case 'coin': seq([988, 1319], 0.06, 0.12, 0.11); break;
      case 'relight': seq([262, 330, 392, 523, 659, 784, 1047], 0.1, 0.4, 0.12, 'triangle'); n(0, 0.5, 0.2, 800); break;
      default: break;
    }
  }
}

export const audio = new Audio();
