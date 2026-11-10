import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { Tool } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { adapters, output, preparedDirectory } from "./paths.js";
import { requirePreparation } from "./preparation.js";

const ffmpeg = () => process.env.BENCH_FFMPEG ?? "ffmpeg";

/** Mean SSIM of `b` against `a`; 1 is identical. */
async function ssim(a: string, b: string): Promise<number> {
  const stats = await capture({
    binary: ffmpeg(),
    args: ["-v", "error", "-i", a, "-i", b, "-lavfi", "ssim=stats_file=-", "-f", "null", "-"],
  });
  return Number(stats.match(/All:([\d.]+)/)?.[1]);
}

/**
 * Renders the same frames with every tool, scores each against the first tool, and writes one
 * contact sheet with a row per frame and a column per tool, for checking that the renders line up.
 */
export async function stills(tools: readonly Tool[], frames: readonly number[]): Promise<void> {
  await requirePreparation(tools);
  const directory = resolve(output, "stills");
  await mkdir(directory, { recursive: true });
  const path = (frame: number, tool: Tool) => resolve(directory, `frame-${frame}-${tool}.png`);
  const rows: Record<string, number | string>[] = [];
  for (const frame of frames) {
    const row: Record<string, number | string> = { frame };
    for (const tool of tools) {
      await adapters[tool].still(preparedDirectory(tool), frame, path(frame, tool));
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
    binary: ffmpeg(),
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
  console.log(`Columns: ${tools.join(", ")}. Sheet: ${sheet}`);
}
