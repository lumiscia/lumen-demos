export type Hex = `#${string}`;

/** Three channels of a colour, in whichever space the function names. */
export type Triple = readonly [number, number, number];

const decode = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** A hex colour as linear sRGB. */
export function linearRgb(hex: Hex): Triple {
  const packed = Number.parseInt(hex.slice(1, 7), 16);
  return [
    decode(((packed >> 16) & 255) / 255),
    decode(((packed >> 8) & 255) / 255),
    decode((packed & 255) / 255),
  ];
}

/** Linear sRGB in Oklab: lightness, then the green–red and blue–yellow axes. */
export function oklab([r, g, b]: Triple): Triple {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
