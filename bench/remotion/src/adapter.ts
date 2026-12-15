import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  encoding,
  frameFormat,
  hardwareEncoding,
  tunedWorkers,
} from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command, Lane } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { stagePublic } from "./stage.js";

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

/**
 * The tuned tier's `--gl`: `BENCH_REMOTION_GL` if set, else `angle-egl` with the NVIDIA driver, the
 * only backend that reaches its GPU from Chrome 158 (`angle` gets no WebGL there), else `angle`.
 */
const remotionGl = () =>
  process.env.BENCH_REMOTION_GL ??
  (existsSync("/proc/driver/nvidia/version") ? "angle-egl" : "angle");

/** The output flags of each lane. Hardware acceleration takes no CRF or x264 preset. */
function target(lane: Lane): readonly string[] {
  const video = [`--pixel-format=${encoding.pixelFormat}`, "--muted"];
  switch (lane) {
    case "frames":
      return ["--sequence", `--image-format=${frameFormat}`];
    case "video":
      return [
        "--codec=h264",
        `--crf=${encoding.crf}`,
        `--x264-preset=${encoding.preset}`,
        ...video,
      ];
    case "nvenc":
      return [
        "--codec=h264",
        "--hardware-acceleration=required",
        `--video-bitrate=${hardwareEncoding.bitrate}`,
        ...video,
      ];
    case "vulkan":
      throw new Error("Remotion has no Vulkan Video encoder.");
  }
}

/** Remotion renders each section's composition from one bundle with its CLI and bundled FFmpeg. */
export const adapter: Adapter = {
  tool: "remotion",
  // The bundle always holds every section; Remotion picks one composition per render.
  async prepare(directory) {
    const publicDirectory = `${directory}.public`;
    await stagePublic(publicDirectory);
    await execute(remotion(["browser", "ensure"]));
    await execute(
      remotion([
        "bundle",
        "src/index.ts",
        "--out-dir",
        directory,
        "--public-dir",
        publicDirectory,
        "--bundle-cache=false",
      ]),
    );
  },
  render: (directory, section, output, { tier, lane, concurrency }) =>
    remotion([
      "render",
      directory,
      section,
      output,
      ...target(lane),
      // The default --gl is software; the tuned tier asks for the backend that reaches the GPU.
      ...(tier === "tuned"
        ? [`--concurrency=${tunedWorkers(concurrency)}`, `--gl=${remotionGl()}`]
        : []),
    ]),
  async still(directory, section, frame, output) {
    await execute(
      remotion([
        "still",
        directory,
        section,
        output,
        `--frame=${frame}`,
        `--image-format=${frameFormat}`,
      ]),
    );
  },
  async describe() {
    const ensured = await capture(remotion(["browser", "ensure"]));
    const browser = ensured.match(/browser at (\S+)/)?.[1];
    return {
      packages: {
        remotion: await version("remotion"),
        "@remotion/cli": await version("@remotion/cli"),
        "@remotion/three": await version("@remotion/three"),
        "@react-three/fiber": await version("@react-three/fiber"),
        three: await version("three"),
        react: await version("react"),
      },
      browser: browser
        ? { path: browser, version: await capture({ binary: browser, args: ["--version"] }) }
        : ensured,
      ffmpeg: (await capture(remotion(["ffmpeg", "-version"]))).split("\n")[0],
    };
  },
};
