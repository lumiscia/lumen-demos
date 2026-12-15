import { readFile } from "node:fs/promises";
import { arch, cpus, platform, release, totalmem } from "node:os";
import { capture } from "@lumen-demos/bench-workload/process";
import { workspace } from "./paths.js";
import { ffprobeBinary } from "./probe.js";
import type { PreparedManifest } from "./preparation.js";

const optional = (binary: string, args: string[]) =>
  capture({ binary, args }).catch((error: unknown) => ({ unavailable: String(error) }));

/** The machine and renderers a session ran on. GPU inventory does not prove the adapter used. */
export async function machineMetadata(manifest: PreparedManifest) {
  return {
    recordedAt: new Date().toISOString(),
    demos: {
      // A container built without .git passes its revision in BENCH_SOURCE_REVISION.
      sourceRevision:
        process.env.BENCH_SOURCE_REVISION ||
        (await optional("git", ["-C", workspace, "rev-parse", "HEAD"])),
      sourceChanges: await optional("git", ["-C", workspace, "status", "--porcelain"]),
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
    versions: {
      node: process.version,
      pnpm: await optional("pnpm", ["--version"]),
      ffprobe: await optional(ffprobeBinary(), ["-version"]),
    },
    renderers: Object.fromEntries(
      Object.entries(manifest.tools).map(([tool, record]) => [tool, record.renderer]),
    ),
    rendererEnvironment: Object.fromEntries(
      [
        "WGPU_BACKEND",
        "WGPU_ADAPTER_NAME",
        "VK_ICD_FILENAMES",
        "MESA_VK_DEVICE_SELECT",
        "DISPLAY",
        "WAYLAND_DISPLAY",
        "LUMEN_BIN",
        "BENCH_REMOTION_GL",
        "BENCH_FFMPEG",
        "BENCH_FFPROBE",
      ].map((name) => [name, process.env[name] ?? null]),
    ),
  };
}
