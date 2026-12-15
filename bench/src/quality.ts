import { access, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { isVideo, lanes, tiers } from "@lumen-demos/bench-workload/adapter";
import type { Lane, Tier, Tool } from "@lumen-demos/bench-workload/adapter";
import { capture } from "@lumen-demos/bench-workload/process";
import { readJson, writeJson } from "./json.js";
import { output } from "./paths.js";
import { writeReport } from "./report.js";
import type { RunRecord } from "./results.js";
import { ffmpegBinary, similarity } from "./similarity.js";
import type { Footage, Similarity } from "./similarity.js";

export interface QualityEntry extends Similarity {
  readonly section: SectionId;
  readonly tool: Tool;
  readonly tier: Tier;
  /** `encode`: a video lane's MP4 against the tool's own frames. `parity`: its frames against Lumen's. */
  readonly kind: "encode" | "parity";
  /** The lane whose output was compared. */
  readonly compared: Lane;
  readonly against: string;
}

export interface QualityFile {
  readonly everyNth: number;
  readonly ffmpeg: string;
  readonly entries: readonly QualityEntry[];
}

async function latestSession(): Promise<string> {
  const runs = resolve(output, "runs");
  const names = (await readdir(runs).catch(() => [])).sort().reverse();
  for (const name of names)
    if (
      await access(resolve(runs, name, "results.json")).then(
        () => true,
        () => false,
      )
    )
      return resolve(runs, name);
  throw new Error(`No benchmark session under ${runs}. Run pnpm bench run first.`);
}

/**
 * Untimed quality pass over a session's retained outputs: each tool's video against its own
 * lossless frames, and each tool's frames against Lumen's.
 */
export async function quality(
  tools: readonly Tool[],
  sections: readonly SectionId[],
  config: { readonly session?: string; readonly every: number },
): Promise<void> {
  const sessionRoot = config.session
    ? resolve(output, "runs", config.session)
    : await latestSession();
  const results = await readJson<{ runs: RunRecord[] }>(resolve(sessionRoot, "results.json"));
  if (!results) throw new Error(`No results.json in ${sessionRoot}.`);
  const { runs } = results;
  const first = (section: SectionId, tool: Tool, tier: Tier, lane: RunRecord["lane"]) =>
    runs.find(
      (run) =>
        run.status === "verified" &&
        run.outputRetained &&
        run.section === section &&
        run.tool === tool &&
        run.tier === tier &&
        run.lane === lane,
    )?.output;
  const entries: QualityEntry[] = [];
  const compare = async (
    section: SectionId,
    tool: Tool,
    tier: Tier,
    kind: QualityEntry["kind"],
    compared: Lane,
    a: Footage,
    b: Footage,
    against: string,
  ) => {
    const result = await similarity(a, b, { every: config.every, fps: specs[section].fps });
    entries.push({
      section,
      tool,
      tier,
      kind,
      compared,
      against,
      ...result,
    });
    console.log(
      `${section} ${tool} ${tier} ${compared} ${kind}: SSIM ${result.ssim.toFixed(4)}, PSNR ${result.psnr === "inf" ? "inf" : result.psnr.toFixed(1)} dB over ${result.comparedFrames} frames (${against})`,
    );
  };
  for (const section of sections)
    for (const tool of tools)
      for (const tier of tiers) {
        const frames = first(section, tool, tier, "frames");
        for (const lane of lanes.filter(isVideo)) {
          const video = first(section, tool, tier, lane);
          if (video && frames)
            await compare(
              section,
              tool,
              tier,
              "encode",
              lane,
              { kind: "video", path: video },
              { kind: "frames", directory: frames },
              `${tool}'s own frames`,
            );
        }
        // Lumen's tuned tier is its default, so its frames are the reference for every tier.
        const lumen =
          first(section, "lumen", tier, "frames") ?? first(section, "lumen", "default", "frames");
        if (frames && lumen && tool !== "lumen")
          await compare(
            section,
            tool,
            tier,
            "parity",
            "frames",
            { kind: "frames", directory: frames },
            { kind: "frames", directory: lumen },
            "Lumen's frames",
          );
      }
  if (!entries.length)
    throw new Error(
      "Nothing to compare: the session needs retained video and frames lanes for these tools and sections.",
    );
  const file: QualityFile = {
    everyNth: config.every,
    ffmpeg: (await capture({ binary: ffmpegBinary(), args: ["-version"] })).split("\n")[0]!,
    entries,
  };
  await writeJson(resolve(sessionRoot, "quality.json"), file);
  console.log(await writeReport(sessionRoot));
  console.log(
    `Quality: ${resolve(sessionRoot, "quality.json")}\nReport: ${resolve(sessionRoot, "report.md")}`,
  );
}
