export const W = 1080;
export const H = 1920;
export const FPS = 60;
/** One beat at 150 BPM, in frames. Every event in the piece is placed on this grid. */
export const BEAT = 24;
export const BEATS = 12.5;
export const FRAMES = BEATS * BEAT;

export type Hex = `#${string}`;

export interface Palette {
  readonly ground: Hex;
  readonly deep: Hex;
  readonly ink: Hex;
  readonly accent: Hex;
  readonly second: Hex;
}

export const ULTRAMARINE: Palette = {
  ground: "#2434C6",
  deep: "#161F8E",
  ink: "#F3EDDC",
  accent: "#FF6FB1",
  second: "#F2E85C",
};

export const MINT: Palette = {
  ground: "#A9EBD0",
  deep: "#78D9B5",
  ink: "#3A0B3D",
  accent: "#C2187A",
  second: "#F6FFDF",
};

export const CHERRY: Palette = {
  ground: "#D7263D",
  deep: "#AE182E",
  ink: "#FFE9D6",
  accent: "#F9DC5C",
  second: "#2E294E",
};

/** The palettes in the order the piece moves through them. */
export const PALETTES = [ULTRAMARINE, MINT, CHERRY] as const;

export interface Face {
  readonly family: string;
  readonly weight: number;
  readonly style: "normal" | "italic";
  /** Where the first baseline sits below the top of a line, in font sizes. */
  readonly baseline: number;
  /** How tall the capitals stand above the baseline, in font sizes. */
  readonly cap: number;
  readonly features?: Readonly<Record<string, number>>;
}

export const DISPLAY: Face = {
  family: "Anton",
  weight: 400,
  style: "normal",
  baseline: 1.024,
  cap: 0.86,
};

export const HEAVY: Face = {
  family: "Bricolage Grotesque",
  weight: 800,
  style: "normal",
  baseline: 0.93,
  cap: 0.66,
  features: { tnum: 1 },
};

export const BOLD: Face = { ...HEAVY, weight: 620 };

export const ITALIC: Face = {
  family: "Fraunces",
  weight: 500,
  style: "italic",
  baseline: 0.9615,
  cap: 0.7,
};

export const FAMILIES = [DISPLAY.family, HEAVY.family, ITALIC.family];
