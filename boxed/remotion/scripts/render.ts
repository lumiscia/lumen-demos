import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { stage } from "./stage.js";

// `pnpm render` writes output/render.mp4; `pnpm render --frame <n>` writes output/frame-<n>.png.
const { values } = parseArgs({
  options: {
    frame: { type: "string" },
    concurrency: { type: "string" },
    output: { type: "string" },
  },
});
const frame = values.frame === undefined ? undefined : Number(values.frame);
if (frame !== undefined && (!Number.isInteger(frame) || frame < 0 || frame > 999)) {
  throw new RangeError("--frame must be an integer from 0 to 999");
}
await stage();
const concurrency = values.concurrency ? [`--concurrency=${values.concurrency}`] : [];
const args =
  frame === undefined
    ? [
        "render",
        "src/index.ts",
        "Boxed",
        values.output ?? "output/render.mp4",
        "--codec=h264",
        "--crf=16",
        "--x264-preset=fast",
        "--audio-codec=aac",
        "--audio-bitrate=320k",
        ...concurrency,
      ]
    : [
        "still",
        "src/index.ts",
        "Boxed",
        values.output ?? `output/frame-${frame}.png`,
        `--frame=${frame}`,
      ];
const result = spawnSync("remotion", args, { stdio: "inherit", shell: false });
process.exit(result.status ?? 1);
