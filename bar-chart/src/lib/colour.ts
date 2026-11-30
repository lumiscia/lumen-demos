export type Hex = `#${string}`;

const linear = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** A colour as linear sRGB in WGSL, so shapes blend at their edges in linear light. */
export function linearWgsl(hex: Hex): string {
  const packed = Number.parseInt(hex.slice(1, 7), 16);
  const rgb = [packed >> 16, (packed >> 8) & 255, packed & 255].map((c) => linear(c / 255));
  return `vec3<f32>(${rgb.map((c) => c.toFixed(5)).join(", ")})`;
}
