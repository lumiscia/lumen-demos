import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import { execute } from "@lumen-demos/bench-workload/process";
import { adapters, output, preparedDirectory } from "./paths.js";
import { prepare } from "./preparation.js";
import { ffmpegBinary, similarity } from "./similarity.js";

/** Mean SSIM of `b` against `a`; 1 is identical. */
const ssim = async (a: string, b: string) =>
  (await similarity({ kind: "image", path: a }, { kind: "image", path: b })).ssim;

/**
 * Prepares the sections, renders each section's frames with every tool, scores each against the
 * first tool, and writes a contact sheet per section with a row per frame and a column per tool.
 */
export async function stills(
  tools: readonly Tool[],
  sections: readonly SectionId[],
  frames?: readonly number[],
): Promise<void> {
  await prepare(tools, sections);
  for (const section of sections)
    await sectionStills(tools, section, frames ?? specs[section].stills);
}

async function sectionStills(
  tools: readonly Tool[],
  section: SectionId,
  frames: readonly number[],
): Promise<void> {
  const invalid = frames.filter((frame) => !(frame >= 0 && frame < specs[section].frames));
  if (invalid.length) throw new Error(`${section} has no frame ${invalid.join(", ")}.`);
  const directory = resolve(output, "stills", section);
  await mkdir(directory, { recursive: true });
  const path = (frame: number, tool: Tool) => resolve(directory, `frame-${frame}-${tool}.png`);
  const rows: Record<string, number | string>[] = [];
  for (const frame of frames) {
    const row: Record<string, number | string> = { frame };
    for (const tool of tools) {
      await adapters[tool].still(preparedDirectory(tool), section, frame, path(frame, tool));
      const [reference] = tools;
      if (reference && tool !== reference)
        row[`${tool} SSIM vs ${reference}`] = await ssim(path(frame, reference), path(frame, tool));
    }
    rows.push(row);
  }
  const inputs = frames.flatMap((frame) => tools.flatMap((tool) => ["-i", path(frame, tool)]));
  const scaled = inputs
    .filter((_, index) => index % 2)
    .map((_, index) => `[${index}]scale=640:-1[s${index}]`);
  const row = (frame: number) =>
    tools.map((_, column) => `[s${frame * tools.length + column}]`).join("") +
    (tools.length > 1 ? `hstack=${tools.length}` : "null") +
    `[r${frame}]`;
  const stacked =
    frames.map((_, index) => `[r${index}]`).join("") +
    (frames.length > 1 ? `vstack=${frames.length}` : "null");
  const sheet = resolve(directory, "sheet.png");
  await execute({
    binary: ffmpegBinary(),
    args: [
      "-v",
      "error",
      "-y",
      ...inputs,
      "-filter_complex",
      [...scaled, ...frames.map((_, index) => row(index)), stacked].join(";"),
      sheet,
    ],
  });
  console.table(rows);
  console.log(`${section}: columns ${tools.join(", ")}. Sheet: ${sheet}`);
}
