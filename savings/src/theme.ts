import type { Vec2 } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

export type Hex = `#${string}`;

export const PAPER: Hex = "#ECEAE4";
export const INK: Hex = "#1E1F23";
export const LEAF: Hex = "#7FA36C";
export const GOLD: Hex = "#F2C24F";
export const CLEAR: Hex = "#00000000";

/** `color` at `alpha` from 0 to 1. */
export const fade = (color: Hex, alpha: number): Hex =>
  `${color.slice(0, 7)}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}` as Hex;

export const SERIF = "Fraunces";
export const SANS = "Inter";
export const FAMILIES: readonly string[] = [SERIF, SANS];

/** Line weights at 1920 wide. */
export const LINE = 7;
export const FINE = 5;
export const TRUNK = 9;

/**
 * The scene is drawn in local units around the jar: x from the jar's centre, y up from the
 * ground as negative numbers. `ORIGIN` puts that point on the canvas.
 */
export const ORIGIN: Vec2 = [1430, 896];

/** When the hand flicks each of the four quicker coins after the first. */
export const TOSSES = [40, 47, 53, 59] as const;
/** Years 1 to 10 tick by between these frames while the tree grows. */
export const YEAR_FIRST = 80;
export const YEAR_LAST = 158;
/** The frame at fraction `t` of the way from the first year to the last. */
export const grownAt = (t: number): number => YEAR_FIRST + t * (YEAR_LAST - YEAR_FIRST);
export const TOTAL_AT = 164;
/** Everything winds back to the first frame from here. */
export const RESET_AT = 212;
