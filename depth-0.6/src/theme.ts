export const W = 1920;
export const H = 1080;
export const FPS = 60;
/** One beat at 150 BPM, in frames. Every cut and hit lands on this grid. */
export const BEAT = 24;

export const WHITE = "#ffffff";
export const CLEAR = "#00000000";
export const INK = "#030308";

/** Deep blue through violet, magenta and orange to white: the film's light. */
export const HEAT: readonly (readonly [number, string])[] = [
  [0.0, "#05061a"],
  [0.16, "#1b2a96"],
  [0.34, "#3f5bd6"],
  [0.5, "#7a4cd8"],
  [0.63, "#cf3fb4"],
  [0.76, "#f6456a"],
  [0.88, "#ff8a3c"],
  [0.96, "#ffe0a0"],
  [1.0, "#ffffff"],
];

export const LIGHTS = {
  blue: "#3f5bd6",
  violet: "#7a4cd8",
  magenta: "#cf3fb4",
  orange: "#ff8a3c",
} as const;

export const MONO = "Geist Mono";
export const SANS = "Geist";
