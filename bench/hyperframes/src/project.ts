import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { fonts } from "@lumen-demos/fonts";
import { documentHtml } from "./document.js";

const here = fileURLToPath(new URL("..", import.meta.url));

/** Writes the HyperFrames project: the layers as HTML, a GSAP timeline that poses them, and fonts. */
export async function buildProject(directory: string): Promise<void> {
  await rm(directory, { recursive: true, force: true });
  await mkdir(resolve(directory, "vendor"), { recursive: true });
  await mkdir(resolve(directory, "fonts"), { recursive: true });
  await copyFile(
    resolve(here, "node_modules/gsap/dist/gsap.min.js"),
    resolve(directory, "vendor/gsap.min.js"),
  );
  for (const { url } of fonts) {
    const path = fileURLToPath(url);
    await copyFile(path, resolve(directory, "fonts", basename(path)));
  }
  await writeFile(resolve(directory, "index.html"), documentHtml());
  await build({
    entryPoints: [resolve(here, "src/runtime.ts")],
    outfile: resolve(directory, "runtime.js"),
    bundle: true,
    platform: "browser",
    format: "iife",
    target: "chrome120",
    logLevel: "warning",
  });
}
