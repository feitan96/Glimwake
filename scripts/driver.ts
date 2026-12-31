// Shared helpers for driving the real game in a browser.
import { chromium, type Browser, type Page } from 'playwright-core';

export const URL_ = process.env.GLIMWAKE_URL ?? 'http://localhost:5173/';
/** How many parts scripts/playtest.ts has. */
export const PART_COUNT = 63;
/** How many times faster than real time the game and the bot's waits run. */
const SPEED = Number(process.env.GLIMWAKE_SPEED ?? 1);
if (!(SPEED >= 1)) throw new Error('GLIMWAKE_SPEED must be a number of 1 or more.');
/** One frame: the game reads held keys once a frame, so no wait may be cut below it. */
const FRAME_MS = 17;

/** Speeds up every clock the page can read. Runs before the game loads, and again on each reload. */
const FAST_CLOCK = `(() => {
  const speed = ${SPEED}, t0 = performance.now(), d0 = Date.now();
  const now = performance.now.bind(performance), frame = window.requestAnimationFrame.bind(window);
  const timeout = window.setTimeout.bind(window), interval = window.setInterval.bind(window);
  const quick = (t) => t0 + (t - t0) * speed;
  performance.now = () => quick(now());
  Date.now = () => Math.floor(d0 + (now() - t0) * speed);
  window.requestAnimationFrame = (f) => frame((t) => f(quick(t)));
  window.setTimeout = (f, ms = 0, ...a) => timeout(f, ms / speed, ...a);
  window.setInterval = (f, ms = 0, ...a) => interval(f, ms / speed, ...a);
})()`;

export class Driver {
  errors: string[] = [];
  constructor(public browser: Browser, public page: Page, public shots: string) {}

  static async open(shots: string, scale = 2, path = ''): Promise<Driver> {
    let browser: Browser | undefined;
    for (const channel of ['msedge', 'chrome']) {
      try {
        browser = await chromium.launch({ channel, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
        break;
      } catch {
        /* try the next browser */
      }
    }
    if (!browser) throw new Error('No Edge or Chrome browser was found.');
    const page = await browser.newPage({ viewport: { width: 480 * scale, height: 270 * scale } });
    const d = new Driver(browser, page, shots);
    page.on('pageerror', (e) => d.errors.push(e.stack ?? e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/favicon/.test(m.location().url)) d.errors.push(m.text());
    });
    if (SPEED > 1) await page.addInitScript(FAST_CLOCK);
    await page.goto(URL_ + path);
    return d;
  }

  wait(ms: number): Promise<void> {
    return this.page.waitForTimeout(SPEED === 1 ? ms : Math.max(Math.min(ms, FRAME_MS), ms / SPEED));
  }
  async press(k: string, after = 90): Promise<void> {
    await this.page.keyboard.down(k);
    await this.wait(40);
    await this.page.keyboard.up(k);
    await this.wait(after);
  }
  async hold(k: string, ms: number): Promise<void> {
    await this.page.keyboard.down(k);
    await this.wait(ms);
    await this.page.keyboard.up(k);
    await this.wait(60);
  }
  async shot(name: string): Promise<void> {
    await this.page.screenshot({ path: `${this.shots}/${name}.png` });
  }
  eval<T>(js: string): Promise<T> {
    return this.page.evaluate(js) as Promise<T>;
  }
  async until(js: string, ms = 15000, step?: () => Promise<void>): Promise<void> {
    const end = Date.now() + ms;
    while (!(await this.eval<boolean>(js))) {
      if (Date.now() > end) throw new Error(`Timed out waiting for: ${js}`);
      if (step) await step();
      else await this.wait(80);
    }
  }
}
