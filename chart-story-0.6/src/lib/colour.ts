import type { Hex } from "../theme.js";

const channels = (hex: Hex): [number, number, number] => {
  const value = Number.parseInt(hex.slice(1, 7), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

/** Relative luminance of an sRGB colour, 0 for black and 1 for white. */
export function luminance(hex: Hex): number {
  const [r, g, b] = channels(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** `a` moved toward `b` by `t`, in sRGB. */
export function mix(a: Hex, b: Hex, t: number): Hex {
  const from = channels(a);
  const to = channels(b);
  const out = from.map((c, i) => Math.round(c + ((to[i] ?? c) - c) * t));
  return `#${out.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
