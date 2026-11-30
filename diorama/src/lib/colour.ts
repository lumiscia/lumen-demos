export type Hex = `#${string}`;

/** A colour in Oklab: lightness, then the green–red and blue–yellow axes. */
export type Lab = readonly [number, number, number];

const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

export function oklab(hex: Hex): Lab {
  const packed = Number.parseInt(hex.slice(1, 7), 16);
  const [r, g, b] = [packed >> 16, (packed >> 8) & 255, packed & 255].map((c) => linear(c / 255));
  if (r === undefined || g === undefined || b === undefined) throw new Error(`Bad colour ${hex}.`);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export const mix = (a: Lab, b: Lab, t: number): Lab => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Lightness, chroma and hue in degrees, from Oklab. */
export type Lch = readonly [number, number, number];

export const lch = ([l, a, b]: Lab): Lch => [
  l,
  Math.hypot(a, b),
  ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
];

export const fromLch = ([l, c, h]: Lch): Lab => [
  l,
  c * Math.cos((h * Math.PI) / 180),
  c * Math.sin((h * Math.PI) / 180),
];

/** `from` turned `t` of the shorter way round to the hue `to`. */
export function turnHue(from: number, to: number, t: number): number {
  const delta = ((to - from + 540) % 360) - 180;
  return from + delta * t;
}
