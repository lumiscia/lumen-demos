import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { resolve } from "node:path";
import { layers, video } from "@lumen-demos/bench-workload";
import { encoding } from "@lumen-demos/bench-workload/adapter";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import { execute } from "@lumen-demos/bench-workload/process";
import { adapters, output, preparedDirectory } from "./paths.js";
import { machineMetadata } from "./metadata.js";
import { requirePreparation } from "./preparation.js";
import { verifyVideo } from "./probe.js";
import { saveReport, summarize } from "./results.js";
import type { RunRecord } from "./results.js";

export interface RunConfig {
  readonly runs: number;
  /** `mixed`: one cold workspace run, then warm ones; `fresh`: every run cold. */
  readonly cache: "mixed" | "fresh";
}

export async function runBenchmark(tools: readonly Tool[], config: RunConfig): Promise<void> {
  const manifest = await requirePreparation(tools);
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
    workload: { ...video, authoredLayers: layers.length, motionBlur: false, audio: false },
    methodology: {
      metric:
        "Wall time from spawn of each tool's own render CLI, as a fresh process, through process exit, including startup, asset loading, frame capture, encode and mux. Preparation, machine probing, ffprobe validation, and report generation excluded.",
      encoding: {
        ...encoding,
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
      const artifact = resolve(sessionRoot, `${prefix}.mp4`);
      const log = resolve(sessionRoot, `${prefix}.log`);
      const rendered = adapters[tool].render(preparedDirectory(tool), artifact);
      const command = {
        ...rendered,
        env: {
          ...(rendered.env ?? process.env),
          XDG_CACHE_HOME: resolve(cacheRoot, "xdg"),
          TMPDIR: resolve(cacheRoot, "tmp"),
        },
      };
      console.log(
        `Run ${records.length + 1}: ${tool}, repetition ${repetition + 1}, ${cold ? "cold" : "warm"} workspace`,
      );
      const startedAt = new Date().toISOString();
      const start = performance.now();
      let wallSeconds = 0;
      try {
        await execute(command, log);
        wallSeconds = (performance.now() - start) / 1000;
        const probe = await verifyVideo(artifact);
        records.push({
          ordinal: records.length + 1,
          repetition: repetition + 1,
          tool,
          cache: cold ? "cold" : "warm",
          startedAt,
          wallSeconds,
          renderedFps: video.frames / wallSeconds,
          output: artifact,
          log,
          command: {
            binary: command.binary,
            args: command.args,
            cwd: command.cwd ?? process.cwd(),
          },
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
          output: artifact,
          log,
          command: {
            binary: command.binary,
            args: command.args,
            cwd: command.cwd ?? process.cwd(),
          },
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
