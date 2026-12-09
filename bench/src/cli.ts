import { parseArgs } from "node:util";
import { sectionIds } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { lanes, tiers, tools } from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { prepare } from "./preparation.js";
import { quality } from "./quality.js";
import { runBenchmark } from "./runner.js";
import { stills } from "./stills.js";
import { tune } from "./tuning.js";

const usage = `Usage: pnpm bench <command> [options]

  prepare                                   Build each tool's project, outside timing
  tune [--runs <n>] [--workers <n,n,…>]     Find each tunable tool's fastest worker count per section and lane
  run [--runs <n>] [--cache mixed|fresh]    Time each section's render, verifying every output
  quality [--every <n>] [--session <name>]  SSIM and PSNR of a session's video and frames, untimed
  stills [--frame <n>]…                     Prepare, then render frames with every tool and compare

Every command takes --tool <tool> and --section <section>, each repeatable.
tune and run also take --lane and run takes --tier, each repeatable.
Tools: ${tools.join(", ")}. Sections: ${sectionIds.join(", ")}.
Tiers: ${tiers.join(", ")} (default: default). Lanes: ${lanes.join(", ")} (default: video).
Without --tool or --section, all run. run --tier tuned needs pnpm bench tune first.`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: {
    tool: { type: "string", multiple: true },
    section: { type: "string", multiple: true },
    tier: { type: "string", multiple: true },
    lane: { type: "string", multiple: true },
    runs: { type: "string" },
    cache: { type: "string", default: "mixed" },
    workers: { type: "string" },
    every: { type: "string", default: "5" },
    session: { type: "string" },
    frame: { type: "string", multiple: true },
    help: { type: "boolean", short: "h" },
  },
});

/** Validates every value of a repeatable option against its allowed list. */
function choose<T extends string>(
  name: string,
  given: string[] | undefined,
  allowed: readonly T[],
  fallback: readonly T[],
): T[] {
  return (given ?? [...fallback]).map((value) => {
    if (!allowed.includes(value as T)) throw new Error(`Unknown ${name} ${value}.\n\n${usage}`);
    return value as T;
  });
}

const integer = (name: string, value: string | undefined, fallback: number, max: number) => {
  const number = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(number) || number < 1 || number > max)
    throw new Error(`--${name} must be an integer from 1 to ${max}.`);
  return number;
};

const selected = choose<Tool>("tool", values.tool, tools, tools);
const sections = choose<SectionId>("section", values.section, sectionIds, sectionIds);
const [command] = positionals;

if (values.help || !command) {
  console.log(usage);
} else if (command === "prepare") {
  await prepare(selected, sections);
} else if (command === "tune") {
  const counts = values.workers?.split(",").map(Number);
  if (counts && !counts.every((count) => Number.isInteger(count) && count > 0))
    throw new Error("--workers must be a comma-separated list of positive integers.");
  await tune(selected, sections, choose<Lane>("lane", values.lane, lanes, ["video"]), {
    runs: integer("runs", values.runs, 1, 100),
    ...(counts ? { counts } : {}),
  });
} else if (command === "run") {
  if (values.cache !== "mixed" && values.cache !== "fresh")
    throw new Error("--cache must be mixed or fresh.");
  await runBenchmark(selected, sections, {
    runs: integer("runs", values.runs, 3, 100),
    cache: values.cache,
    tiers: choose<Tier>("tier", values.tier, tiers, ["default"]),
    lanes: choose<Lane>("lane", values.lane, lanes, ["video"]),
  });
} else if (command === "quality") {
  await quality(selected, sections, {
    every: integer("every", values.every, 5, 1000),
    ...(values.session ? { session: values.session } : {}),
  });
} else if (command === "stills") {
  const frames = values.frame?.map(Number);
  if (frames && !frames.every((frame) => Number.isInteger(frame)))
    throw new Error("--frame must be an integer.");
  await stills(selected, sections, frames);
} else {
  console.error(usage);
  process.exitCode = 1;
}
