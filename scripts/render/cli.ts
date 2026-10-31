import { resolve } from "node:path";
import { argument, demoArgument } from "../shared/arguments.js";
import { loadDemo } from "../shared/demos.js";
import { projectRoot, outputRoot } from "../shared/paths.js";
import { renderNative } from "./native.js";

const id = demoArgument();
const frameInput = argument("frame");
const frame = frameInput === undefined ? undefined : Number(frameInput);
const demo = await loadDemo(id);
if (
  frame !== undefined &&
  (!Number.isInteger(frame) || frame < 0 || frame >= demo.durationSeconds * demo.fps)
) {
  throw new Error("Frame must be an integer within the composition timeline.");
}
const output = resolve(
  argument("output") ??
    (frame === undefined
      ? resolve(projectRoot, "public/renders", `${id}.mp4`)
      : resolve(outputRoot, id, `frame-${frame}.png`)),
);
await renderNative(id, output, {
  ...(frame === undefined ? {} : { frame }),
  ...(argument("encoder") ? { encoder: argument("encoder")! } : {}),
});
console.log(output);
