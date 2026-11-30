import { linearRgb, oklab, type Hex, type Triple } from "./colour.js";

/** WGSL literals for values the shaders take from TypeScript. */
export const f32 = (value: number): string => value.toFixed(5);

export const vec2 = (x: number, y: number): string => `vec2<f32>(${f32(x)}, ${f32(y)})`;

export const vec3 = ([x, y, z]: Triple): string => `vec3<f32>(${f32(x)}, ${f32(y)}, ${f32(z)})`;

/** A colour as linear sRGB. */
export const rgb = (hex: Hex): string => vec3(linearRgb(hex));

/** A colour in Oklab, for colours a shader mixes. */
export const lab = (hex: Hex): string => vec3(oklab(linearRgb(hex)));

/** A module-scope array of colours, indexable at run time. */
export function colourTable(name: string, colours: readonly string[]): string {
  const type = `array<vec3<f32>, ${colours.length}>`;
  return `var<private> ${name}: ${type} = ${type}(\n  ${colours.join(",\n  ")}\n);`;
}
