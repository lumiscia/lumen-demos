import { defineAssets } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** One beat at 150 BPM, in frames. Every event in the film hangs on this grid. */
export const BEAT = 24;
/** The film's length: twelve and a half beats, after which it is back where it began. */
export const FRAMES = 300;

/** The frame a beat lands on; halves and quarters land between. */
export const beat = (n: number): number => Math.round(n * BEAT);

export type Hex = `#${string}`;

/** A palette as ground, deep ground, ink, accent and second. */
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

/** The heavy sans every plain word is set in, and the italic serif of the word that matters. */
export const fonts = defineAssets({ "Bricolage Grotesque": "font", Fraunces: "font" });
export const SANS = { family: fonts["Bricolage Grotesque"], style: "normal", weight: 800 } as const;
export const SERIF = { family: fonts.Fraunces, style: "italic", weight: 480 } as const;
export type Face = typeof SANS | typeof SERIF;

/** The lens's vertical field of view in degrees. */
export const FOV = 46;
