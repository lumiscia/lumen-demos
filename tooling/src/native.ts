import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { homedir } from "node:os";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { DemoFont } from "./index.js";

const workspace = fileURLToPath(new URL("../../", import.meta.url));
/** The Lumen checkout whose release binaries render natively: `LUMEN_SOURCE`, or `../lumen-oss`. */
export const lumenSource = resolve(workspace, process.env.LUMEN_SOURCE ?? "../lumen-oss");

export function lumenBinary(name: "lumen-local" | "lumen-server"): string {
  const variable = name === "lumen-local" ? "LUMEN_LOCAL_BIN" : "LUMEN_SERVER_BIN";
  const binary = process.env[variable] ?? resolve(lumenSource, "target/release", name);
  if (!existsSync(binary))
    throw new Error(`${name} missing: ${binary}. Build it in ${lumenSource} or set ${variable}.`);
  return binary;
}

/** The environment with FFmpeg's libraries from `LUMEN_FFMPEG_LIB_DIR` or `~/.local/ffmpeg/lib`. */
export function nativeEnvironment(): NodeJS.ProcessEnv {
  const candidate = process.env.LUMEN_FFMPEG_LIB_DIR ?? resolve(homedir(), ".local/ffmpeg/lib");
  if (!existsSync(candidate)) return { ...process.env };
  const libraries = [candidate, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":");
  return { ...process.env, LD_LIBRARY_PATH: libraries };
}

/** Copies the fonts into one directory for `--font-dir` / `LUMEN_FONT_DIR`, and returns it. */
export async function stageFonts(fonts: readonly DemoFont[], directory: string): Promise<string> {
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  for (const { url } of fonts) {
    const path = fileURLToPath(url);
    await copyFile(path, resolve(directory, basename(path)));
  }
  return directory;
}

export interface NativeRender {
  readonly composition: string;
  /** Where to write the render, or `"check"` to validate the composition without rendering. */
  readonly output: string | "check";
  readonly fontDir: string;
  readonly mediaRoot: string;
  /** Renders one PNG frame instead of the whole video. */
  readonly frame?: number;
  /** Extra `lumen-local` flags for video, such as `--encoder libx264 --crf 18`. */
  readonly videoArgs?: readonly string[];
}

export interface Command {
  readonly binary: string;
  readonly args: readonly string[];
  readonly env: NodeJS.ProcessEnv;
}

export function nativeCommand(render: NativeRender): Command {
  const args = [
    "--composition",
    render.composition,
    ...(render.output === "check" ? ["--check"] : ["--output", render.output]),
    "--font-dir",
    render.fontDir,
    "--media-root",
    render.mediaRoot,
  ];
  if (render.frame !== undefined) args.push("--frame", String(render.frame));
  else args.push(...(render.videoArgs ?? []));
  return { binary: lumenBinary("lumen-local"), args, env: nativeEnvironment() };
}

/** Runs a command with inherited stdio, rejecting on a nonzero exit. */
export async function run(command: Command, cwd?: string): Promise<void> {
  await new Promise<void>((done, fail) => {
    const child = spawn(command.binary, [...command.args], {
      cwd,
      env: command.env,
      stdio: "inherit",
    });
    child.once("error", fail);
    child.once("exit", (code, signal) =>
      code === 0
        ? done()
        : fail(new Error(`${basename(command.binary)} exited with ${code ?? signal}`)),
    );
  });
}

export async function renderNative(render: NativeRender): Promise<void> {
  if (render.output !== "check") await mkdir(dirname(render.output), { recursive: true });
  await run(nativeCommand(render), render.mediaRoot);
}
