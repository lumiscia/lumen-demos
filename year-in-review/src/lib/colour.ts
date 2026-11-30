import type { Hex } from "../theme.js";

const channels = (hex: Hex): [number, number, number] => {
  const value = Number.parseInt(hex.slice(1, 7), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const toHex = (rgb: readonly number[]): Hex =>
  `#${rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export function mix(a: Hex, b: Hex, k: number): Hex {
  const [from, to] = [channels(a), channels(b)];
  return toHex(from.map((c, i) => c + ((to[i] ?? c) - c) * k));
}

/** `hex` lit by `k`: toward white when positive, into its own shadow when negative. */
export function shade(hex: Hex, k: number): Hex {
  if (k >= 0) return mix(hex, "#FFFFFF", k);
  return toHex(channels(hex).map((c) => c * (1 + k)));
}

/** `hex` as a WGSL vec3 of its sRGB channels in 0..1. */
export function wgslColour(hex: Hex): string {
  return `vec3<f32>(${channels(hex)
    .map((c) => (c / 255).toFixed(4))
    .join(", ")})`;
}
