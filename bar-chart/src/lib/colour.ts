export type Hex = `#${string}`;

export type Triple = readonly [number, number, number];

const decode = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** A hex colour as linear sRGB, so shapes blend at their edges in linear light. */
export function linearRgb(hex: Hex): Triple {
  const packed = Number.parseInt(hex.slice(1, 7), 16);
  return [
    decode(((packed >> 16) & 255) / 255),
    decode(((packed >> 8) & 255) / 255),
    decode((packed & 255) / 255),
  ];
}
