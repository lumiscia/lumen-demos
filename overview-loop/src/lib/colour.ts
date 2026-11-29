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

/** A colour as linear sRGB in WGSL, for constants that need no mixing. */
export function linearWgsl(hex: Hex): string {
  const packed = Number.parseInt(hex.slice(1, 7), 16);
  const rgb = [packed >> 16, (packed >> 8) & 255, packed & 255].map((c) => linear(c / 255));
  return `vec3<f32>(${rgb.map((c) => c.toFixed(5)).join(", ")})`;
}

export const labWgsl = ([l, a, b]: Lab): string =>
  `vec3<f32>(${l.toFixed(5)}, ${a.toFixed(5)}, ${b.toFixed(5)})`;

/** The Oklab to linear sRGB conversion, for shaders that mix colours in Oklab. */
export const OKLAB_WGSL = /* wgsl */ `
fn oklab_to_linear(c: vec3<f32>) -> vec3<f32> {
  let l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  let m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  let s = c.x - 0.0894841775 * c.y - 1.291485548 * c.z;
  return max(vec3<f32>(
    4.0767416621 * l * l * l - 3.3077115913 * m * m * m + 0.2309699292 * s * s * s,
    -1.2684380046 * l * l * l + 2.6097574011 * m * m * m - 0.3413193965 * s * s * s,
    -0.0041960863 * l * l * l - 0.7034186147 * m * m * m + 1.707614701 * s * s * s,
  ), vec3<f32>(0.0));
}
`;

const encode = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** A colour `t` of the way from `a` to `b` in Oklab, as hex. */
export function mixHex(a: Hex, b: Hex, t: number): Hex {
  const [la, aa, ba] = oklab(a);
  const [lb, ab, bb] = oklab(b);
  const [l, m, s] = [
    la + (lb - la) * t + 0.3963377774 * (aa + (ab - aa) * t) + 0.2158037573 * (ba + (bb - ba) * t),
    la + (lb - la) * t - 0.1055613458 * (aa + (ab - aa) * t) - 0.0638541728 * (ba + (bb - ba) * t),
    la + (lb - la) * t - 0.0894841775 * (aa + (ab - aa) * t) - 1.291485548 * (ba + (bb - ba) * t),
  ].map((c) => c ** 3) as [number, number, number];
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.round(Math.min(Math.max(encode(Math.max(c, 0)), 0), 1) * 255));
  return `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
