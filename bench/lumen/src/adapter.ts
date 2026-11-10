import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { encoding } from "@lumen-demos/bench-workload/adapter";
import type { Adapter } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import {
  lumenBinary,
  lumenSource,
  nativeCommand,
  nativeEnvironment,
  stageFonts,
} from "@lumen-demos/tooling/native";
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

/** Lumen renders the exported composition JSON natively with lumen-local and linked FFmpeg. */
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
    const binary = lumenBinary("lumen-local");
    const git = (...args: string[]) =>
      capture({ binary: "git", args: ["-C", lumenSource, ...args] }).catch(() => "unavailable");
    return {
      binary,
      binarySha256: createHash("sha256")
        .update(await readFile(binary))
        .digest("hex"),
      version: await capture({ ...native(".", "check"), args: ["--version"] }),
      sourceRevision: await git("rev-parse", "HEAD"),
      linkedLibraries: await capture({ binary: "ldd", args: [binary], env: nativeEnvironment() })
        // Load addresses change with every process.
        .then((libraries) => libraries.replace(/ \(0x[0-9a-f]+\)/g, ""))
        .catch(() => "unavailable"),
    };
  },
};
