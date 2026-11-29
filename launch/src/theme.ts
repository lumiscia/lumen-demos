export type Hex = `#${string}`;

export const W = 1920;
export const H = 1080;
export const FPS = 60;
export const CX = W / 2;
export const CY = H / 2;

export const INK: Hex = "#17120f";
export const PAPER: Hex = "#f4efe4";
export const ORANGE: Hex = "#ee5b24";
export const RED: Hex = "#d62839";
export const PINK: Hex = "#ff7aa8";
export const YELLOW: Hex = "#ffd23f";
export const GREEN: Hex = "#1fa463";
export const FOREST: Hex = "#0f4c3a";
export const MINT: Hex = "#b9ecd4";
export const PEACH: Hex = "#ffc7a6";
/** Shadows are warm, so paper reads as lying on paper. */
export const SHADOW: Hex = "#1c0a04";

export const SERIF = "Instrument Serif";
export const MONO = "Geist Mono";

export function hexRgb(color: Hex): readonly [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)) as [number, number, number];
}

/** `color` at opacity `a`, as eight-digit hex. Halves round to even. */
export function alpha(color: Hex, a: number): Hex {
  const value = a * 255;
  const floor = Math.floor(value);
  const byte = value - floor === 0.5 ? floor + (floor % 2) : Math.round(value);
  return `${color}${byte.toString(16).padStart(2, "0")}`;
}
