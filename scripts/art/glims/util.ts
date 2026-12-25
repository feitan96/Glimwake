import type { Canvas, Mask, ShadeOpts } from '../canvas';
import type { RampName } from '../../../src/data/palette';

/** Overworld shading: small bevel, no inner lines (keeps tiny sprites clean). */
export function os(c: Canvas, m: Mask, ramp: RampName, o: ShadeOpts = {}): number {
  return c.shade(m, ramp, { round: 2, inner: 'none', ...o });
}
