import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { copyFile, mkdir, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import { basename, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { DemoFont } from "./index.js";

const workspace = fileURLToPath(new URL("../../", import.meta.url));
/** The Lumen checkout whose release `lumen-server` serves renders: `LUMEN_SOURCE`, or `../lumen-oss`. */
export const lumenSource = resolve(workspace, process.env.LUMEN_SOURCE ?? "../lumen-oss");

/** The `lumen` CLI from `@lumiscia/lumen-cli`, or `LUMEN_BIN`. */
export function lumenCli(): string {
  if (process.env.LUMEN_BIN) return process.env.LUMEN_BIN;
  const platform = `@lumiscia/lumen-cli-${process.platform}-${process.arch}`;
  const cli = createRequire(
    createRequire(import.meta.url).resolve("@lumiscia/lumen-cli/package.json"),
  );
  try {
    return cli.resolve(`${platform}/bin/lumen`);
  } catch {
    throw new Error(`${platform} is not installed; set LUMEN_BIN to a lumen binary.`);
  }
}

export function serverBinary(): string {
  const binary =
    process.env.LUMEN_SERVER_BIN ?? resolve(lumenSource, "target/release/lumen-server");
  if (!existsSync(binary))
    throw new Error(
      `lumen-server missing: ${binary}. Build it in ${lumenSource} or set LUMEN_SERVER_BIN.`,
    );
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
  /** Extra `lumen render` flags for video, such as `--encoder libx264 --crf 18`. */
  readonly videoArgs?: readonly string[];
}

export interface Command {
  readonly binary: string;
  readonly args: readonly string[];
  readonly env: NodeJS.ProcessEnv;
}

export function nativeCommand(render: NativeRender): Command {
  const shared = [
    "--font-dir",
    render.fontDir,
    "--media-root",
    render.mediaRoot,
    render.composition,
  ];
  if (render.output === "check")
    return { binary: lumenCli(), args: ["check", ...shared], env: process.env };
  const what =
    render.frame === undefined ? (render.videoArgs ?? []) : ["--frame", String(render.frame)];
  const args = ["render", "--output", render.output, ...what, ...shared];
  return { binary: lumenCli(), args, env: process.env };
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
