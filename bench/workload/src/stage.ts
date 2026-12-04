import { copyFile, mkdir } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fonts } from "@lumen-demos/fonts";
import type { MediaAsset } from "./section.js";

const workspace = fileURLToPath(new URL("../../..", import.meta.url));

/** Copies the bundled fonts into `directory`. */
export async function stageFonts(directory: string): Promise<void> {
  await mkdir(directory, { recursive: true });
  for (const { url } of fonts) {
    const path = fileURLToPath(url);
    await copyFile(path, resolve(directory, basename(path)));
  }
}

/** Copies each asset from the workspace into `directory/<file>`. */
export async function stageMedia(directory: string, assets: readonly MediaAsset[]): Promise<void> {
  await mkdir(directory, { recursive: true });
  for (const asset of assets)
    await copyFile(resolve(workspace, asset.source), resolve(directory, asset.file));
}
