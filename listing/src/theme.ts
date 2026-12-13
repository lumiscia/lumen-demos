import type { AssetRef, GradientPaint, HexColor } from "@lumiscia/lumen-shared";

import { assets } from "./assets.js";

export const W = 1920;
export const H = 1080;

/** Side margin of the lower third. */
export const MARGIN = 120;

export const WHITE: HexColor = "#FFFFFF";
export const SOFT: HexColor = "#FFFFFFDE";
export const MUTED: HexColor = "#FFFFFFA6";
export const RULE: HexColor = "#FFFFFF80";
export const SCRIM: HexColor = "#0B0A09";

/** Clear at the top, darkening towards the bottom edge. */
export const SHADE: GradientPaint = {
  type: "linear",
  start: [0.5, 0],
  end: [0.5, 1],
  stops: [
    [0, "#00000000"],
    [0.4, "#00000059"],
    [1, "#000000C2"],
  ],
};

export interface Face {
  readonly family: AssetRef<string, "font">;
  /** How tall the capitals stand above the baseline, in font sizes. */
  readonly cap: number;
}

export const SERIF: Face = { family: assets["Instrument Serif"], cap: 0.72 };
export const SANS: Face = { family: assets.Inter, cap: 0.727 };
