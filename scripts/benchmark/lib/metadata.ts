import { RenderInternals } from "@remotion/renderer";
import { arch, cpus, platform, release, totalmem } from "node:os";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { lumenSource, nativeEnvironment } from "@lumen-demos/tooling/native";
import { capture } from "./process.js";
import { root } from "./paths.js";
import { ffprobeBinary } from "./probe.js";
import type { PreparedManifest } from "./preparation.js";
const optional = async (binary: string, args: string[], env = nativeEnvironment()) =>
  capture({ binary, args, env }).catch((error: unknown) => ({ unavailable: String(error) }));
export async function machineMetadata(manifest: PreparedManifest) {
  const names = [
    "@lumiscia/lumen-shared",
    "@lumiscia/lumen-types",
    "@remotion/renderer",
    "@remotion/bundler",
    "remotion",
    "hyperframes",
    "gsap",
    "react",
    "tsx",
    "typescript",
  ];
  const versions = Object.fromEntries(
    await Promise.all(
      names.map(async (name) => {
        const path = resolve(root, "node_modules", name, "package.json");
        return [name, (JSON.parse(await readFile(path, "utf8")) as { version: string }).version];
      }),
    ),
  );
  const browsers = Object.fromEntries(
    await Promise.all(
      Object.entries(manifest.tools).map(async ([tool, record]) => [
        tool,
        record.browser
          ? { path: record.browser, version: await optional(record.browser, ["--version"]) }
          : null,
      ]),
    ),
  );
  return {
    recordedAt: new Date().toISOString(),
    demos: {
      sourceRevision: await optional("git", ["-C", root, "rev-parse", "HEAD"]),
      sourceChanges: await optional("git", ["-C", root, "status", "--porcelain"]),
    },
    os: {
      platform: platform(),
      release: release(),
      arch: arch(),
      distribution: await readFile("/etc/os-release", "utf8").catch(() => "unavailable"),
    },
    cpu: { model: cpus()[0]?.model, logicalCores: cpus().length },
    memoryBytes: totalmem(),
    gpu: {
      pci: await optional("lspci", ["-nn"]),
      nvidia: await optional("nvidia-smi", [
        "--query-gpu=name,driver_version,memory.total",
        "--format=csv,noheader",
      ]),
      vulkan: await optional("vulkaninfo", ["--summary"]),
    },
    remotionFfmpeg: {
      path: RenderInternals.getExecutablePath({
        type: "ffmpeg",
        indent: false,
        logLevel: "error",
        binariesDirectory: null,
      }),
      version: await optional(
        RenderInternals.getExecutablePath({
          type: "ffmpeg",
          indent: false,
          logLevel: "error",
          binariesDirectory: null,
        }),
        ["-version"],
        process.env,
      ),
    },
    versions: {
      node: process.version,
      pnpm: await optional("pnpm", ["--version"]),
      packages: versions,
      ffmpeg: await optional(process.env.BENCH_FFMPEG ?? "ffmpeg", ["-version"]),
      ffprobe: await optional(ffprobeBinary(), ["-version"]),
      browsers,
    },
    lumen: {
      preparedBinary: manifest.tools.lumen,
      sourceRevision: await capture({
        binary: "git",
        args: ["-C", lumenSource, "rev-parse", "HEAD"],
      }).catch(() => "unavailable"),
      sourceChanges: await capture({
        binary: "git",
        args: ["-C", lumenSource, "status", "--porcelain"],
      }).catch(() => "unavailable"),
      linkedLibraries: manifest.tools.lumen?.binary
        ? await optional("ldd", [manifest.tools.lumen.binary])
        : null,
    },
    rendererEnvironment: Object.fromEntries(
      [
        "WGPU_BACKEND",
        "WGPU_ADAPTER_NAME",
        "VK_ICD_FILENAMES",
        "MESA_VK_DEVICE_SELECT",
        "DISPLAY",
        "WAYLAND_DISPLAY",
        "LUMEN_LOCAL_BIN",
        "LUMEN_FFMPEG_LIB_DIR",
      ].map((name) => [name, process.env[name] ?? null]),
    ),
    root: resolve(root),
  };
}
