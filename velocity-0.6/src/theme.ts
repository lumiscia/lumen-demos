export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** One beat at 150 BPM, in frames. Every event in the piece hangs on this grid. */
export const BEAT = 24;
export const FRAMES = 300;

export type Hex = `#${string}`;

/** A palette as ground, deep ground, ink, accent and second colour. */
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

export const CHERRY: Palette = {
  ground: "#D7263D",
  deep: "#AE182E",
  ink: "#FFE9D6",
  accent: "#F9DC5C",
  second: "#2E294E",
};

export const MINT: Palette = {
  ground: "#A9EBD0",
  deep: "#78D9B5",
  ink: "#3A0B3D",
  accent: "#C2187A",
  second: "#F6FFDF",
};

export const CLEAR = "#00000000";
export const OPAQUE = "#ffffff";
/** The crop bars. */
export const BAR: Hex = "#07070a";

export const SERIF = "Fraunces";
export const DISPLAY = "Anton";
