import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { encoding } from "@lumen-demos/bench-workload/adapter";
import type { Adapter } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { lumenCli, nativeCommand, stageFonts } from "@lumen-demos/tooling/native";
import demo from "./index.js";

function native(directory: string, output: string, frame?: number) {
  return nativeCommand({
    composition: resolve(directory, "composition.json"),
    output,
    fontDir: resolve(directory, "fonts"),
    mediaRoot: directory,
    ...(frame === undefined ? {} : { frame }),
    videoArgs: [
      "--encoder",
      encoding.codec,
      "--crf",
      String(encoding.crf),
      "--preset",
      encoding.preset,
    ],
  });
}

/** Lumen renders the exported composition JSON natively with the lumen CLI and its linked FFmpeg. */
export const adapter: Adapter = {
  tool: "lumen",
  async prepare(directory) {
    await mkdir(directory, { recursive: true });
    const json = JSON.stringify(demo.create().toJSON(), null, 2) + "\n";
    await writeFile(resolve(directory, "composition.json"), json);
    await stageFonts(demo.fonts, resolve(directory, "fonts"));
    await execute(native(directory, "check"));
  },
  render: (directory, output) => native(directory, output),
  async still(directory, frame, output) {
    await execute(native(directory, output, frame));
  },
  async describe() {
    const binary = lumenCli();
    return {
      binary,
      binarySha256: createHash("sha256")
        .update(await readFile(binary))
        .digest("hex"),
      version: await capture({ ...native(".", "check"), args: ["--version"] }),
      linkedLibraries: await capture({ binary: "ldd", args: [binary] })
        // Load addresses change with every process.
        .then((libraries) => libraries.replace(/ \(0x[0-9a-f]+\)/g, ""))
        .catch(() => "unavailable"),
    };
  },
};
