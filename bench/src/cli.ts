import { parseArgs } from "node:util";
import { tools } from "@lumen-demos/bench-workload/adapter";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import { prepare } from "./preparation.js";
import { runBenchmark } from "./runner.js";
import { stills } from "./stills.js";

const usage = `Usage: pnpm bench <command> [options]

  prepare [--tool <tool>]                 Build each tool's project, outside timing
  run [--tool <tool>] [--runs <n>]        Time the 60-second render, verifying every output
      [--cache mixed|fresh]
  stills [--tool <tool>] [--frame <n>]…   Render frames with every tool and compare them

Tools: ${tools.join(", ")}. Without --tool, every tool runs.`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: {
    tool: { type: "string", multiple: true },
    runs: { type: "string", default: "3" },
    cache: { type: "string", default: "mixed" },
    frame: { type: "string", multiple: true },
    help: { type: "boolean", short: "h" },
  },
});

const selected = (values.tool ?? [...tools]).map((tool) => {
  if (!tools.includes(tool as Tool)) throw new Error(`Unknown tool ${tool}.\n\n${usage}`);
  return tool as Tool;
});
const [command] = positionals;

if (values.help || !command) {
  console.log(usage);
} else if (command === "prepare") {
  await prepare(selected);
} else if (command === "run") {
  const runs = Number(values.runs);
  if (!Number.isInteger(runs) || runs < 1 || runs > 100)
    throw new Error("--runs must be an integer from 1 to 100.");
  if (values.cache !== "mixed" && values.cache !== "fresh")
    throw new Error("--cache must be mixed or fresh.");
  await runBenchmark(selected, { runs, cache: values.cache });
} else if (command === "stills") {
  const frames = (values.frame ?? ["0", "40", "69", "114", "250", "1799"]).map(Number);
  if (!frames.every((frame) => Number.isInteger(frame) && frame >= 0 && frame < 1800))
    throw new Error("--frame must be an integer from 0 to 1799.");
  await stills(selected, frames);
} else {
  console.error(usage);
  process.exitCode = 1;
}
