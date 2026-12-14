import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;

export const PAPER: HexColor = "#F4F1EA";
export const INK: HexColor = "#1C1B18";
export const DEK: HexColor = "#1C1B18C2";
export const MUTED: HexColor = "#1C1B18A3";
export const HAIRLINE: HexColor = "#1C1B1824";
export const WARM: HexColor = "#B8432C";
export const COOL: HexColor = "#2E6496";

export const fonts = defineAssets({ "Instrument Serif": "font", Inter: "font" });
export const SERIF = fonts["Instrument Serif"];
export const SANS = fonts.Inter;
/** Tabular figures, so numbers keep their width as they change. */
export const FIGURES = { tnum: 1 };

/** The left edge of the headline, dek and source line. */
export const MARGIN = 96;
