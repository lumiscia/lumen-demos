import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { encoding } from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import demo from "./index.js";

/** The `lumen` binary that `@lumiscia/lumen-cli` installed for this platform, or `LUMEN_BIN`. */
function lumenBinary(): string {
  if (process.env.LUMEN_BIN) return process.env.LUMEN_BIN;
  const cli = createRequire(createRequire(import.meta.url).resolve("@lumiscia/lumen-cli"));
  return cli.resolve(`@lumiscia/lumen-cli-${process.platform}-${process.arch}/bin/lumen`);
}

function native(directory: string, output: string, frame?: number): Command {
  const shared = ["--font-dir", resolve(directory, "fonts"), "--media-root", directory];
  const composition = resolve(directory, "composition.json");
  if (output === "check") return { binary: lumenBinary(), args: ["check", ...shared, composition] };
  const what =
    frame === undefined
      ? ["--encoder", encoding.codec, "--crf", String(encoding.crf), "--preset", encoding.preset]
      : ["--frame", String(frame)];
  return { binary: lumenBinary(), args: ["render", "-o", output, ...what, ...shared, composition] };
}

/** Copies the demo's fonts into `directory`, so the prepared project holds everything it reads. */
async function stageFonts(directory: string): Promise<void> {
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  for (const { url } of demo.fonts) {
    const path = fileURLToPath(url);
    await copyFile(path, resolve(directory, basename(path)));
  }
}

/** Lumen renders the exported composition JSON natively with the lumen CLI and its linked FFmpeg. */
export const adapter: Adapter = {
  tool: "lumen",
  async prepare(directory) {
    await mkdir(directory, { recursive: true });
    const json = JSON.stringify(demo.create().toJSON(), null, 2) + "\n";
    await writeFile(resolve(directory, "composition.json"), json);
    await stageFonts(resolve(directory, "fonts"));
    await execute(native(directory, "check"));
  },
  render: (directory, output) => native(directory, output),
  async still(directory, frame, output) {
    await execute(native(directory, output, frame));
  },
  async describe() {
    const binary = lumenBinary();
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
