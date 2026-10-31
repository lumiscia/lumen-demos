import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { DemoDefinition } from "../../src/shared/demo.js";
import { projectRoot } from "./paths.js";

export async function loadDemo(id: string): Promise<DemoDefinition> {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Use a demo ID from pnpm list.");
  const module = await import(
    pathToFileURL(resolve(projectRoot, "src/compositions", id, "index.ts")).href
  );
  return module.default as DemoDefinition;
}

export async function listDemos(): Promise<DemoDefinition[]> {
  const entries = await readdir(resolve(projectRoot, "src/compositions"), { withFileTypes: true });
  return Promise.all(
    entries.filter((entry) => entry.isDirectory()).map((entry) => loadDemo(entry.name)),
  );
}
