import { INPUT, TALLY } from "./puzzle.js";
import { W } from "./theme.js";

/** The tape of IDs along the top, one chip per ID. */
export const TAPE = { y: 250, pitch: 82, size: 40 } as const;

export const chipX = (i: number): number => W / 2 + (i - (INPUT.length - 1) / 2) * TAPE.pitch;

/** The bars, one per distinct ID, standing on `base`; each count adds `unit` pixels. */
export const BARS = {
  base: 930,
  unit: 80,
  pitch: 250,
  width: 150,
  radius: 10,
  label: 52,
  labelSize: 48,
} as const;

export const barX = (id: number): number =>
  W / 2 + (TALLY.findIndex((entry) => entry.id === id) - (TALLY.length - 1) / 2) * BARS.pitch;

/** The multiplication, in a monospaced font so each character's place is known. */
export const EQUATION = { y: 240, size: 112, advance: 0.6 } as const;
