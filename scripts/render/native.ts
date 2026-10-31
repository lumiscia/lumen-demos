import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { exportComposition } from "./export.js";
import { fontRoot, nativeBinary, nativeEnvironment, projectRoot } from "../shared/paths.js";

export interface NativeRenderOptions {
  readonly frame?: number;
  readonly encoder?: string;
  readonly crf?: number;
  readonly preset?: string;
}

export async function renderNative(
  id: string,
  output: string,
  options: NativeRenderOptions = {},
): Promise<void> {
  const composition = await exportComposition(id);
  await mkdir(dirname(output), { recursive: true });
  const args = [
    "--composition",
    composition,
    "--output",
    output,
    "--font-dir",
    fontRoot,
    "--media-root",
    projectRoot,
  ];
  if (options.frame !== undefined) args.push("--frame", String(options.frame));
  else
    args.push(
      "--encoder",
      options.encoder ?? "libx264",
      "--crf",
      String(options.crf ?? 18),
      "--preset",
      options.preset ?? "medium",
    );
  await new Promise<void>((resolve, reject) => {
    const child = spawn(nativeBinary(), args, {
      cwd: projectRoot,
      env: nativeEnvironment(),
      stdio: "inherit",
    });
    child.once("error", reject);
    child.once("exit", (code) =>
      code === 0 ? resolve() : reject(new Error(`lumen-local exited with ${code}`)),
    );
  });
}
