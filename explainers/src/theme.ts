import { defineAssets } from "@lumiscia/lumen-shared";

export const canvas = { width: 1920, height: 1080 } as const;

export const palette = {
  ink: "#0b0b0b",
  paper: "#f2efe8",
  orange: "#ee5b24",
  muted: "#8b887f",
  blue: "#3347d8",
  lime: "#d7f071",
} as const;

/** The font families, resolved from `fontDir`. */
export const typefaces = defineAssets({
  Geist: "font",
  "Geist Mono": "font",
  "Instrument Serif": "font",
});

export const fonts = {
  sans: typefaces.Geist,
  mono: typefaces["Geist Mono"],
  serif: typefaces["Instrument Serif"],
} as const;
