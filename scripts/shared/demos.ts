import { existsSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { DemoDefinition } from "../../src/shared/demo.js";
import { projectRoot } from "./paths.js";

const entry = (id: string) => resolve(projectRoot, id, "index.ts");

export async function loadDemo(id: string): Promise<DemoDefinition> {
  if (!/^[a-z0-9-]+$/.test(id) || !existsSync(entry(id)))
    throw new Error("Use a demo ID from pnpm list.");
  const module = await import(pathToFileURL(entry(id)).href);
  return module.default as DemoDefinition;
}

export async function listDemos(): Promise<DemoDefinition[]> {
  const entries = await readdir(projectRoot, { withFileTypes: true });
  return Promise.all(
    entries
      .filter((item) => item.isDirectory() && existsSync(entry(item.name)))
      .map((item) => loadDemo(item.name)),
  );
}
