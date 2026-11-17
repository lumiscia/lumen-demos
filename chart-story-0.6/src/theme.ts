export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** One beat at 150 BPM, in frames. Every event in the piece hangs on this grid. */
export const BEAT = 24;
export const FRAMES = 300;

export type Hex = `#${string}`;

/** A palette as ground, deep ground, ink, accent and second colour, plus the tint creases darken with. */
export interface Palette {
  readonly ground: Hex;
  readonly deep: Hex;
  readonly ink: Hex;
  readonly accent: Hex;
  readonly second: Hex;
  readonly shade: Hex;
}

export const MINT: Palette = {
  ground: "#A9EBD0",
  deep: "#78D9B5",
  ink: "#3A0B3D",
  accent: "#C2187A",
  second: "#F6FFDF",
  shade: "#3A0B3D",
};

export const CHERRY: Palette = {
  ground: "#D7263D",
  deep: "#AE182E",
  ink: "#FFE9D6",
  accent: "#F9DC5C",
  second: "#2E294E",
  shade: "#2E294E",
};

export const LIGHT: Hex = "#FFFFFF";
/** The crop bars. */
export const BAR: Hex = "#07070a";

export const NUMERAL = "Bricolage Grotesque";
export const NAME = "Fraunces";
export const MONO = "Geist Mono";
