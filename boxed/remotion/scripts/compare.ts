import { spawnSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { parseArgs } from "node:util";
import { stage } from "./stage.js";

// Renders sample frames and stacks each beside the same frame of the Lumen master:
// `pnpm compare 30 250 848` writes output/compare/<n>.jpg with Lumen on the left.
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { reference: { type: "string", default: "../output/render.mp4" } },
});
const frames = positionals.length
  ? positionals.map(Number)
  : [0, 60, 120, 170, 215, 250, 300, 420, 560, 600, 680, 760, 850, 900, 940, 990];
const run = (command: string, args: string[]) => {
  const result = spawnSync(command, args, { stdio: ["ignore", "ignore", "inherit"] });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")} failed`);
};
await stage();
await mkdir("output/compare", { recursive: true });
run("remotion", ["bundle", "src/index.ts", "--out-dir", "output/bundle"]);
for (const frame of frames) {
  const ours = `output/compare/remotion-${frame}.png`;
  run("remotion", ["still", "output/bundle", "Boxed", ours, `--frame=${frame}`]);
  run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-i",
    values.reference,
    "-i",
    ours,
    "-filter_complex",
    `[0:v]select=eq(n\\,${frame}),scale=960:720[a];[1:v]scale=960:720[b];[a][b]hstack`,
    "-frames:v",
    "1",
    `output/compare/${frame}.jpg`,
  ]);
  console.log(`output/compare/${frame}.jpg`);
}
