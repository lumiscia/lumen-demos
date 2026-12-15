import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import {
  encoding,
  frameFormat,
  hardwareEncoding,
  renders,
  workerTools,
} from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { machineMetadata } from "./metadata.js";
import { output } from "./paths.js";
import { requirePreparation } from "./preparation.js";
import { renderCell } from "./render.js";
import { writeReport } from "./report.js";
import { cellKey, saveReport } from "./results.js";
import type { RunRecord } from "./results.js";
import { rotate, roundsFor } from "./schedule.js";
import { requireTuning, tunedWorkersFor } from "./tuning.js";

export interface RunConfig {
  /** Repetitions of every cell of each tool. */
  readonly runs: Readonly<Partial<Record<Tool, number>>>;
  /** `mixed`: one cold workspace run, then warm ones; `fresh`: every run cold. */
  readonly cache: "mixed" | "fresh";
  readonly tiers: readonly Tier[];
  readonly lanes: readonly Lane[];
}

const methodology = {
  metric:
    "Wall time from just before the spawn of each tool's own render CLI, as a fresh process, to its exit, including startup, asset loading, frame capture, encode and mux. Preparation, machine probing, output verification and reporting are excluded.",
  processTree:
    "CPU seconds come from a cgroup made for each render (cpu.stat), which counts every descendant including orphans; where no cgroup can be made, the shell's times reports only the descendants it reaped and can undercount (cpuSource records which). Peak RSS is sampled from /proc every 50 ms over the spawned process and every descendant: it is the largest summed resident set of the tree at a sample and counts shared pages once per process. GPU busy is the whole machine's amdgpu gpu_busy_percent, or NVIDIA's utilization.gpu from nvidia-smi, not the process's.",
  tiers: {
    default:
      "Only the flags that fix the output target; each tool's own worker count, image format, JPEG quality, hardware acceleration and GL defaults.",
    tuned: `Default plus each tool's own performance options: ${workerTools.join(" and ")} get the worker count from pnpm bench tune. The browser tools also request GPU GL. Tools without a worker option reuse their default results.`,
  },
  lanes: {
    video: `${encoding.codec}, CRF ${encoding.crf}, preset ${encoding.preset}, ${encoding.pixelFormat}, no audio, SDR, ${encoding.container}.`,
    nvenc: `h264_nvenc at ${hardwareEncoding.bitrate}bps, preset ${hardwareEncoding.nvencPreset} where the tool takes one, ${encoding.pixelFormat}, no audio, SDR, ${encoding.container}.`,
    vulkan: `h264_vulkan (Vulkan Video) at ${hardwareEncoding.bitrate}bps, ${encoding.pixelFormat}, no audio, SDR, ${encoding.container}. Only Lumen has this encoder.`,
    frames: `One .${frameFormat} per frame in a directory and no video encoding. The image encoding each tool does remains in the time.`,
  },
  cache: {
    cold: "Fresh renderer process with empty harness-owned TMPDIR and XDG_CACHE_HOME for that section, tool, tier and lane. Prepared workload, downloaded browser binaries, OS page caches, and driver/global caches are retained.",
    warm: "Fresh renderer process reusing that cell's TMPDIR and XDG_CACHE_HOME from a prior verified run in this session. Actual reuse is tool-dependent; no retained browser profile, process, GPU context, or in-process shader cache is claimed.",
  },
  order:
    "Sequential, in rounds as many as the largest repetition count. A tool's repetitions are spread evenly over the rounds, all starting in the first. Within a round each section, lane and tier runs its tools back to back, and the starting tool rotates with the round; no overlapping timed runs.",
};

export async function runBenchmark(
  tools: readonly Tool[],
  sections: readonly SectionId[],
  config: RunConfig,
): Promise<void> {
  const manifest = await requirePreparation(tools, sections);
  const tuning = config.tiers.includes("tuned")
    ? await requireTuning(tools, sections, config.lanes)
    : undefined;
  const sessionRoot = resolve(
    output,
    "runs",
    `${new Date().toISOString().replaceAll(":", "-")}-${randomUUID().slice(0, 8)}`,
  );
  await mkdir(sessionRoot, { recursive: true });
  const reportPath = resolve(sessionRoot, "results.json");
  const metadata = {
    machine: await machineMetadata(manifest),
    preparation: manifest,
    sections: sections.map((section) => specs[section]),
    tuning: tuning ?? null,
    methodology,
    config,
  };
  const records: RunRecord[] = [];
  await saveReport(reportPath, metadata, records, false);
  console.log(`Benchmark session: ${sessionRoot}`);
  const counts = (tool: Tool) => config.runs[tool] ?? 0;
  const rounds = Math.max(...tools.map(counts));
  const schedule = new Map(tools.map((tool) => [tool, roundsFor(counts(tool), rounds)]));
  const retained = new Set<string>();
  // Tools without a worker option stand in for their tuned tier with their default render.
  const runTiers: readonly Tier[] = config.tiers.includes("default")
    ? config.tiers
    : ["default", ...config.tiers];
  const inTier = (tier: Tier, tool: Tool) =>
    tier === "tuned"
      ? workerTools.includes(tool)
      : config.tiers.includes("default") || !workerTools.includes(tool);
  // Each tier's order rotates by how often the same tools have met in it, which keeps the order
  // balanced when tools run different numbers of rounds.
  const meetings = new Map<string, number>();
  for (let round = 0; round < rounds; round++) {
    const order = new Map(
      runTiers.map((tier) => {
        const present = tools.filter(
          (tool) => schedule.get(tool)!.includes(round) && inTier(tier, tool),
        );
        const key = `${tier}:${present.join(",")}`;
        const turn = meetings.get(key) ?? 0;
        meetings.set(key, turn + 1);
        return [tier, rotate(present, turn)];
      }),
    );
    for (const section of sections)
      for (const lane of config.lanes)
        for (const tier of runTiers) {
          for (const tool of order.get(tier)!.filter((tool) => renders(tool, lane))) {
            const repetition = schedule.get(tool)!.indexOf(round);
            const cold = config.cache === "fresh" || repetition === 0;
            const workers =
              tier === "tuned" && tuning ? tunedWorkersFor(tuning, { section, tool, lane }) : null;
            const cell = { section, tool, tier, lane, workers };
            const key = cellKey(cell);
            console.log(
              `Run ${records.length + 1}: ${section}, ${tool}, ${tier}${workers ? ` (${workers} workers)` : ""}, ${lane}, repetition ${repetition + 1} of ${counts(tool)}, ${cold ? "cold" : "warm"} workspace`,
            );
            const record = await renderCell({
              sessionRoot,
              ordinal: records.length + 1,
              repetition: repetition + 1,
              cold,
              cell,
              // Videos are small and all kept; one verified set of frames per cell is enough for quality.
              keep: retained.has(key) ? "video" : "all",
            });
            records.push(record);
            await saveReport(reportPath, metadata, records, false);
            if (record.status === "failed")
              throw new Error(`Benchmark failed; partial report: ${reportPath}\n${record.error}`);
            retained.add(key);
            const { wallSeconds, fps, cpuSeconds, peakRssBytes } = record.metrics!;
            console.log(
              `  ${wallSeconds.toFixed(2)} s, ${fps.toFixed(1)} fps, ${cpuSeconds.toFixed(1)} CPU s, ${(peakRssBytes / 1e6).toFixed(0)} MB peak RSS`,
            );
          }
        }
  }
  await saveReport(reportPath, metadata, records, true);
  console.log(await writeReport(sessionRoot));
  console.log(`Verified benchmark results: ${reportPath}`);
}
