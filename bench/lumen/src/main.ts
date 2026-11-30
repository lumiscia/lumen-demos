import { parseArgs } from "node:util";
import { render } from "@lumiscia/lumen-cli";
import demo from "./index.js";

// `pnpm render` writes the film; `pnpm render --frame <n>` writes that frame as a PNG.
const { values } = parseArgs({ options: { frame: { type: "string" } } });
const frame = values.frame === undefined ? undefined : Number(values.frame);

await render(demo.create(), {
  output: frame === undefined ? "output/render.mp4" : `output/frame-${frame}.png`,
  fontDir: "../../fonts",
  encoder: "libx264",
  ...(frame === undefined ? {} : { frame }),
});
