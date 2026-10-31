import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const outputRoot = resolve(projectRoot, "output");
export const fontRoot = resolve(projectRoot, "public/fonts");
export const lumenSource = resolve(projectRoot, process.env.LUMEN_SOURCE ?? "../lumen-oss");

export function nativeBinary(): string {
  const binary = process.env.LUMEN_LOCAL_BIN ?? resolve(lumenSource, "target/release/lumen-local");
  if (!existsSync(binary)) {
    throw new Error(
      `Native renderer missing: ${binary}. Build lumen-local in ${lumenSource} or set LUMEN_LOCAL_BIN.`,
    );
  }
  return binary;
}

export function nativeEnvironment(): NodeJS.ProcessEnv {
  const candidate = process.env.LUMEN_FFMPEG_LIB_DIR ?? resolve(homedir(), ".local/ffmpeg/lib");
  const libraries = existsSync(candidate)
    ? [candidate, process.env.LD_LIBRARY_PATH].filter(Boolean).join(":")
    : process.env.LD_LIBRARY_PATH;
  return { ...process.env, ...(libraries ? { LD_LIBRARY_PATH: libraries } : {}) };
}
