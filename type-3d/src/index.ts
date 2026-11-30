import { editFonts } from "@lumen-demos/fonts";
import { createFilm } from "./film.js";
import { SANS, SERIF } from "./theme.js";

const used: ReadonlySet<string> = new Set([SANS.family, SERIF.family]);

export default {
  id: "type-3d",
  title: "Type in depth",
  description:
    "A 3D typography edit: three phrases hung in depth among paper petals, frames and a ribbon, one camera passing through a petal, a frame and a letter into the next colour.",
  fonts: editFonts.filter((font) => used.has(font.family)),
  create: createFilm,
};
