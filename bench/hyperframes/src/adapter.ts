import { mkdtemp, readdir, readFile, rename, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { encoding, tunedWorkers } from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { sections } from "@lumen-demos/bench-workload";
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

/** HyperFrames seeks each section's paused GSAP timeline in headless Chrome and encodes with system FFmpeg. */
export const adapter: Adapter = {
  tool: "hyperframes",
  async prepare(directory, selected) {
    await execute(hyperframes(["browser", "ensure"]));
    await buildProject(directory, selected);
    for (const section of selected)
      await execute(hyperframes(["lint", resolve(directory, section)]));
  },
  render: (directory, section, output, { tier, lane, concurrency }) =>
    hyperframes([
      "render",
      resolve(directory, section),
      "--output",
      output,
      "--fps",
      String(sections[section].fps),
      ...(lane === "frames"
        ? ["--format", "png-sequence"]
        : [
            "--format",
            encoding.container,
            // `standard` is libx264 `medium` in this release; --crf replaces its rate factor.
            "--quality",
            "standard",
            "--crf",
            String(encoding.crf),
          ]),
      "--sdr",
      "--page-motion-blur",
      "off",
      ...(tier === "tuned"
        ? ["--workers", String(tunedWorkers(concurrency)), "--browser-gpu"]
        : []),
    ]),
  async still(directory, section, frame, output) {
    const shots = await mkdtemp(resolve(dirname(output), ".snapshot-"));
    const seconds = frame / sections[section].fps;
    try {
      await execute(
        hyperframes([
          "snapshot",
          resolve(directory, section),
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
    const version = async (name: string) =>
      (
        JSON.parse(
          await readFile(resolve(project, "node_modules", name, "package.json"), "utf8"),
        ) as { version: string }
      ).version;
    const browser = await capture(hyperframes(["browser", "path"]));
    return {
      packages: {
        hyperframes: await version("hyperframes"),
        gsap: await version("gsap"),
        three: await version("three"),
      },
      browser: { path: browser, version: await capture({ binary: browser, args: ["--version"] }) },
      ffmpeg: (
        await capture({ binary: process.env.BENCH_FFMPEG ?? "ffmpeg", args: ["-version"] })
      ).split("\n")[0],
    };
  },
};
