import { defineAssets, type HexColor } from "@lumiscia/lumen-shared";

export const W = 1920;
export const H = 1080;

/** The ground: ink for the problem and the answer, ultramarine while the crates are counted. */
export const INK: HexColor = "#111318";
export const ULTRAMARINE: HexColor = "#2D46CF";

export const WHITE: HexColor = "#F4F6FA";
export const MUTED: HexColor = "#8A8F99";
export const DIM: HexColor = "#4B505A";
/** Crate outlines and labels. */
export const OUTLINE: HexColor = "#141526";

/** A crate's three visible faces, lit from the upper left. */
interface Faces {
  readonly top: HexColor;
  readonly front: HexColor;
  readonly side: HexColor;
}

/** Each container ID's crate colour; the three that win keep theirs to the end. */
const CRATES: Readonly<Record<number, Faces>> = {
  43: { top: "#FF8A8F", front: "#F2545B", side: "#B8323C" },
  45: { top: "#DDF59A", front: "#B8E35A", side: "#7FA834" },
  55: { top: "#B8E3FF", front: "#7CC6FE", side: "#4C93CF" },
  57: { top: "#FFE58A", front: "#FFD23F", side: "#C99C12" },
  76: { top: "#A6F5D8", front: "#4FE3B0", side: "#23A57B" },
  78: { top: "#FFFFFF", front: "#E6EBF4", side: "#AAB5CA" },
};

export function faces(id: number): Faces {
  const tones = CRATES[id];
  if (!tones) throw new Error(`No crate colour for ID ${id}.`);
  return tones;
}

/** The box the three IDs measure out: its three faces as light falls on them. */
export const BOX_FACES = { top: "#EEF2F8", right: "#BAC5DA", left: "#8693AE" } as const;

export const FONTS = defineAssets({ Inter: "font", "Geist Mono": "font" });
export const SANS = FONTS.Inter;
export const MONO = FONTS["Geist Mono"];

/** Numbers set in the monospaced face, centred on their position. */
export const NUMBER_STYLE = {
  font_family: MONO,
  font_weight: 600,
  alignment_horizontal: "center",
  alignment_vertical: "middle",
} as const;
