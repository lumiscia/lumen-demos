import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { LumenComposition } from "@lumiscia/lumen-shared";
import type { Demo } from "./index.js";

/** A composition package: its directory, its `output/` directory, and its default export. */
export interface Project {
  readonly root: string;
  readonly output: string;
  readonly demo: Demo;
}

export async function loadProject(root = process.cwd()): Promise<Project> {
  const manifest = JSON.parse(await readFile(resolve(root, "package.json"), "utf8")) as {
    readonly main?: string;
  };
  if (!manifest.main) throw new Error(`${root}/package.json needs a "main" entry.`);
  const module = (await import(pathToFileURL(resolve(root, manifest.main)).href)) as {
    readonly default?: Demo;
  };
  if (typeof module.default?.create !== "function")
    throw new Error(`${manifest.main} must default-export a Demo.`);
  return { root, output: resolve(root, "output"), demo: module.default };
}

/** Builds the composition and writes its JSON, `output/composition.json` by default. */
export async function exportComposition(
  project: Project,
  path = resolve(project.output, "composition.json"),
): Promise<{ readonly path: string; readonly json: LumenComposition }> {
  const json = project.demo.create().toJSON();
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(json, null, 2) + "\n");
  return { path, json };
}
