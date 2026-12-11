import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import { execute } from "@lumen-demos/bench-workload/process";
import { adapterFor, output, preparedDirectory } from "./paths.js";
import { prepare } from "./preparation.js";
import { ffmpegBinary, similarity } from "./similarity.js";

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
  const [reference] = tools;
  const rows: Record<string, number>[] = [];
  for (const frame of frames) {
    const row: Record<string, number> = { frame };
    for (const tool of tools) {
      const adapter = await adapterFor(tool);
      await adapter.still(preparedDirectory(tool), section, frame, path(frame, tool));
      if (reference && tool !== reference)
        row[`${tool} SSIM vs ${reference}`] = (
          await similarity(
            { kind: "image", path: path(frame, reference) },
            { kind: "image", path: path(frame, tool) },
          )
        ).ssim;
    }
    rows.push(row);
  }
  // Inputs run frame by frame, tool by tool: input `i` is row `i / tools`, column `i % tools`.
  const inputs = frames.flatMap((frame) => tools.map((tool) => path(frame, tool)));
  const stack = (filter: string, labels: string[]) =>
    labels.join("") + (labels.length > 1 ? `${filter}=${labels.length}` : "null");
  const graph = [
    ...inputs.map((_, index) => `[${index}]scale=640:-1[s${index}]`),
    ...frames.map(
      (_, row) =>
        stack(
          "hstack",
          tools.map((_, column) => `[s${row * tools.length + column}]`),
        ) + `[r${row}]`,
    ),
    stack(
      "vstack",
      frames.map((_, row) => `[r${row}]`),
    ),
  ];
  const sheet = resolve(directory, "sheet.png");
  await execute({
    binary: ffmpegBinary(),
    args: [
      "-v",
      "error",
      "-y",
      ...inputs.flatMap((input) => ["-i", input]),
      "-filter_complex",
      graph.join(";"),
      sheet,
    ],
  });
  console.table(rows);
  console.log(`${section}: columns ${tools.join(", ")}. Sheet: ${sheet}`);
}
