/** The bundled typefaces, as URLs that Node reads from disk and Vite serves as assets. */
export const fonts = [
  { family: "Geist", url: new URL("./Geist.ttf", import.meta.url) },
  { family: "Geist Mono", url: new URL("./GeistMono.ttf", import.meta.url) },
  { family: "Instrument Serif", url: new URL("./InstrumentSerif-Regular.ttf", import.meta.url) },
] as const;

/** The faces the edit-style demos add to the bundled three. */
export const editFonts = [
  { family: "Fraunces", url: new URL("./Fraunces.ttf", import.meta.url) },
  { family: "Fraunces", url: new URL("./Fraunces-Italic.ttf", import.meta.url) },
  { family: "Bricolage Grotesque", url: new URL("./BricolageGrotesque.ttf", import.meta.url) },
  { family: "Inter", url: new URL("./Inter.ttf", import.meta.url) },
  { family: "Anton", url: new URL("./Anton.ttf", import.meta.url) },
] as const;
