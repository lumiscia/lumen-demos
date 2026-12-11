import type { Tool } from "@lumen-demos/bench-workload/adapter";
import type { Measurement } from "@lumen-demos/bench-workload/process";

/** What a renderer says about its own run, read from its log after the timed process exits. */
export interface ToolReport {
  /**
   * `tool-reported`: figures the renderer prints itself. `harness-observed`: when the renderer's
   * progress lines arrived, for a renderer that prints no timings. `none`: nothing usable.
   */
  readonly source: "tool-reported" | "harness-observed" | "none";
  /** Seconds per phase. Phases can overlap: the browser tools encode while they capture. */
  readonly phases: Readonly<Record<string, number>>;
  /** Log lines naming the GPU or GL backend the renderer used. */
  readonly gpuLines: readonly string[];
}

const lines = (output: Measurement["output"]) =>
  output
    .map((chunk) => chunk.text)
    .join("")
    .split(/[\r\n]+/);

/** Lumen's `render complete ... bind_ms= render_ms= readback_ms= encode_*_ms=` summary line. */
function lumen(output: Measurement["output"]): ToolReport {
  const summary = lines(output).find(
    (line) => line.startsWith("render complete") && line.includes("_ms="),
  );
  const phases = Object.fromEntries(
    [...(summary ?? "").matchAll(/(\w+)_ms=(\d+)/g)].map(([, name, ms]) => [
      name!,
      Number(ms) / 1000,
    ]),
  );
  return {
    source: summary ? "tool-reported" : "none",
    phases,
    gpuLines: lines(output).filter(
      (line) =>
        /adapter|gpu|vulkan|video_encoder/i.test(line) && !line.startsWith("render complete"),
    ),
  };
}

/** HyperFrames' `[Render:trace]` JSON events: each finished phase carries its `durationMs`. */
function hyperframes(output: Measurement["output"]): ToolReport {
  const phases: Record<string, number> = {};
  const gpuLines: string[] = [];
  for (const line of lines(output)) {
    const trace = line.match(/\[Render:trace\] (\{.*\})/)?.[1];
    if (trace) {
      const event = JSON.parse(trace) as {
        phase?: string;
        status?: string;
        durationMs?: number;
        totalElapsedMs?: number;
      };
      if (event.status === "end" && event.phase && typeof event.durationMs === "number")
        phases[event.phase] = (phases[event.phase] ?? 0) + event.durationMs / 1000;
      if (event.phase === "pipeline" && typeof event.totalElapsedMs === "number")
        phases["pipeline_total"] = event.totalElapsedMs / 1000;
    } else if (/browserGpuMode probe|Browser launched/.test(line)) gpuLines.push(line.trim());
  }
  return { source: Object.keys(phases).length ? "tool-reported" : "none", phases, gpuLines };
}

/** Remotion prints `Rendered n/N` and `Encoded n/N` progress but no timings, so time those. */
function remotion(output: Measurement["output"], wallSeconds: number): ToolReport {
  let firstRendered: number | undefined,
    lastRendered: number | undefined,
    lastEncoded: number | undefined;
  for (const { seconds, text } of output) {
    for (const line of text.split(/[\r\n]+/)) {
      if (/^Rendered \d+\/\d+/.test(line)) {
        firstRendered ??= seconds;
        lastRendered = seconds;
      } else if (/^Encoded \d+\/\d+/.test(line)) lastEncoded = seconds;
    }
  }
  if (firstRendered === undefined || lastRendered === undefined)
    return { source: "none", phases: {}, gpuLines: [] };
  const framesDone = lastRendered;
  const phases: Record<string, number> = {
    startup_to_first_frame: firstRendered,
    frames_rendered: framesDone - firstRendered,
  };
  if (lastEncoded !== undefined)
    phases["encode_after_last_frame"] = Math.max(0, lastEncoded - framesDone);
  phases["exit_after_last_progress"] = wallSeconds - Math.max(framesDone, lastEncoded ?? 0);
  return { source: "harness-observed", phases, gpuLines: [] };
}

export function toolReport(tool: Tool, measurement: Measurement): ToolReport {
  if (tool === "lumen") return lumen(measurement.output);
  if (tool === "hyperframes") return hyperframes(measurement.output);
  if (tool === "fframes")
    return {
      source: "none",
      phases: {},
      gpuLines: lines(measurement.output).filter((line) => line.startsWith("fframes Vulkan")),
    };
  return remotion(measurement.output, measurement.wallSeconds);
}
