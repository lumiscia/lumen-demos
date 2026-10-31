import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, selectComposition } from "@remotion/renderer";
import { build } from "esbuild";
import demo from "../../../src/compositions/benchmark/index.js";
import { documentHtml } from "../../../benchmarks/adapters/hyperframes/document.js";
import { nativeBinary, nativeEnvironment } from "../../shared/paths.js";
import { capture, execute } from "./process.js";
import { sourceFingerprint, fileFingerprint } from "./fingerprint.js";
import {
  compositionPath,
  hyperframesProject,
  manifestPath,
  prepared,
  remotionBundle,
  root,
  toolNames,
} from "./paths.js";
import type { Tool } from "./paths.js";

export interface PreparedManifest {
  readonly sourceSha256: string;
  readonly createdAt: string;
  readonly tools: Partial<
    Record<
      Tool,
      { readonly browser?: string; readonly binary?: string; readonly binarySha256?: string }
    >
  >;
}
export const hyperframesEnvironment = (): NodeJS.ProcessEnv => ({
  ...nativeEnvironment(),
  HYPERFRAMES_NO_UPDATE_CHECK: "1",
  HYPERFRAMES_NO_TELEMETRY: "1",
  HYPERFRAMES_SKIP_SKILLS: "1",
  DO_NOT_TRACK: "1",
});

export async function prepare(tools: readonly Tool[]): Promise<void> {
  await mkdir(prepared, { recursive: true });
  const records: PreparedManifest["tools"] = {};
  for (const tool of tools) {
    console.log(`Preparing ${tool} (outside render timing)`);
    if (tool === "lumen") {
      const binary = nativeBinary();
      await capture({ binary, args: ["--help"], env: nativeEnvironment() });
      await writeFile(compositionPath, JSON.stringify(demo.create().toJSON(), null, 2) + "\n");
      records.lumen = { binary, binarySha256: await fileFingerprint(binary) };
    } else if (tool === "remotion") {
      const browser = await ensureBrowser();
      if (!("path" in browser) || !browser.path)
        throw new Error(`Remotion Chrome unavailable: ${browser.type}`);
      await rm(remotionBundle, { recursive: true, force: true });
      await bundle({
        entryPoint: resolve(root, "benchmarks/adapters/remotion/entry.ts"),
        outDir: remotionBundle,
        publicDir: resolve(root, "public"),
        symlinkPublicDir: true,
        enableCaching: false,
        webpackOverride: (config) => ({
          ...config,
          resolve: {
            ...config.resolve,
            extensionAlias: { ...config.resolve?.extensionAlias, ".js": [".ts", ".tsx", ".js"] },
          },
        }),
      });
      const composition = await selectComposition({
        serveUrl: remotionBundle,
        id: "benchmark",
        browserExecutable: browser.path,
      });
      if (
        composition.durationInFrames !== 1800 ||
        composition.fps !== 30 ||
        composition.width !== 1920 ||
        composition.height !== 1080
      )
        throw new Error("Remotion composition metadata does not match benchmark.");
      records.remotion = { browser: browser.path };
    } else {
      await execute({
        binary: resolve(root, "node_modules/.bin/hyperframes"),
        args: ["browser", "ensure"],
        env: hyperframesEnvironment(),
      });
      const browser = await capture({
        binary: resolve(root, "node_modules/.bin/hyperframes"),
        args: ["browser", "path"],
        env: hyperframesEnvironment(),
      });
      await mkdir(hyperframesProject, { recursive: true });
      await mkdir(resolve(hyperframesProject, "vendor"), { recursive: true });
      await cp(
        resolve(root, "node_modules/gsap/dist/gsap.min.js"),
        resolve(hyperframesProject, "vendor/gsap.min.js"),
      );
      await cp(resolve(root, "public/fonts"), resolve(hyperframesProject, "fonts"), {
        recursive: true,
      });
      await writeFile(resolve(hyperframesProject, "index.html"), documentHtml());
      await build({
        entryPoints: [resolve(root, "benchmarks/adapters/hyperframes/runtime.ts")],
        outfile: resolve(hyperframesProject, "runtime.js"),
        bundle: true,
        platform: "browser",
        format: "iife",
        target: "chrome120",
      });
      await execute({
        binary: resolve(root, "node_modules/.bin/hyperframes"),
        args: ["lint", hyperframesProject],
        env: hyperframesEnvironment(),
      });
      records.hyperframes = { browser };
    }
  }
  // Preserve other prepared adapters only when they were built from exactly these sources.
  const fingerprint = await sourceFingerprint();
  const previous = await readFile(manifestPath, "utf8")
    .then((data) => JSON.parse(data) as PreparedManifest)
    .catch(() => undefined);
  const manifest: PreparedManifest = {
    createdAt: new Date().toISOString(),
    sourceSha256: fingerprint,
    tools: { ...(previous?.sourceSha256 === fingerprint ? previous.tools : {}), ...records },
  };
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`Prepared: ${manifestPath}`);
}
export async function requirePreparation(tools: readonly Tool[]): Promise<PreparedManifest> {
  const manifest = await readFile(manifestPath, "utf8")
    .then((data) => JSON.parse(data) as PreparedManifest)
    .catch(() => {
      throw new Error("Benchmark not prepared. Run pnpm bench:prepare first.");
    });
  if (manifest.sourceSha256 !== (await sourceFingerprint()))
    throw new Error("Prepared workload is stale. Run pnpm bench:prepare again before timing.");
  for (const tool of tools) {
    const record = manifest.tools[tool];
    if (!record) throw new Error(`${tool} not prepared. Run pnpm bench:prepare --tool ${tool}`);
    if (record.binary && (await fileFingerprint(record.binary)) !== record.binarySha256)
      throw new Error(`${tool} binary changed; prepare again.`);
  }
  return manifest;
}
export function parseTools(value: string | undefined): readonly Tool[] {
  if (!value) return toolNames;
  if (toolNames.includes(value as Tool)) return [value as Tool];
  throw new Error(`Unknown tool ${value}; expected ${toolNames.join(", ")}`);
}
