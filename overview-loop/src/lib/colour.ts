export type Hex = `#${string}`;

/** Three channels of a colour, in whichever space the function names. */
export type Triple = readonly [number, number, number];

const decode = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const encode = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** A hex colour as linear sRGB. */
export function linearRgb(hex: Hex): Triple {
  const packed = Number.parseInt(hex.slice(1, 7), 16);
  return [
    decode(((packed >> 16) & 255) / 255),
    decode(((packed >> 8) & 255) / 255),
    decode((packed & 255) / 255),
  ];
}

/** Linear sRGB as a hex colour, clipped to the gamut. */
function toHex(rgb: Triple): Hex {
  const bytes = rgb.map((c) => Math.round(Math.min(Math.max(encode(Math.max(c, 0)), 0), 1) * 255));
  return `#${bytes.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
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

/** Oklab as linear sRGB. */
function fromOklab([lightness, a, b]: Triple): Triple {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/** The colour `t` of the way from `from` to `to`, mixed in Oklab. */
export function mixHex(from: Hex, to: Hex, t: number): Hex {
  const a = oklab(linearRgb(from));
  const b = oklab(linearRgb(to));
  return toHex(
    fromOklab([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]),
  );
}
