import { video } from "@lumen-demos/bench-workload";
import { writeFile } from "node:fs/promises";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import type { verifyVideo } from "./probe.js";

export interface RunRecord {
  readonly ordinal: number;
  readonly repetition: number;
  readonly tool: Tool;
  readonly cache: "cold" | "warm";
  readonly startedAt: string;
  readonly wallSeconds: number;
  readonly renderedFps: number | null;
  readonly output: string;
  readonly log: string;
  readonly command: {
    readonly binary: string;
    readonly args: readonly string[];
    readonly cwd: string;
  };
  readonly cacheDirectories: { readonly root: string; readonly previouslyUsed: boolean };
  readonly status: "verified" | "failed";
  readonly probe?: Awaited<ReturnType<typeof verifyVideo>>;
  readonly error?: string;
}
export function summarize(runs: readonly RunRecord[]) {
  const groups = new Map<string, RunRecord[]>();
  for (const run of runs)
    if (run.status === "verified") {
      const key = `${run.tool}/${run.cache}`;
      groups.set(key, [...(groups.get(key) ?? []), run]);
    }
  return [...groups].map(([group, entries]) => {
    const times = entries.map((entry) => entry.wallSeconds).sort((a, b) => a - b);
    const mean = times.reduce((a, b) => a + b, 0) / times.length;
    const middle = Math.floor(times.length / 2);
    const median = times.length % 2 ? times[middle]! : (times[middle - 1]! + times[middle]!) / 2;
    return {
      group,
      count: times.length,
      seconds: {
        min: times[0],
        max: times.at(-1),
        mean,
        median,
        sampleStandardDeviation:
          times.length > 1
            ? Math.sqrt(
                times.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (times.length - 1),
              )
            : null,
      },
      medianFps: video.frames / median,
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
