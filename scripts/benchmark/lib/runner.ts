import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { resolve } from "node:path";
import { video, layers } from "../../../benchmarks/workload/index.js";
import { rendererCommand } from "./commands.js";
import { benchmarkOutput, root } from "./paths.js";
import type { Tool } from "./paths.js";
import { machineMetadata } from "./metadata.js";
import { requirePreparation } from "./preparation.js";
import { execute } from "./process.js";
import { verifyVideo } from "./probe.js";
import { saveReport, summarize } from "./results.js";
import type { RunRecord } from "./results.js";

function options() {
  let runs = 3;
  let cache: "mixed" | "fresh" = "mixed";
  const args = process.argv.slice(2).filter((arg) => arg !== "--");
  for (let index = 0; index < args.length; index++) {
    const flag = args[index];
    if (flag === "--runs") runs = Number(args[++index]);
    else if (flag === "--cache") {
      const value = args[++index];
      if (value !== "mixed" && value !== "fresh") throw new Error("--cache must be mixed or fresh");
      cache = value;
    } else
      throw new Error(
        `Unknown option ${flag}. Usage: pnpm bench[:tool] [--runs 3] [--cache mixed|fresh]`,
      );
  }
  if (!Number.isInteger(runs) || runs < 1 || runs > 100)
    throw new Error("--runs must be an integer between 1 and 100.");
  return { runs, cache };
}

export async function runBenchmark(tools: readonly Tool[]): Promise<void> {
  const config = options();
  const manifest = await requirePreparation(tools);
  const sessionRoot = resolve(
    benchmarkOutput,
    "runs",
    `${new Date().toISOString().replaceAll(":", "-")}-${randomUUID().slice(0, 8)}`,
  );
  await mkdir(sessionRoot, { recursive: true });
  const reportPath = resolve(sessionRoot, "results.json");
  const metadata = {
    machine: await machineMetadata(manifest),
    preparation: manifest,
    workload: { ...video, authoredLayers: layers.length, motionBlur: false, audio: false },
    methodology: {
      metric:
        "Wall time from spawn of a fresh renderer process through process exit, including startup, asset loading, frame capture, encode and mux. Preparation, machine probing, ffprobe validation, and report generation excluded.",
      encoding: {
        codec: "libx264",
        crf: 18,
        preset: "medium",
        pixelFormat: "yuv420p",
        container: "mp4",
        audio: false,
        browserCapture: "JPEG quality 100 in both browser adapters; Lumen transfers native pixels",
        browserWorkers: 1,
      },
      cache: {
        cold: "Fresh renderer process with empty harness-owned TMPDIR and XDG_CACHE_HOME. Prepared workload, downloaded browser binaries, OS page caches, and driver/global caches are retained.",
        warm: "Fresh renderer process reusing that tool's TMPDIR and XDG_CACHE_HOME from a prior verified run in this session. Actual reuse is tool-dependent; no retained browser profile, process, GPU context, or in-process shader cache is claimed.",
      },
      order:
        "Sequential, with starting renderer rotated on each repetition; no overlapping timed runs.",
      limitations: [
        "Equivalent authored geometry, transforms, timing, colors and fonts; native and browser text rasterizers and antialiasing differ. This is not a pixel identity benchmark.",
        "Lumen uses its native GPU rasterizer; browser GPU selection is tool-controlled/default and must be checked in run logs. Hardware inventory does not prove which adapter was selected.",
        "Encoder flags match; Remotion uses its bundled FFmpeg, HyperFrames uses system/overridden FFmpeg, and Lumen uses linked FFmpeg. Library versions, threading, color conversion, capture, pipeline overlap and internal encoder options can differ; this is end-to-end tool performance, not isolated rasterizer throughput.",
        "One browser worker per tool; Lumen pipeline and encoding threads use their native defaults. Parallelism and resource usage are not normalized.",
        "Cold/warm labels describe only controlled filesystem state, not cold OS/GPU caches or proof of persistent tool/shader caches. Files the renderer deletes on exit are not retained.",
        "A seamless four-shot 12-second cycle repeats five times for a 60-second workload; no media decode, audio, blur, or network assets are included.",
        "Artifact probing validates structure, not visual equality; review the common workload and representative frames before publishing comparisons.",
      ],
    },
    config,
  };
  const records: RunRecord[] = [];
  await saveReport(reportPath, metadata, records, false);
  console.log(`Benchmark session: ${sessionRoot}`);
  for (let repetition = 0; repetition < config.runs; repetition++) {
    const rotated = [
      ...tools.slice(repetition % tools.length),
      ...tools.slice(0, repetition % tools.length),
    ];
    for (const tool of rotated) {
      const cold = config.cache === "fresh" || repetition === 0;
      const cacheRoot = resolve(sessionRoot, "cache", tool);
      if (cold) await rm(cacheRoot, { recursive: true, force: true });
      await mkdir(resolve(cacheRoot, "tmp"), { recursive: true });
      await mkdir(resolve(cacheRoot, "xdg"), { recursive: true });
      const prefix = `${String(records.length + 1).padStart(2, "0")}-${tool}`;
      const output = resolve(sessionRoot, `${prefix}.mp4`);
      const log = resolve(sessionRoot, `${prefix}.log`);
      const command = rendererCommand(
        tool,
        output,
        resolve(sessionRoot, `${prefix}-encoder.jsonl`),
        cacheRoot,
        manifest,
      );
      console.log(
        `Run ${records.length + 1}: ${tool}, repetition ${repetition + 1}, ${cold ? "cold" : "warm"} workspace`,
      );
      const startedAt = new Date().toISOString();
      const start = performance.now();
      let wallSeconds = 0;
      try {
        await execute(command, log);
        wallSeconds = (performance.now() - start) / 1000;
        const probe = await verifyVideo(output);
        records.push({
          ordinal: records.length + 1,
          repetition: repetition + 1,
          tool,
          cache: cold ? "cold" : "warm",
          startedAt,
          wallSeconds,
          renderedFps: video.frames / wallSeconds,
          output,
          log,
          command: { binary: command.binary, args: command.args, cwd: command.cwd ?? root },
          cacheDirectories: { root: cacheRoot, previouslyUsed: !cold },
          status: "verified",
          probe,
        });
        await saveReport(reportPath, metadata, records, false);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        records.push({
          ordinal: records.length + 1,
          repetition: repetition + 1,
          tool,
          cache: cold ? "cold" : "warm",
          startedAt,
          wallSeconds: wallSeconds || (performance.now() - start) / 1000,
          renderedFps: null,
          output,
          log,
          command: { binary: command.binary, args: command.args, cwd: command.cwd ?? root },
          cacheDirectories: { root: cacheRoot, previouslyUsed: !cold },
          status: "failed",
          error: message,
        });
        await saveReport(reportPath, metadata, records, false);
        throw new Error(`Benchmark failed; partial report: ${reportPath}\n${message}`, {
          cause: error,
        });
      }
    }
  }
  await saveReport(reportPath, metadata, records, true);
  console.table(summarize(records));
  console.log(`Verified benchmark results: ${reportPath}`);
}
