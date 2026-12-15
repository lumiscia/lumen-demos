import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { isDeepStrictEqual } from "node:util";
import { readJson } from "./json.js";
import { output } from "./paths.js";
import { publish } from "./publish.js";
import type { SessionMetadata } from "./publish.js";
import { renderReport } from "./report.js";
import { cellKey, saveReport } from "./results.js";
import type { RunRecord } from "./results.js";

interface Session {
  readonly complete: boolean;
  readonly metadata: SessionMetadata;
  readonly runs: readonly RunRecord[];
}

/** What must match for sessions to count as the same machine. */
const machine = ({ metadata: { machine: m } }: Session) => ({
  cpu: m.cpu,
  memoryBytes: m.memoryBytes,
  os: m.os.release,
  gpu: m.gpu.nvidia,
  pci: m.gpu.pci,
});

/**
 * Combines sessions run one after another on the same machine, e.g. one per tool and lane. Writes
 * the published `results.json` (see `publish.ts`) and `report.md`, plus `results.full.json` with
 * every session's complete records, which git ignores. Every run keeps the name of its session.
 */
export async function merge(names: readonly string[], destination: string): Promise<void> {
  if (names.length < 2) throw new Error("merge needs at least two --session names.");
  const sessions = await Promise.all(
    names.map(async (name) => {
      const session = await readJson<Session>(resolve(output, "runs", name, "results.json"));
      if (!session) throw new Error(`No results.json in runs/${name}.`);
      if (!session.complete) throw new Error(`Session ${name} did not finish.`);
      return session;
    }),
  );
  const first = machine(sessions[0]!);
  const other = sessions.findIndex((session) => !isDeepStrictEqual(machine(session), first));
  if (other >= 0) throw new Error(`${names[other]} ran on another machine than ${names[0]}.`);
  const runs = sessions.flatMap((session, i) =>
    session.runs.map((run) => ({ ...run, session: names[i]! })),
  );
  const seen = new Map<string, string>();
  for (const run of runs) {
    const owner = seen.get(cellKey(run));
    if (owner && owner !== run.session)
      throw new Error(`${cellKey(run)} ran in both ${owner} and ${run.session}.`);
    seen.set(cellKey(run), run.session);
  }
  const mergedAt = new Date().toISOString();
  const metadata = {
    mergedAt,
    sessions: Object.fromEntries(names.map((name, i) => [name, sessions[i]!.metadata])),
  };
  await saveReport(resolve(destination, "results.full.json"), metadata, runs, true);
  const published = publish(
    names,
    sessions.map((session) => session.metadata),
    runs,
    mergedAt,
  );
  await writeFile(resolve(destination, "results.json"), published);
  await writeFile(resolve(destination, "report.md"), renderReport(runs, undefined, names));
  console.log(`Merged ${runs.length} runs from ${names.length} sessions into ${destination}`);
}
