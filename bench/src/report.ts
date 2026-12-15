import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { sectionIds, sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { isVideo, lanes, tiers, tools, workerTools } from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { readJson } from "./json.js";
import type { QualityFile } from "./quality.js";
import { median } from "./results.js";
import type { RunRecord } from "./results.js";

const fixed = (value: number, digits: number) => value.toFixed(digits);
const psnr = (value: number | "inf") => (value === "inf" ? "∞" : fixed(value, 1));
const table = (header: readonly string[], rows: readonly (readonly string[])[]) =>
  [header, header.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");

/** Medians over the warm samples of a cell, or its cold ones when it has no warm sample. */
function basis(records: readonly RunRecord[]) {
  const warm = records.filter((record) => record.cache === "warm");
  const used = warm.length ? warm : records;
  const metric = (pick: (record: RunRecord) => number) => median(used.map(pick));
  const wall = (record: RunRecord) => record.metrics!.wallSeconds;
  const cold = records.filter((record) => record.cache === "cold");
  return {
    samples: `${records.length} (${records.length - warm.length}c+${warm.length}w)`,
    coldSeconds: cold.length ? median(cold.map(wall)) : undefined,
    warmSeconds: warm.length ? median(warm.map(wall)) : undefined,
    wallSeconds: metric(wall),
    cpuSeconds: metric((record) => record.metrics!.cpuSeconds),
    peakRssBytes: metric((record) => record.metrics!.peakRssBytes),
    gpuMean: used.every((record) => record.metrics!.gpuBusy)
      ? median(used.map((record) => record.metrics!.gpuBusy!.meanPercent))
      : undefined,
    gpuMax: used.every((record) => record.metrics!.gpuBusy)
      ? Math.max(...used.map((record) => record.metrics!.gpuBusy!.maxPercent))
      : undefined,
    workers: used[0]!.workers,
    phases: used[0]!.toolReported
      ? Object.fromEntries(
          Object.keys(used[0]!.toolReported.phases).map((name) => [
            name,
            median(used.map((record) => record.toolReported?.phases[name] ?? 0)),
          ]),
        )
      : {},
    source: used[0]!.toolReported?.source ?? "none",
    used,
  };
}

/** The records one table row stands for. A tool without a tuned tier shows its default there. */
function cellRecords(
  verified: readonly RunRecord[],
  section: SectionId,
  tool: Tool,
  tier: Tier,
  lane: Lane,
): { records: RunRecord[]; sameAsDefault: boolean } {
  const pick = (wanted: Tier) =>
    verified.filter(
      (run) =>
        run.section === section && run.tool === tool && run.tier === wanted && run.lane === lane,
    );
  const own = pick(tier);
  if (own.length || tier === "default" || workerTools.includes(tool))
    return { records: own, sameAsDefault: false };
  return { records: pick("default"), sameAsDefault: true };
}

/** One table per section: a row per lane, tier and tool, with quality where `quality` ran. */
export function renderReport(
  runs: readonly RunRecord[],
  quality: QualityFile | undefined,
  sessions: readonly string[],
): string {
  const verified = runs.filter((run) => run.status === "verified" && run.metrics);
  const out: string[] = [
    `# Benchmark report\n\n${sessions.length > 1 ? "Sessions" : "Session"} ${sessions.map((name) => `\`${name}\``).join(", ")}. \`n\` counts a cell's samples, cold (c) and warm (w); tools can have different counts. Every column but \`cold s\` is a median over the warm samples, or over the cold ones when a cell has no warm sample. fps is frames over median wall time. RSS MB is 10^6 bytes, summed over the process tree.`,
  ];
  const usedTiers = tiers.filter((tier) => verified.some((run) => run.tier === tier));
  for (const section of sectionIds.filter((id) => verified.some((run) => run.section === id))) {
    const rows: string[][] = [];
    const detail: string[][] = [];
    for (const lane of lanes)
      for (const tier of usedTiers)
        for (const tool of tools) {
          const { records, sameAsDefault } = cellRecords(verified, section, tool, tier, lane);
          if (!records.length) continue;
          const stats = basis(records);
          const entries = quality?.entries.filter(
            (entry) =>
              entry.section === section &&
              entry.tool === tool &&
              entry.tier === (sameAsDefault ? "default" : tier),
          );
          const encode = entries?.find(
            (entry) => entry.kind === "encode" && entry.compared === lane,
          );
          const parity = entries?.find((entry) => entry.kind === "parity");
          const label = sameAsDefault ? "= default" : tier;
          rows.push([
            lane,
            label,
            tool,
            stats.samples,
            stats.coldSeconds === undefined ? "—" : fixed(stats.coldSeconds, 2),
            stats.warmSeconds === undefined ? "—" : fixed(stats.warmSeconds, 2),
            fixed(specs[section].frames / stats.wallSeconds, 1),
            fixed(stats.cpuSeconds, 1),
            fixed(stats.peakRssBytes / 1e6, 0),
            isVideo(lane)
              ? encode
                ? `${fixed(encode.ssim, 4)} / ${psnr(encode.psnr)} dB`
                : "—"
              : "n/a",
            lane === "frames"
              ? tool === "lumen"
                ? "reference"
                : parity
                  ? `${fixed(parity.ssim, 4)} / ${psnr(parity.psnr)} dB`
                  : "—"
              : "n/a",
          ]);
          detail.push([
            lane,
            label,
            tool,
            stats.workers === null ? "tool default" : String(stats.workers),
            stats.gpuMean === undefined
              ? "—"
              : `${fixed(stats.gpuMean, 0)} / ${fixed(stats.gpuMax!, 0)}`,
            stats.source === "none"
              ? "none printed"
              : `${stats.source}: ` +
                Object.entries(stats.phases)
                  .map(([name, seconds]) => `${name} ${fixed(seconds, 2)}`)
                  .join(", "),
          ]);
        }
    out.push(
      `## ${specs[section].title} (${section})\n\n${specs[section].summary}\n`,
      table(
        [
          "lane",
          "tier",
          "tool",
          "n",
          "cold s",
          "warm s",
          "fps",
          "CPU s",
          "RSS MB",
          "encode SSIM / PSNR",
          "vs Lumen SSIM / PSNR",
        ],
        rows,
      ),
      "\nTool-reported figures (seconds, medians; phases can overlap) and GPU busy as mean / max percent of the whole machine:\n",
      table(["lane", "tier", "tool", "workers", "GPU busy %", "phases"], detail),
    );
  }
  const gpu = new Map<string, string>();
  for (const run of verified)
    for (const line of run.toolReported?.gpuLines ?? [])
      gpu.set(`${run.tool} ${run.tier} ${run.lane}: ${line}`, "");
  if (gpu.size)
    out.push(
      "## GPU and GL lines the tools logged\n",
      [...gpu.keys()].map((line) => `- ${line}`).join("\n"),
    );
  if (quality)
    out.push(
      `## Quality method\n\nSSIM and PSNR (this FFmpeg has no libvmaf), computed in RGB on every ${quality.everyNth}th frame. *encode*: the tool's video-lane MP4 against its own lossless frames of the same tier. *vs Lumen*: the tool's lossless frames against Lumen's. ${quality.ffmpeg}`,
    );
  return out.join("\n\n") + "\n";
}

/** Reads a session's results (and quality, if it ran), writes `report.md` and returns it. */
export async function writeReport(sessionRoot: string): Promise<string> {
  const results = await readJson<{ runs: RunRecord[] }>(resolve(sessionRoot, "results.json"));
  if (!results) throw new Error(`No results.json in ${sessionRoot}.`);
  const quality = await readJson<QualityFile>(resolve(sessionRoot, "quality.json"));
  const report = renderReport(results.runs, quality, [sessionRoot]);
  await writeFile(resolve(sessionRoot, "report.md"), report);
  return report;
}
