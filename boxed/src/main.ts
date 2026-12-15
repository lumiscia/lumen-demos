import { parseArgs } from "node:util";
import { render } from "@lumiscia/lumen-cli";
import { film } from "./film.js";
import { boxStart, durationFrames, framesPerBeat } from "./timing.js";

const { values } = parseArgs({ options: { frame: { type: "string" } } });
// Frame zero in the export starts mid-spin.
const start = boxStart * framesPerBeat;
const frame = values.frame === undefined ? undefined : Number(values.frame);
if (
  frame !== undefined &&
  (!Number.isInteger(frame) || frame < 0 || start + frame >= durationFrames)
) {
  throw new RangeError(`--frame must be an integer from 0 to ${durationFrames - start - 1}`);
}
await render(film(), {
  fontDir: "../fonts",
  ...(frame === undefined
    ? {
        output: "output/render.mp4",
        frames: { start },
        encoder: "libx264",
        crf: 11,
        preset: "fast",
      }
    : { output: `output/frame-${frame}.png`, frame: start + frame }),
});
