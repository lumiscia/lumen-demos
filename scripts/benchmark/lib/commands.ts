import { resolve } from "node:path";
import { nativeEnvironment } from "../../shared/paths.js";
import { compositionPath, hyperframesProject, root } from "./paths.js";
import type { Tool } from "./paths.js";
import type { Command } from "./process.js";
import { hyperframesEnvironment } from "./preparation.js";
import type { PreparedManifest } from "./preparation.js";

export function rendererCommand(
  tool: Tool,
  output: string,
  encoderLog: string,
  cacheRoot: string,
  manifest: PreparedManifest,
): Command {
  const cache = { XDG_CACHE_HOME: resolve(cacheRoot, "xdg"), TMPDIR: resolve(cacheRoot, "tmp") };
  if (tool === "lumen") {
    const binary = manifest.tools.lumen?.binary;
    if (!binary) throw new Error("Prepared Lumen binary missing.");
    return {
      binary,
      args: [
        "--composition",
        compositionPath,
        "--output",
        output,
        "--font-dir",
        resolve(root, "public/fonts"),
        "--media-root",
        root,
        "--encoder",
        "libx264",
        "--crf",
        "18",
        "--preset",
        "medium",
      ],
      env: { ...nativeEnvironment(), ...cache },
    };
  }
  if (tool === "remotion") {
    return {
      binary: process.execPath,
      args: [
        "--import",
        "tsx",
        resolve(root, "scripts/benchmark/workers/remotion.ts"),
        output,
        encoderLog,
      ],
      env: { ...process.env, ...cache },
    };
  }
  const browser = manifest.tools.hyperframes?.browser;
  if (!browser) throw new Error("Prepared HyperFrames browser missing.");
  return {
    binary: resolve(root, "node_modules/.bin/hyperframes"),
    args: [
      "render",
      hyperframesProject,
      "--output",
      output,
      "--format",
      "mp4",
      "--fps",
      "30",
      "--quality",
      "standard",
      "--crf",
      "18",
      "--workers",
      "1",
      "--sdr",
      "--page-motion-blur",
      "off",
    ],
    env: {
      ...hyperframesEnvironment(),
      ...cache,
      HYPERFRAMES_BROWSER_PATH: browser,
      ...(process.env.BENCH_FFMPEG ? { HYPERFRAMES_FFMPEG_PATH: process.env.BENCH_FFMPEG } : {}),
      ...(process.env.BENCH_FFPROBE ? { HYPERFRAMES_FFPROBE_PATH: process.env.BENCH_FFPROBE } : {}),
    },
  };
}
