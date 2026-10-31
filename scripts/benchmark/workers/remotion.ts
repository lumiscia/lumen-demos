import { appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { manifestPath, remotionBundle } from "../lib/paths.js";
import type { PreparedManifest } from "../lib/preparation.js";

const [output, encoderLog] = process.argv.slice(2);
if (!output || !encoderLog)
  throw new Error("Internal worker requires output and encoder log paths.");
const manifest = JSON.parse(await readFile(manifestPath, "utf8")) as PreparedManifest;
const browserExecutable = manifest.tools.remotion?.browser;
if (!browserExecutable) throw new Error("Remotion browser missing from preparation manifest.");
const composition = await selectComposition({
  serveUrl: remotionBundle,
  id: "benchmark",
  browserExecutable,
});
await renderMedia({
  composition,
  serveUrl: remotionBundle,
  browserExecutable,
  codec: "h264",
  outputLocation: output,
  crf: 18,
  x264Preset: "medium",
  pixelFormat: "yuv420p",
  concurrency: 1,
  imageFormat: "jpeg",
  jpegQuality: 100,
  muted: true,
  hardwareAcceleration: "disable",
  overwrite: false,
  ffmpegOverride: ({ args, type }) => {
    // Rendering is still timed; this preserves the actual encoder invocation for audit.
    appendFileSync(encoderLog, JSON.stringify({ type, args }) + "\n");
    return args;
  },
});
