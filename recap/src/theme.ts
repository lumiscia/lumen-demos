import type { HexColor } from "@lumiscia/lumen-sdk";

export const W = 1920;
export const H = 1080;

export const INK: HexColor = "#12110F";
export const PAPER: HexColor = "#EEEAE1";
export const SIGNAL: HexColor = "#FF4B1A";

/** `color` at `alpha` from 0 to 1. */
export const fade = (color: HexColor, alpha: number): HexColor =>
  `#${color.slice(1, 7)}${Math.round(alpha * 255)
    .toString(16)
    .padStart(2, "0")}`;

/** A sheet's ground, its type, and the wordmark's slash. */
export interface Palette {
  readonly ground: HexColor;
  readonly ink: HexColor;
  readonly accent: HexColor;
}

export const NIGHT: Palette = { ground: INK, ink: PAPER, accent: SIGNAL };
export const FLARE: Palette = { ground: SIGNAL, ink: INK, accent: INK };
export const DAY: Palette = { ground: PAPER, ink: INK, accent: SIGNAL };

export const MARGIN = 96;
export const COLUMN = W - MARGIN * 2;

export interface Face {
  readonly family: string;
  /** How tall the capitals stand above the baseline, in font sizes. */
  readonly cap: number;
}

export const NUMERAL: Face = { family: "Anton", cap: 0.86 };
export const GROTESK: Face = { family: "Inter", cap: 0.727 };
