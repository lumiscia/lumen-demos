import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { argument, demoArgument } from "../shared/arguments.js";
import { loadDemo } from "../shared/demos.js";
import { outputRoot } from "../shared/paths.js";

export async function exportComposition(id: string, destination?: string): Promise<string> {
  const demo = await loadDemo(id);
  const path = destination ?? resolve(outputRoot, id, "composition.json");
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(demo.create().toJSON(), null, 2) + "\n");
  return path;
}

if (process.argv[1]?.endsWith("/export.ts")) {
  console.log(await exportComposition(demoArgument(), argument("output")));
}
