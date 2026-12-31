// Keyboard input. UI pushes handlers on a stack; the overworld polls `held`
// only while nothing is on the stack.
export type Action = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back' | 'run' | 'menu' | 'num' | 'info' | 'special';
export type Handler = (a: Action, repeat: boolean) => void;

const KEYS: Record<string, Action> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  KeyZ: 'ok', Enter: 'ok', Space: 'ok', KeyX: 'back', Escape: 'back', Backspace: 'back',
  ShiftLeft: 'run', ShiftRight: 'run', KeyM: 'menu', KeyI: 'info', KeyB: 'special',
};
/** Number keys for menu entries, in keyboard order. The digit pressed is in `input.digit`. */
export const NUMBER_KEYS = '1234567890';
/** Letters that place Glims in a Vigil, where there are more things to choose than numbers. They are 'num' actions too. */
export const EXTRA_KEYS = 'QERTF';
for (const k of EXTRA_KEYS) KEYS[`Key${k}`] = 'num';
for (const n of NUMBER_KEYS) KEYS[`Digit${n}`] = KEYS[`Numpad${n}`] = 'num';
KEYS.Minus = KEYS.NumpadSubtract = 'num';

class Input {
  held = new Set<Action>();
  /** Physical key behind the latest action, for keys with two jobs. */
  code = '';
  /** Directions in the order they were pressed; the latest wins. */
  dirs: Action[] = [];
  /** The number or letter behind the latest 'num' action, or '-' for the key after 0. */
  get digit(): string {
    return this.code === 'Minus' || this.code === 'NumpadSubtract' ? '-' : this.code.slice(-1);
  }
  private codes = new Map<string, Action>();
  private stack: Handler[] = [];
  /** Receives raw keys while a text field is open. */
  raw: ((e: KeyboardEvent) => void) | null = null;
  base: Handler | null = null;
  onFirst: (() => void) | null = null;

  init(): void {
    window.addEventListener('keydown', (e) => {
      this.onFirst?.();
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (this.raw) {
        e.preventDefault();
        this.raw(e);
        return;
      }
      const a = KEYS[e.code];
      if (!a) return;
      e.preventDefault();
      this.code = e.code;
      if (!e.repeat) {
        this.codes.set(e.code, a);
        this.sync();
        if (a === 'up' || a === 'down' || a === 'left' || a === 'right') this.dirs = [...this.dirs.filter((d) => d !== a), a];
      }
      const top = this.stack[this.stack.length - 1] ?? this.base;
      top?.(a, e.repeat);
    });
    window.addEventListener('keyup', (e) => {
      this.codes.delete(e.code);
      this.sync();
    });
    window.addEventListener('blur', () => this.clear());
  }

  private sync(): void {
    this.held = new Set(this.codes.values());
    // X doubles as the run button while walking around.
    if (this.codes.has('KeyX')) this.held.add('run');
    this.dirs = this.dirs.filter((d) => this.held.has(d));
  }

  clear(): void {
    this.codes.clear();
    this.sync();
  }

  push(h: Handler): void {
    this.stack.push(h);
  }

  remove(h: Handler): void {
    this.stack = this.stack.filter((x) => x !== h);
  }

  pop(): void {
    this.stack.pop();
  }

  get captured(): boolean {
    return this.stack.length > 0 || !!this.raw;
  }

  dir(): 'up' | 'down' | 'left' | 'right' | null {
    return (this.dirs[this.dirs.length - 1] as 'up') ?? null;
  }
}

export const input = new Input();
