import { isDeepStrictEqual } from "node:util";
import type { SectionSpec } from "@lumen-demos/bench-workload";
import type { machineMetadata } from "./metadata.js";
import type { PreparedManifest } from "./preparation.js";
import type { FramesCheck, VideoProbe } from "./probe.js";
import type { RunRecord } from "./results.js";
import type { Tuning } from "./tuning.js";

export interface SessionMetadata {
  readonly machine: Awaited<ReturnType<typeof machineMetadata>>;
  readonly preparation: PreparedManifest;
  readonly sections: readonly SectionSpec[];
  readonly tuning: Tuning | null;
  readonly methodology: unknown;
  readonly config: unknown;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : null);
const round = (value: number, decimals: number) => Number(value.toFixed(decimals));
const roundAll = (values: Readonly<Record<string, number>>, decimals: number) =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, round(value, decimals)]));

/** A renderer description without the machine's paths and linker output. */
function renderer(value: unknown): unknown {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !["path", "binary", "linkedLibraries"].includes(key))
      .map(([key, entry]) => [key, renderer(entry)]),
  );
}

/** The checkout the run's paths start from, found from its output under `bench/output/`. */
const checkoutOf = (run: RunRecord) =>
  run.output.slice(0, run.output.indexOf("/bench/output/") + 1);

function verification(probe: RunRecord["verification"]) {
  if (!probe) return null;
  if (!("streams" in probe)) {
    const { frames, width, height, bitDepth, colorTypes, totalBytes } = probe as FramesCheck;
    return { frames, width, height, bitDepth, colorTypes, totalBytes };
  }
  const video = probe as VideoProbe;
  const stream = video.streams.find((item) => item.codec_type === "video")!;
  return {
    codec: stream.codec_name,
    profile: stream.profile ?? null,
    pixelFormat: stream.pix_fmt,
    width: stream.width,
    height: stream.height,
    frames: Number(stream.nb_read_frames),
    seconds: Number(video.format.duration),
    bitRate: Number(stream.bit_rate) || null,
    bytes: Number(video.format.size),
    muxer: video.format.tags?.encoder ?? null,
  };
}

function run(record: RunRecord) {
  const checkout = checkoutOf(record);
  const relative = (value: string) => (checkout ? value.replaceAll(checkout, "") : value);
  const { metrics } = record;
  return {
    session: record.session,
    section: record.section,
    tool: record.tool,
    tier: record.tier,
    lane: record.lane,
    cache: record.cache,
    repetition: record.repetition,
    workers: record.workers,
    startedAt: record.startedAt,
    status: record.status,
    ...(metrics && {
      wallSeconds: round(metrics.wallSeconds, 3),
      fps: round(metrics.fps, 2),
      cpuSeconds: round(metrics.cpuSeconds, 2),
      userSeconds: round(metrics.userSeconds, 2),
      systemSeconds: round(metrics.systemSeconds, 2),
      peakRssBytes: metrics.peakRssBytes,
      gpuBusy: metrics.gpuBusy && {
        meanPercent: round(metrics.gpuBusy.meanPercent, 1),
        maxPercent: metrics.gpuBusy.maxPercent,
      },
    }),
    phases: record.toolReported && {
      source: record.toolReported.source,
      ...roundAll(record.toolReported.phases, 3),
    },
    command: [record.command.binary, ...record.command.args].map(relative),
    output: verification(record.verification),
    ...(record.error && { error: relative(record.error) }),
  };
}

/**
 * The published form of merged sessions: one line per run with its measurements, phases, command
 * and output check, and the machine, renderer versions, tuning sweeps and method stated once.
 * Paths, probe dumps and linker output stay in each session's own `results.json`.
 */
export function publish(
  names: readonly string[],
  sessions: readonly SessionMetadata[],
  runs: readonly RunRecord[],
  mergedAt: string,
): string {
  const [first] = sessions;
  for (const [i, session] of sessions.entries())
    if (
      !isDeepStrictEqual(session.methodology, first!.methodology) ||
      !isDeepStrictEqual(session.sections, first!.sections)
    )
      throw new Error(`${names[i]} ran another harness version than ${names[0]}.`);
  const { machine } = first!;
  const vulkan = text(machine.gpu.vulkan);
  const renderers = Object.assign(
    {},
    ...sessions.map((session) =>
      Object.fromEntries(
        Object.entries(session.preparation.tools).map(([tool, record]) => [
          tool,
          renderer(record!.renderer),
        ]),
      ),
    ),
  );
  const published = {
    mergedAt,
    sourceRevision: text(machine.demos.sourceRevision),
    machine: {
      os: machine.os.distribution.match(/^PRETTY_NAME="?([^"\n]*)/m)?.[1] ?? null,
      kernel: machine.os.release,
      arch: machine.os.arch,
      cpu: machine.cpu.model,
      logicalCores: machine.cpu.logicalCores,
      memoryBytes: machine.memoryBytes,
      nvidia: text(machine.gpu.nvidia),
      vulkanDevices: vulkan
        ? [...vulkan.matchAll(/^\s*deviceName\s*=\s*(.+)$/gm)].map((match) => match[1]!.trim())
        : null,
      node: machine.versions.node,
      pnpm: text(machine.versions.pnpm),
      ffprobe: text(machine.versions.ffprobe)?.split("\n")[0] ?? null,
      environment: Object.fromEntries(
        Object.entries(machine.rendererEnvironment).filter(([, value]) => value !== null),
      ),
    },
    renderers,
    methodology: first!.methodology,
    sections: first!.sections.map(({ id, title, summary, width, height, fps, frames }) => ({
      id,
      title,
      summary,
      width,
      height,
      fps,
      frames,
    })),
    sessions: Object.fromEntries(
      names.map((name, i) => {
        const { machine, config, tuning } = sessions[i]!;
        return [
          name,
          {
            startedAt: machine.recordedAt,
            config,
            tuning: tuning && {
              tunedAt: tuning.tunedAt,
              cores: tuning.cores,
              workers: Object.fromEntries(
                Object.entries(tuning.entries).map(([section, tools]) => [
                  section,
                  Object.fromEntries(
                    Object.entries(tools!).flatMap(([tool, lanes]) =>
                      Object.entries(lanes!).map(([lane, entry]) => [
                        `${tool}/${lane}`,
                        {
                          workers: entry!.workers,
                          sweep: Object.fromEntries(
                            entry!.sweep.map((s) => [s.workers, round(s.wallSeconds, 3)]),
                          ),
                        },
                      ]),
                    ),
                  ),
                ]),
              ),
            },
          },
        ];
      }),
    ),
  };
  // Everything but the runs is indented; each run is one line, so the file reads and diffs by run.
  const head = JSON.stringify({ ...published, runs: [] }, null, 2);
  const lines = runs.map((record) => `    ${JSON.stringify(run(record))}`).join(",\n");
  return `${head.replace(/"runs": \[\]\n}$/, `"runs": [\n${lines}\n  ]\n}`)}\n`;
}
