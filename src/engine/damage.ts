// The heart of the damage formula, shared by battles and the Vigil.

/** A move of a type its user has deals this much more. */
export const SAME_TYPE_BONUS = 1.25;
export const CRIT_BONUS = 1.5;

/** Damage before types, criticals and other multipliers. */
export function baseDamage(level: number, power: number, attack: number, defense: number): number {
  return (((2 * level) / 5 + 2) * power * (attack / Math.max(1, defense))) / 50 + 2;
}
