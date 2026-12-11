/** The faces every section may use; each prepared project holds them at `fonts/<file>`. */
export const fontAssets = [
  { family: "Geist", file: "Geist.ttf", weight: "100 900" },
  { family: "Geist Mono", file: "GeistMono.ttf", weight: "100 900" },
  { family: "Instrument Serif", file: "InstrumentSerif-Regular.ttf", weight: "400" },
] as const;
export type FontFamily = (typeof fontAssets)[number]["family"];

export function fontCss(url: (file: string) => string): string {
  return fontAssets
    .map(
      (font) =>
        `@font-face{font-family:'${font.family}';src:url('${url(font.file)}') format('truetype');font-weight:${font.weight};font-style:normal;font-display:block;}`,
    )
    .join("\n");
}
