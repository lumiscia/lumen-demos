import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { isDeepStrictEqual } from "node:util";
import type { SectionId } from "@lumen-demos/bench-workload";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import { sourceFingerprint } from "./fingerprint.js";
import { adapters, manifestPath, preparedDirectory } from "./paths.js";

export interface PreparedManifest {
  readonly sourceSha256: string;
  readonly tools: Partial<
    Record<
      Tool,
      {
        readonly preparedAt: string;
        readonly sections: readonly SectionId[];
        readonly renderer: Record<string, unknown>;
      }
    >
  >;
}

async function readManifest(): Promise<PreparedManifest | undefined> {
  return readFile(manifestPath, "utf8")
    .then((data) => JSON.parse(data) as PreparedManifest)
    .catch(() => undefined);
}

/** Builds each tool's project outside timing and records the renderer it was built for. */
export async function prepare(
  tools: readonly Tool[],
  sections: readonly SectionId[],
): Promise<void> {
  const fingerprint = await sourceFingerprint();
  const previous = await readManifest();
  const records: PreparedManifest["tools"] = {
    // Other tools' projects stay valid only when they were built from these same sources.
    ...(previous?.sourceSha256 === fingerprint ? previous.tools : {}),
  };
  for (const tool of tools) {
    console.log(`Preparing ${tool} (outside timing)`);
    const adapter = adapters[tool];
    await adapter.prepare(preparedDirectory(tool), sections);
    records[tool] = {
      preparedAt: new Date().toISOString(),
      sections,
      renderer: await adapter.describe(preparedDirectory(tool)),
    };
  }
  await mkdir(dirname(manifestPath), { recursive: true });
  const manifest: PreparedManifest = { sourceSha256: fingerprint, tools: records };
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Prepared: ${manifestPath}`);
}

/** Refuses to time a project built from other sources or for another renderer build. */
export async function requirePreparation(
  tools: readonly Tool[],
  sections: readonly SectionId[],
): Promise<PreparedManifest> {
  const manifest = await readManifest();
  if (!manifest) throw new Error("Benchmark not prepared. Run pnpm bench prepare first.");
  if (manifest.sourceSha256 !== (await sourceFingerprint()))
    throw new Error("Prepared workload is stale. Run pnpm bench prepare again.");
  for (const tool of tools) {
    const record = manifest.tools[tool];
    if (!record) throw new Error(`${tool} not prepared. Run pnpm bench prepare --tool ${tool}.`);
    const missing = sections.filter((section) => !record.sections.includes(section));
    if (missing.length)
      throw new Error(`${tool} was prepared without ${missing.join(", ")}; prepare again.`);
    const renderer = await adapters[tool].describe(preparedDirectory(tool));
    if (!isDeepStrictEqual(renderer, record.renderer))
      throw new Error(`${tool}'s renderer changed since it was prepared; prepare again.`);
  }
  return manifest;
}
