import { defineAssets, type Vec2 } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;

export type Hex = `#${string}`;

export const PAPER: Hex = "#ECEAE4";
export const INK: Hex = "#1E1F23";
/** Ink at 60%, for the footnote. */
export const FAINT_INK: Hex = "#1E1F2399";
export const LEAF: Hex = "#7FA36C";
export const GOLD: Hex = "#F2C24F";

/** Where the copy's lines start. */
export const MARGIN = 150;

export const fonts = defineAssets({ Fraunces: "font", Inter: "font" });
export const SERIF = fonts.Fraunces;
export const SANS = fonts.Inter;

/** Line weights at 1920 wide. */
export const LINE = 7;
export const FINE = 5;
export const TRUNK = 9;

/**
 * The scene is drawn in local units around the jar: x from the jar's centre, y up from the
 * ground as negative numbers. `ORIGIN` puts that point on the canvas.
 */
export const ORIGIN: Vec2 = [1430, 896];
