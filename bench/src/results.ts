import { sections } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { writeFile } from "node:fs/promises";
import type { Measurement } from "@lumen-demos/bench-workload/process";
import type { FramesCheck, VideoProbe } from "./probe.js";
import type { ToolReport } from "./phases.js";

export interface RunMetrics {
  readonly wallSeconds: number;
  /** Frames of the section over wall time. */
  readonly fps: number;
  readonly cpuSeconds: number;
  readonly userSeconds: number;
  readonly systemSeconds: number;
  readonly cpuSource: Measurement["cpuSource"];
  readonly peakRssBytes: number;
  readonly samples: number;
  readonly gpuBusy: Measurement["gpuBusy"];
}

export interface RunRecord {
  readonly ordinal: number;
  readonly repetition: number;
  readonly section: SectionId;
  readonly tool: Tool;
  readonly tier: Tier;
  readonly lane: Lane;
  readonly cache: "cold" | "warm";
  /** Workers passed to the renderer; null when the run used the tool's own default. */
  readonly workers: number | null;
  readonly startedAt: string;
  readonly metrics: RunMetrics | null;
  /** Phase timings and GPU lines taken from the tool's own log; see `phases.ts`. */
  readonly toolReported: ToolReport | null;
  /** An `.mp4` in the video lane, a directory of frames in the frames lane. */
  readonly output: string;
  /** False once the harness deleted the output to save disk; the first frames per cell stay. */
  readonly outputRetained: boolean;
  readonly log: string;
  readonly command: {
    readonly binary: string;
    readonly args: readonly string[];
    readonly cwd: string;
  };
  readonly cacheDirectories: { readonly root: string; readonly previouslyUsed: boolean };
  readonly status: "verified" | "failed";
  readonly verification?: VideoProbe | FramesCheck;
  readonly error?: string;
  readonly failedAfterSeconds?: number;
}

export const median = (values: readonly number[]): number => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
};

const stats = (values: readonly number[]) => {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    mean,
    median: median(values),
    sampleStandardDeviation:
      values.length > 1
        ? Math.sqrt(
            values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (values.length - 1),
          )
        : null,
  };
};

export const cellKey = (run: Pick<RunRecord, "section" | "tool" | "tier" | "lane">) =>
  `${run.section}/${run.tool}/${run.tier}/${run.lane}`;

/** Verified samples grouped by section, tool, tier, lane and cache phase. */
export function summarize(runs: readonly RunRecord[]) {
  const groups = new Map<string, RunRecord[]>();
  for (const run of runs)
    if (run.status === "verified" && run.metrics) {
      const key = `${cellKey(run)}/${run.cache}`;
      groups.set(key, [...(groups.get(key) ?? []), run]);
    }
  return [...groups].map(([group, entries]) => {
    const metrics = entries.map((entry) => entry.metrics!);
    const wall = stats(metrics.map((entry) => entry.wallSeconds));
    return {
      group,
      count: entries.length,
      wallSeconds: wall,
      medianFps: sections[entries[0]!.section].frames / wall.median,
      cpuSeconds: stats(metrics.map((entry) => entry.cpuSeconds)),
      peakRssBytes: stats(metrics.map((entry) => entry.peakRssBytes)),
    };
  });
}

export async function saveReport(
  path: string,
  metadata: unknown,
  runs: readonly RunRecord[],
  complete: boolean,
): Promise<void> {
  await writeFile(
    path,
    JSON.stringify({ complete, metadata, runs, summary: summarize(runs) }, null, 2) + "\n",
  );
}

/** The items, starting `by` places in and wrapping around. */
export const rotate = <T>(items: readonly T[], by: number): T[] => [
  ...items.slice(by % items.length),
  ...items.slice(0, by % items.length),
];
