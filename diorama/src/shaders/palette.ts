import { fromLch, lch, mix, oklab, turnHue, type Hex, type Lab } from "../lib/colour.js";
import { DAY, HOURS, HUE_WEIGHT, MATERIALS, type Hour, type Material } from "../theme.js";

/** The swatches after the materials' three tones each. */
const EXTRAS = ["sky0", "sky1", "sky2", "sky3", "sun", "moon", "star", "ink", "sparkle"] as const;

/** `colour` turned `t` of the way to the hue of `toward`, its lightness and chroma scaled. */
function shift(colour: Lab, toward: Hex, t: number, lightness: number, chroma: number): Lab {
  const [l, c, h] = lch(colour);
  return fromLch([l * lightness, c * chroma, turnHue(h, lch(oklab(toward))[2], t)]);
}

/**
 * A material's tones under `hour`, graded from the day's by turning their hues rather than
 * mixing in a tint, so they keep their saturation however far they turn. Lit and shadowed tones
 * then take a little of the hour's light and shade.
 */
function graded(hour: Hour, material: Material): Lab[] {
  const g = hour.grade;
  const k = HUE_WEIGHT[material] ?? 1;
  return DAY[material].map((hex, tone) => {
    const base = shift(oklab(hex), g.tint, g.amount * k, g.lightness, g.chroma);
    if (tone === 2) return mix(base, oklab(g.light), g.lit * k);
    if (tone === 0) return mix(base, oklab(g.shade), g.shaded * k);
    return base;
  });
}

/** Every swatch of `hour`: each material's three tones in id order, then the extras. */
function swatches(hour: Hour): Lab[] {
  const flat = (hex: Hex): Lab[] => [oklab(hex), oklab(hex), oklab(hex)];
  const materials = MATERIALS.flatMap((material): Lab[] => {
    if (material === "sky") return flat(hour.sky[0]);
    if (material === "window") return flat(hour.window);
    return graded(hour, material);
  });
  const extras = [...hour.sky, hour.sun, hour.moon, hour.star, hour.ink, hour.sparkle].map(oklab);
  return [...materials, ...extras];
}

const vec = ([l, a, b]: Lab) => `vec3<f32>(${l.toFixed(5)}, ${a.toFixed(5)}, ${b.toFixed(5)})`;

/**
 * The palette as WGSL: every hour's swatches in Oklab, one hour after another, with the index of
 * each material and extra swatch. A material's tones in shadow, half lit and lit are at its id
 * times 3, plus 0, 1 and 2.
 */
export function paletteWgsl(): string {
  const all = HOURS.flatMap(swatches);
  const ids = MATERIALS.map((m, i) => `const M_${m.toUpperCase()}: u32 = ${i}u;`);
  const extras = EXTRAS.map(
    (name, i) => `const ${name.toUpperCase()}: u32 = ${MATERIALS.length * 3 + i}u;`,
  );
  return [
    `const HOURS: u32 = ${HOURS.length}u;`,
    `const SWATCHES: u32 = ${MATERIALS.length * 3 + EXTRAS.length}u;`,
    ...ids,
    ...extras,
    `var<private> PALETTE: array<vec3<f32>, ${all.length}> = array<vec3<f32>, ${all.length}>(`,
    all.map((lab) => `  ${vec(lab)}`).join(",\n"),
    `);`,
  ].join("\n");
}
