import type { SectionId } from "./section.js";

export const tools = ["lumen", "remotion", "hyperframes", "fframes"] as const;
export type Tool = (typeof tools)[number];

export interface Command {
  readonly binary: string;
  readonly args: readonly string[];
  readonly env?: NodeJS.ProcessEnv;
  readonly cwd?: string;
}

/**
 * `default` runs each CLI with only the flags that fix the output target; `tuned` adds the tool's
 * own performance options at the worker count `pnpm bench tune` picked.
 */
export const tiers = ["default", "tuned"] as const;
export type Tier = (typeof tiers)[number];
/**
 * `video` encodes the H.264 target with libx264, `nvenc` on NVIDIA's hardware encoder and `vulkan`
 * through Vulkan Video; `frames` writes the least-encoded frames the tool offers.
 */
export const lanes = ["video", "nvenc", "vulkan", "frames"] as const;
export type Lane = (typeof lanes)[number];

/** Whether a lane writes an H.264 MP4. */
export const isVideo = (lane: Lane) => lane !== "frames";

/** Lanes only some tools have an encoder for; every other lane takes every tool. */
const laneTools: Partial<Record<Lane, readonly Tool[]>> = { vulkan: ["lumen"] };
export const renders = (tool: Tool, lane: Lane) => laneTools[lane]?.includes(tool) ?? true;

export interface RenderOptions {
  readonly tier: Tier;
  readonly lane: Lane;
  /** Workers in the tuned tier, for the tools in `workerTools`. */
  readonly concurrency?: number;
}

/** Tools with a worker-count option. The others have no tuned tier of their own: it equals default. */
export const workerTools: readonly Tool[] = ["remotion", "hyperframes", "fframes"];

/** The worker count a tuned render takes; the harness supplies one for every `workerTools` tool. */
export function tunedWorkers(concurrency: number | undefined): number {
  if (concurrency === undefined) throw new Error("The tuned tier needs a worker count.");
  return concurrency;
}

/** The image format of the `frames` lane in every tool, so their frames compare directly. */
export const frameFormat = "png";

/**
 * How one renderer runs the sections. Everything but `render` happens outside timing, and every
 * method reads the project `prepare` built in `directory`.
 */
export interface Adapter {
  readonly tool: Tool;
  /** Builds the project for these sections: exported JSON, a bundle or generated HTML. */
  readonly prepare: (directory: string, sections: readonly SectionId[]) => Promise<void>;
  /**
   * The timed render: one fresh renderer process writing one section to `output`, an `.mp4` path
   * in the `video` lane and an existing empty directory in the `frames` lane.
   */
  readonly render: (
    directory: string,
    section: SectionId,
    output: string,
    options: RenderOptions,
  ) => Command;
  /** Renders one frame of a section to a PNG, for checking that the renderers line up. */
  readonly still: (
    directory: string,
    section: SectionId,
    frame: number,
    output: string,
  ) => Promise<void>;
  /** Versions, binaries and browsers for the report; a change means the project is stale. */
  readonly describe: (directory: string) => Promise<Record<string, unknown>>;
}

/** The encoder target every adapter asks its renderer for in the `video` lane. */
export const encoding = {
  codec: "libx264",
  crf: 18,
  preset: "medium",
  pixelFormat: "yuv420p",
  container: "mp4",
  audio: false,
} as const;

/**
 * The hardware lanes' target. Remotion takes no constant quality with hardware encoding, so every
 * tool gets the same bitrate, and NVENC its middle preset.
 */
export const hardwareEncoding = { bitrate: "8M", nvencPreset: "p4" } as const;
