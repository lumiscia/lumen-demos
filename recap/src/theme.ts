export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

export type Hex = `#${string}`;

export const INK: Hex = "#12110F";
export const PAPER: Hex = "#EEEAE1";
export const SIGNAL: Hex = "#FF4B1A";
export const CLEAR: Hex = "#00000000";

/** `color` at `alpha` from 0 to 1. */
export const fade = (color: Hex, alpha: number): Hex =>
  `${color.slice(0, 7)}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}` as Hex;

export const MARGIN = 96;
export const COLUMN = W - MARGIN * 2;

export interface Face {
  readonly family: string;
  /** Where the first baseline sits below the top of the box, in font sizes. */
  readonly baseline: number;
  /** How tall the capitals stand above the baseline, in font sizes. */
  readonly cap: number;
}

export const NUMERAL: Face = { family: "Anton", baseline: 1.024, cap: 0.86 };
export const GROTESK: Face = { family: "Inter", baseline: 0.96, cap: 0.727 };
export const FAMILIES: readonly string[] = [NUMERAL.family, GROTESK.family];

/** Frames a sheet takes to slide up over the one before. */
export const SLIDE = 18;
/** When each beat's sheet starts sliding in. The first is already up, its entrance running from before frame 0. */
export const DISTANCE_AT = -15;
export const STREAK_AT = 56;
export const ROUTE_AT = 116;
export const SHARE_AT = 168;
/** When the share card leaves and the first beat comes back in, so the last frame runs into the first. */
export const EXIT_AT = 212;
export const LOOP_AT = DISTANCE_AT + FRAMES;
