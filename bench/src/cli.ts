import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { sectionIds } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { lanes, tiers, tools } from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { merge } from "./merge.js";
import { prepare } from "./preparation.js";
import { quality } from "./quality.js";
import { runBenchmark } from "./runner.js";
import { stills } from "./stills.js";
import { tune } from "./tuning.js";

const usage = `Usage: pnpm bench <command> [options]

  prepare                                   Build each tool's project, outside timing
  tune [--runs <n>] [--workers <n,n,…>]     Find each tunable tool's fastest worker count per section and lane
  run [--runs [<tool>=]<n>]… [--cache mixed|fresh]
                                            Time each section's render, verifying every output
  quality [--every <n>] [--session <name>]  SSIM and PSNR of a session's video and frames, untimed
  stills [--frame <n>]…                     Prepare, then render frames with every tool and compare
  merge --session <name>… --out <dir>       Combine sessions from one machine into one results file

Every command takes --tool <tool> and --section <section>, each repeatable.
tune and run also take --lane and run takes --tier, each repeatable.
Tools: ${tools.join(", ")}. Sections: ${sectionIds.join(", ")}.
Tiers: ${tiers.join(", ")} (default: default). Lanes: ${lanes.join(", ")} (default: video).
Without --tool or --section, all run. run --tier tuned needs pnpm bench tune first.
run --runs <n> sets every tool's repetitions (default 3) and --runs <tool>=<n> one tool's,
e.g. --runs 6 --runs remotion=3.`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: {
    tool: { type: "string", multiple: true },
    section: { type: "string", multiple: true },
    tier: { type: "string", multiple: true },
    lane: { type: "string", multiple: true },
    runs: { type: "string", multiple: true },
    cache: { type: "string", default: "mixed" },
    workers: { type: "string" },
    every: { type: "string", default: "5" },
    session: { type: "string", multiple: true },
    out: { type: "string" },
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

/** Each tool's repetitions from `--runs <n>` and `--runs <tool>=<n>`; later values win. */
function runsPerTool(
  selected: readonly Tool[],
  given: readonly string[],
  fallback: number,
): Partial<Record<Tool, number>> {
  let all = fallback;
  const own: Partial<Record<Tool, number>> = {};
  for (const entry of given) {
    const [tool, count] = entry.includes("=") ? entry.split("=", 2) : [undefined, entry];
    if (tool === undefined) all = integer("runs", count, fallback, 100);
    else own[choose<Tool>("tool", [tool], tools, [])[0]!] = integer("runs", count, fallback, 100);
  }
  return Object.fromEntries(selected.map((tool) => [tool, own[tool] ?? all]));
}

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
    // One plain count: anything else joins into a value `integer` rejects.
    runs: integer("runs", values.runs?.join(), 1, 100),
    ...(counts ? { counts } : {}),
  });
} else if (command === "run") {
  if (values.cache !== "mixed" && values.cache !== "fresh")
    throw new Error("--cache must be mixed or fresh.");
  await runBenchmark(selected, sections, {
    runs: runsPerTool(selected, values.runs ?? [], 3),
    cache: values.cache,
    tiers: choose<Tier>("tier", values.tier, tiers, ["default"]),
    lanes: choose<Lane>("lane", values.lane, lanes, ["video"]),
  });
} else if (command === "quality") {
  if ((values.session?.length ?? 0) > 1) throw new Error("quality takes one --session.");
  await quality(selected, sections, {
    every: integer("every", values.every, 5, 1000),
    ...(values.session ? { session: values.session[0]! } : {}),
  });
} else if (command === "merge") {
  if (!values.out) throw new Error("merge needs --out <dir>.");
  await merge(values.session ?? [], resolve(values.out));
} else if (command === "stills") {
  const frames = values.frame?.map(Number);
  if (frames && !frames.every((frame) => Number.isInteger(frame)))
    throw new Error("--frame must be an integer.");
  await stills(selected, sections, frames);
} else {
  console.error(usage);
  process.exitCode = 1;
}
