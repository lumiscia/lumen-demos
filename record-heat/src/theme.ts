export const W = 1920;
export const H = 1080;
export const FPS = 30;
export const FRAMES = 240;

export type Hex = `#${string}`;

export const PAPER: Hex = "#F4F1EA";
export const INK: Hex = "#1C1B18";
export const DEK: Hex = "#1C1B18C2";
export const MUTED: Hex = "#1C1B18A3";
export const FAINT: Hex = "#1C1B1866";
export const HAIRLINE: Hex = "#1C1B1824";
export const WARM: Hex = "#B8432C";
export const COOL: Hex = "#2E6496";

export const SERIF = "Instrument Serif";
export const SANS = "Inter";
export const FAMILIES: readonly string[] = [SERIF, SANS];

/** The plot area in canvas pixels, and the anomaly range it spans in °C. */
export const PLOT = { left: 190, right: 1792, top: 300, bottom: 930 } as const;
export const DOMAIN = { lo: -0.7, hi: 1.5 } as const;

/** The line draws on, the record is called out and held, then the line wipes off for the loop. */
export const DRAW_AT = 12;
export const DRAW = 132;
export const CALLOUT_AT = DRAW_AT + DRAW;
export const PULSE_AT = CALLOUT_AT + 8;
export const OUT_AT = 202;
export const ERASE_AT = 208;
export const ERASE = 24;
