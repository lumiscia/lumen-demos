import { staticFile } from "remotion";

export type Font = "Inter" | "Anton" | "Geist Mono";
const files: Record<Font, [file: string, weights: string]> = {
  Inter: ["fonts/Inter.ttf", "100 900"],
  Anton: ["fonts/Anton.ttf", "400"],
  "Geist Mono": ["fonts/GeistMono.ttf", "100 900"],
};

// Ascender and descender over the em from each face's hhea table; the line box is their sum.
export const metrics: Record<Font, { ascent: number; descent: number }> = {
  Inter: { ascent: 1984 / 2048, descent: 494 / 2048 },
  Anton: { ascent: 2409 / 2048, descent: 674 / 2048 },
  "Geist Mono": { ascent: 1.005, descent: 0.295 },
};

let loading: Promise<unknown> | undefined;
/** Registers the three faces with the document once. */
export const loadFonts = () =>
  (loading ??= Promise.all(
    (Object.keys(files) as Font[]).map(async (family) => {
      const [file, weight] = files[family];
      const face = new FontFace(family, `url(${staticFile(file)})`, { weight });
      document.fonts.add(await face.load());
    }),
  ));

/** How far below a middle-aligned anchor the baseline sits, in pixels. */
export const baselineOffset = (font: Font, size: number) =>
  ((metrics[font].ascent - metrics[font].descent) / 2) * size;
