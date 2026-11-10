import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { encoding } from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";

const project = fileURLToPath(new URL("..", import.meta.url));
const remotion = (args: readonly string[]): Command => ({
  binary: resolve(project, "node_modules/.bin/remotion"),
  args,
  cwd: project,
});
const version = async (name: string) =>
  (
    JSON.parse(await readFile(resolve(project, "node_modules", name, "package.json"), "utf8")) as {
      version: string;
    }
  ).version;

/** Remotion renders the bundled React composition with its own CLI and bundled FFmpeg. */
export const adapter: Adapter = {
  tool: "remotion",
  async prepare(directory) {
    await execute(remotion(["browser", "ensure"]));
    await execute(remotion(["bundle", "src/index.ts", "--out-dir", directory]));
  },
  render: (directory, output) =>
    remotion([
      "render",
      directory,
      "benchmark",
      output,
      "--codec=h264",
      `--crf=${encoding.crf}`,
      `--x264-preset=${encoding.preset}`,
      `--pixel-format=${encoding.pixelFormat}`,
      "--muted",
      "--concurrency=1",
      "--image-format=jpeg",
      "--jpeg-quality=100",
      "--hardware-acceleration=disable",
    ]),
  async still(directory, frame, output) {
    await execute(
      remotion(["still", directory, "benchmark", output, `--frame=${frame}`, "--image-format=png"]),
    );
  },
  async describe() {
    return {
      packages: {
        remotion: await version("remotion"),
        "@remotion/cli": await version("@remotion/cli"),
        react: await version("react"),
      },
      ffmpeg: (await capture(remotion(["ffmpeg", "-version"]))).split("\n")[0],
    };
  },
};
