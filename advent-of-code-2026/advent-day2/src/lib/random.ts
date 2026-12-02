/** A repeatable spread of numbers in [0, 1). */
export function spread(i: number, salt: number): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/** The item `at` of the way through `items`, from 0 up to 1. */
export const pick = <T>(items: readonly [T, ...T[]], at: number): T =>
  items[Math.floor(at * items.length)] ?? items[0];
