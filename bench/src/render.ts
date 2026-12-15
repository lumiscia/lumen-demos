import { mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { isVideo } from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { measure, MeasuredFailure } from "@lumen-demos/bench-workload/process";
import { adapterFor, preparedDirectory } from "./paths.js";
import { toolReport } from "./phases.js";
import { verifyFrames, verifyVideo } from "./probe.js";
import type { RunRecord } from "./results.js";

/** One section rendered by one tool at one tier and lane. */
export interface Cell {
  readonly section: SectionId;
  readonly tool: Tool;
  readonly tier: Tier;
  readonly lane: Lane;
  /** Workers for the tuned tier of a tool that takes them. */
  readonly workers: number | null;
}

export interface RenderRequest {
  readonly sessionRoot: string;
  readonly ordinal: number;
  readonly repetition: number;
  /** Starts the cell's controlled TMPDIR and XDG_CACHE_HOME empty. */
  readonly cold: boolean;
  readonly cell: Cell;
  /** What to keep once the output is verified: everything, only a video, or nothing. */
  readonly keep: "all" | "video" | "none";
}

/**
 * Times one fresh renderer process, then, outside the timing, verifies its output and reads its
 * log. A failed render comes back as a failed record rather than throwing.
 */
export async function renderCell(request: RenderRequest): Promise<RunRecord> {
  const { sessionRoot, ordinal, repetition, cold, cell } = request;
  const { section, tool, tier, lane } = cell;
  const spec = specs[section];
  const cacheRoot = resolve(sessionRoot, "cache", section, tool, `${tier}-${lane}`);
  if (cold) await rm(cacheRoot, { recursive: true, force: true });
  await mkdir(resolve(cacheRoot, "tmp"), { recursive: true });
  await mkdir(resolve(cacheRoot, "xdg"), { recursive: true });
  const prefix = `${String(ordinal).padStart(3, "0")}-${section}-${tool}-${tier}-${lane}`;
  const output = resolve(sessionRoot, isVideo(lane) ? `${prefix}.mp4` : `${prefix}-frames`);
  if (lane === "frames") await mkdir(output, { recursive: true });
  const log = resolve(sessionRoot, `${prefix}.log`);
  const adapter = await adapterFor(tool);
  const rendered = adapter.render(preparedDirectory(tool), section, output, {
    tier,
    lane,
    ...(cell.workers === null ? {} : { concurrency: cell.workers }),
  });
  const command = {
    ...rendered,
    env: {
      ...(rendered.env ?? process.env),
      XDG_CACHE_HOME: resolve(cacheRoot, "xdg"),
      TMPDIR: resolve(cacheRoot, "tmp"),
    },
  };
  const base = {
    ordinal,
    repetition,
    section,
    tool,
    tier,
    lane,
    cache: cold ? ("cold" as const) : ("warm" as const),
    workers: cell.workers,
    startedAt: new Date().toISOString(),
    output,
    log,
    command: { binary: command.binary, args: command.args, cwd: command.cwd ?? process.cwd() },
    cacheDirectories: { root: cacheRoot, previouslyUsed: !cold },
  };
  try {
    const measurement = await measure(command, log);
    const verification = isVideo(lane)
      ? await verifyVideo(output, spec)
      : await verifyFrames(output, spec);
    const keep = request.keep === "all" || (request.keep === "video" && isVideo(lane));
    if (!keep) await rm(output, { recursive: true, force: true });
    return {
      ...base,
      outputRetained: keep,
      metrics: {
        wallSeconds: measurement.wallSeconds,
        fps: spec.frames / measurement.wallSeconds,
        cpuSeconds: measurement.cpuSeconds,
        userSeconds: measurement.userSeconds,
        systemSeconds: measurement.systemSeconds,
        cpuSource: measurement.cpuSource,
        peakRssBytes: measurement.peakRssBytes,
        samples: measurement.samples,
        gpuBusy: measurement.gpuBusy,
      },
      toolReported: toolReport(tool, measurement),
      status: "verified",
      verification,
    };
  } catch (error) {
    return {
      ...base,
      outputRetained: true,
      metrics: null,
      toolReported: null,
      status: "failed",
      error: error instanceof Error ? error.message : String(error),
      ...(error instanceof MeasuredFailure ? { failedAfterSeconds: error.wallSeconds } : {}),
    };
  }
}
