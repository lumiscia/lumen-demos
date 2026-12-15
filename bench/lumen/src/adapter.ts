import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { sections as specs } from "@lumen-demos/bench-workload";
import { encoding, frameFormat, hardwareEncoding } from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command, Lane } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { stageFonts, stageMedia } from "@lumen-demos/bench-workload/stage";
import { sections } from "./sections/index.js";

/** The `lumen` binary that `@lumiscia/lumen-cli` installed for this platform, or `LUMEN_BIN`. */
function lumenBinary(): string {
  if (process.env.LUMEN_BIN) return process.env.LUMEN_BIN;
  const cli = createRequire(createRequire(import.meta.url).resolve("@lumiscia/lumen-cli"));
  return cli.resolve(`@lumiscia/lumen-cli-${process.platform}-${process.arch}/bin/lumen`);
}

/** `lumen <verb>` on one prepared section, with the project's fonts and media. */
function lumen(directory: string, verb: string, section: string, args: readonly string[]): Command {
  return {
    binary: lumenBinary(),
    args: [
      verb,
      ...args,
      "--font-dir",
      resolve(directory, "fonts"),
      "--media-root",
      directory,
      resolve(directory, `${section}.json`),
    ],
  };
}

/** The pinned encoder and its settings in each video lane. */
const encoders: Record<Exclude<Lane, "frames">, readonly string[]> = {
  video: ["--encoder", encoding.codec, "--crf", String(encoding.crf), "--preset", encoding.preset],
  nvenc: [
    "--encoder",
    "h264_nvenc",
    "--bitrate",
    hardwareEncoding.bitrate,
    "--preset",
    hardwareEncoding.nvencPreset,
  ],
  vulkan: ["--encoder", "h264_vulkan", "--bitrate", hardwareEncoding.bitrate],
};

/** Lumen renders each section's exported composition JSON natively with the lumen CLI. */
export const adapter: Adapter = {
  tool: "lumen",
  async prepare(directory, selected) {
    await rm(directory, { recursive: true, force: true });
    await mkdir(directory, { recursive: true });
    await stageFonts(resolve(directory, "fonts"));
    await stageMedia(
      resolve(directory, "media"),
      selected.flatMap((section) => specs[section].media),
    );
    for (const section of selected) {
      const json = JSON.stringify(sections[section]().toJSON(), null, 2) + "\n";
      await writeFile(resolve(directory, `${section}.json`), json);
      await execute(lumen(directory, "check", section, []));
    }
  },
  // Lumen has no worker or GL option, so its tuned tier is its default.
  render: (directory, section, output, { lane }) =>
    lumen(
      directory,
      "render",
      section,
      lane === "frames"
        ? ["-o", resolve(output, `%d.${frameFormat}`)]
        : ["-o", output, ...encoders[lane]],
    ),
  async still(directory, section, frame, output) {
    await execute(lumen(directory, "render", section, ["-o", output, "--frame", String(frame)]));
  },
  async describe() {
    const binary = lumenBinary();
    return {
      binary,
      binarySha256: createHash("sha256")
        .update(await readFile(binary))
        .digest("hex"),
      version: await capture({ binary, args: ["--version"] }),
      linkedLibraries: await capture({ binary: "ldd", args: [binary] })
        // Load addresses change with every process.
        .then((libraries) => libraries.replace(/ \(0x[0-9a-f]+\)/g, ""))
        .catch(() => "unavailable"),
    };
  },
};
