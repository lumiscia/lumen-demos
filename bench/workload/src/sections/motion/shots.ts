import { colors } from "./constants.js";
import type { Color } from "./constants.js";

export interface Shot {
  readonly first: string;
  readonly second: string;
  /** The colour field, and the colour seen through each card's punched hole. */
  readonly field: Color;
  /** The middle card, chosen to read against this field. */
  readonly accent: Color;
  /** Punched chips that travel into the tally row. */
  readonly chip: Color;
  readonly words: readonly [string, string, string];
}

export const shots: readonly Shot[] = [
  {
    first: "Make",
    second: "your move.",
    field: colors.orange,
    accent: colors.ink,
    chip: colors.blue,
    words: ["Intention", "Rhythm", "Momentum"],
  },
  {
    first: "Open",
    second: "possibilities.",
    field: colors.blue,
    accent: colors.ink,
    chip: colors.orange,
    words: ["Discover", "Unfold", "Explore"],
  },
  {
    first: "Form",
    second: "in motion.",
    field: colors.ink,
    accent: colors.orange,
    chip: colors.blue,
    words: ["Balance", "Contrast", "Perspective"],
  },
  {
    first: "Ideas",
    second: "take shape.",
    field: colors.lime,
    accent: colors.blue,
    chip: colors.ink,
    words: ["Observe", "Develop", "Create"],
  },
];

/** Local seconds at which each card leaves the slot; the slot widens on the same beats. */
export const ejections = [0.42, 0.72, 1.02] as const;
/** Each incoming field's leading edge knocks the previous shot's cards off at these local times. */
export const knocks = [3.1, 3.05, 3.0] as const;
export const targets = [
  { x: 1150, y: 110, landing: -3, spin: -46, fall: -26 },
  { x: 1420, y: 390, landing: 3, spin: 38, fall: 18 },
  { x: 1190, y: 680, landing: -2, spin: -30, fall: -14 },
] as const;
