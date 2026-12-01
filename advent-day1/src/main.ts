import { parseArgs } from "node:util";
import { render } from "@lumiscia/lumen-cli";

import { createFilm } from "./film.js";

// `pnpm render` writes the film; `pnpm render --frame <n>` writes that frame as a PNG.
const { values } = parseArgs({ options: { frame: { type: "string" } } });
const frame = values.frame === undefined ? undefined : Number(values.frame);

await render(createFilm(), {
  output: frame === undefined ? "output/render.mp4" : `output/frame-${frame}.png`,
  fontDir: "../fonts",
  // Flat colour and fine type band and blur at the default bitrate.
  quality: "high",
  ...(frame === undefined ? {} : { frame }),
});
