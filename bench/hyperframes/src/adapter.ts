import { mkdtemp, readdir, readFile, rename, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { encoding } from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { video } from "@lumen-demos/bench-workload";
import { buildProject } from "./project.js";

const project = fileURLToPath(new URL("..", import.meta.url));
const hyperframes = (args: readonly string[]): Command => ({
  binary: resolve(project, "node_modules/.bin/hyperframes"),
  args,
  cwd: project,
  env: {
    ...process.env,
    HYPERFRAMES_NO_UPDATE_CHECK: "1",
    HYPERFRAMES_NO_TELEMETRY: "1",
    HYPERFRAMES_SKIP_SKILLS: "1",
    DO_NOT_TRACK: "1",
    ...(process.env.BENCH_FFMPEG ? { HYPERFRAMES_FFMPEG_PATH: process.env.BENCH_FFMPEG } : {}),
    ...(process.env.BENCH_FFPROBE ? { HYPERFRAMES_FFPROBE_PATH: process.env.BENCH_FFPROBE } : {}),
  },
});

/** HyperFrames seeks a paused GSAP timeline in headless Chrome and encodes with system FFmpeg. */
export const adapter: Adapter = {
  tool: "hyperframes",
  async prepare(directory) {
    await execute(hyperframes(["browser", "ensure"]));
    await buildProject(directory);
    await execute(hyperframes(["lint", directory]));
  },
  render: (directory, output) =>
    hyperframes([
      "render",
      directory,
      "--output",
      output,
      "--format",
      encoding.container,
      "--fps",
      String(video.fps),
      // `standard` is libx264 `medium` in this release; --crf replaces its rate factor.
      "--quality",
      "standard",
      "--crf",
      String(encoding.crf),
      "--workers",
      "1",
      "--sdr",
      "--page-motion-blur",
      "off",
    ]),
  async still(directory, frame, output) {
    const shots = await mkdtemp(resolve(dirname(output), ".snapshot-"));
    const seconds = frame / video.fps;
    try {
      await execute(
        hyperframes([
          "snapshot",
          directory,
          "--at",
          String(seconds),
          "--no-end",
          "--keep",
          "--output",
          shots,
        ]),
      );
      const [still] = (await readdir(shots)).filter((file) => file.endsWith(".png"));
      if (!still) throw new Error(`hyperframes snapshot wrote no PNG for frame ${frame}.`);
      await rename(resolve(shots, still), output);
    } finally {
      await rm(shots, { recursive: true, force: true });
    }
  },
  async describe() {
    const manifest = resolve(project, "node_modules/hyperframes/package.json");
    return {
      packages: {
        hyperframes: (JSON.parse(await readFile(manifest, "utf8")) as { version: string }).version,
      },
      browser: await capture(hyperframes(["browser", "path"])),
      ffmpeg: (
        await capture({ binary: process.env.BENCH_FFMPEG ?? "ffmpeg", args: ["-version"] })
      ).split("\n")[0],
    };
  },
};
