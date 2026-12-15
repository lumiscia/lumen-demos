import { mkdir } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { renders, workerTools } from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tool } from "@lumen-demos/bench-workload/adapter";
import { sourceFingerprint } from "./fingerprint.js";
import { readJson, writeJson } from "./json.js";
import { output } from "./paths.js";
import { requirePreparation } from "./preparation.js";
import type { PreparedManifest } from "./preparation.js";
import { renderCell } from "./render.js";
import { median } from "./results.js";
import { rotate } from "./schedule.js";

export const tuningPath = resolve(output, "tuned.json");

interface Sweep {
  readonly workers: number;
  readonly wallSeconds: number;
}

type Entries = Partial<
  Record<
    SectionId,
    Partial<Record<Tool, Partial<Record<Lane, { workers: number; sweep: Sweep[] }>>>>
  >
>;

/** The worker counts `pnpm bench tune` found fastest, valid only for the sources it ran against. */
export interface Tuning {
  readonly sourceSha256: string;
  readonly tunedAt: string;
  readonly cores: number;
  /** Each tuned tool's renderer description at tuning time; a change makes the counts stale. */
  readonly renderers: Partial<Record<Tool, Record<string, unknown>>>;
  readonly entries: Entries;
}

/** Why `tuning` no longer applies to these sources, cores and prepared renderers, if it doesn't. */
function staleness(
  tuning: Tuning,
  fingerprint: string,
  cores: number,
  manifest: PreparedManifest,
  tools: readonly Tool[],
): string | undefined {
  if (tuning.sourceSha256 !== fingerprint) return "the sources changed";
  if (tuning.cores !== cores) return `it ran on ${tuning.cores} cores, not ${cores}`;
  const changed = tools.filter(
    (tool) => !isDeepStrictEqual(tuning.renderers?.[tool], manifest.tools[tool]?.renderer),
  );
  return changed.length ? `${changed.join(", ")} changed since` : undefined;
}

const defaultCounts = [1, 2, 4, 8, 16];

/** Sweeps worker counts per section, tunable tool and lane, one tuned-tier render per count. */
export async function tune(
  tools: readonly Tool[],
  sections: readonly SectionId[],
  lanes: readonly Lane[],
  config: { readonly runs: number; readonly counts?: readonly number[] },
): Promise<void> {
  const tunable = tools.filter((tool) => workerTools.includes(tool));
  if (!tunable.length) throw new Error("None of the selected tools takes a worker count.");
  const manifest = await requirePreparation(tunable, sections);
  const cores = availableParallelism();
  const counts = (config.counts ?? defaultCounts).filter((count) => count <= cores);
  if (!counts.length) throw new Error(`No worker count fits ${cores} cores.`);
  const fingerprint = await sourceFingerprint();
  const previous = await readJson<Tuning>(tuningPath);
  // Earlier counts survive a partial tune for every tool whose sources, cores and renderer still match.
  const kept = previous
    ? (Object.keys(previous.renderers) as Tool[]).filter(
        (tool) => !staleness(previous, fingerprint, cores, manifest, [tool]),
      )
    : [];
  const entries: Entries = Object.fromEntries(
    Object.entries(structuredClone(previous?.entries ?? {})).map(([section, byTool]) => [
      section,
      Object.fromEntries(Object.entries(byTool).filter(([tool]) => kept.includes(tool as Tool))),
    ]),
  );
  const sessionRoot = resolve(output, "tune", new Date().toISOString().replaceAll(":", "-"));
  await mkdir(sessionRoot, { recursive: true });
  let ordinal = 0;
  for (const section of sections)
    for (const lane of lanes.filter((lane) => tunable.some((tool) => renders(tool, lane)))) {
      const walls = new Map<string, number[]>();
      // Every candidate starts from an empty workspace cache, in an order that rotates each repetition.
      for (let repetition = 0; repetition < config.runs; repetition++)
        for (const workers of rotate(counts, repetition))
          for (const tool of tunable.filter((tool) => renders(tool, lane))) {
            console.log(`Tune ${section} ${lane}: ${tool}, ${workers} workers`);
            const record = await renderCell({
              sessionRoot,
              ordinal: ++ordinal,
              repetition,
              cold: true,
              cell: { section, tool, tier: "tuned", lane, workers },
              keep: "none",
            });
            if (record.status === "failed")
              console.warn(`  ${tool} with ${workers} workers failed: ${record.error}`);
            else {
              const key = `${tool}/${workers}`;
              walls.set(key, [...(walls.get(key) ?? []), record.metrics!.wallSeconds]);
            }
          }
      for (const tool of tunable.filter((tool) => renders(tool, lane))) {
        const sweep = counts.flatMap((workers) => {
          const samples = walls.get(`${tool}/${workers}`);
          return samples ? [{ workers, wallSeconds: median(samples) }] : [];
        });
        const best = sweep.reduce<Sweep | undefined>(
          (fastest, entry) =>
            !fastest || entry.wallSeconds < fastest.wallSeconds ? entry : fastest,
          undefined,
        );
        if (!best) throw new Error(`Every ${tool} ${section} ${lane} tuning render failed.`);
        const bySection = (entries[section] ??= {});
        const byTool = (bySection[tool] ??= {});
        byTool[lane] = { workers: best.workers, sweep };
        console.log(
          `${section} ${lane} ${tool}: ${best.workers} workers (${(specs[section].frames / best.wallSeconds) | 0} fps); ` +
            sweep.map((entry) => `${entry.workers}: ${entry.wallSeconds.toFixed(2)} s`).join(", "),
        );
      }
    }
  const tuning: Tuning = {
    sourceSha256: fingerprint,
    tunedAt: new Date().toISOString(),
    cores,
    renderers: Object.fromEntries(
      [...new Set([...kept, ...tunable])].map((tool) => [tool, manifest.tools[tool]?.renderer]),
    ),
    entries,
  };
  await writeJson(tuningPath, tuning);
  console.log(`Tuned worker counts: ${tuningPath}`);
}

/** The tuned worker counts for a run, refusing a missing, stale or incomplete tuning file. */
export async function requireTuning(
  tools: readonly Tool[],
  sections: readonly SectionId[],
  lanes: readonly Lane[],
): Promise<Tuning> {
  const tuning = await readJson<Tuning>(tuningPath);
  if (!tuning) throw new Error("The tuned tier needs worker counts. Run pnpm bench tune first.");
  const manifest = await requirePreparation(tools, sections);
  const tunable = tools.filter((tool) => workerTools.includes(tool));
  const stale = staleness(
    tuning,
    await sourceFingerprint(),
    availableParallelism(),
    manifest,
    tunable,
  );
  if (stale) throw new Error(`Tuned worker counts are stale: ${stale}. Run pnpm bench tune again.`);
  for (const tool of tunable)
    for (const section of sections)
      for (const lane of lanes.filter((lane) => renders(tool, lane)))
        if (!tuning.entries[section]?.[tool]?.[lane])
          throw new Error(
            `No tuned worker count for ${section}/${tool}/${lane}. Run pnpm bench tune --section ${section} --tool ${tool} --lane ${lane}.`,
          );
  return tuning;
}

export function tunedWorkersFor(
  tuning: Tuning,
  cell: { section: SectionId; tool: Tool; lane: Lane },
) {
  return tuning.entries[cell.section]?.[cell.tool]?.[cell.lane]?.workers ?? null;
}
