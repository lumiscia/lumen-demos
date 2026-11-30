import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Demo } from "./index.js";

// Prints the composition JSON of the package in the working directory, for `lumen` to read from stdin.
const manifest = JSON.parse(await readFile(resolve("package.json"), "utf8")) as {
  readonly main?: string;
};
if (!manifest.main) throw new Error(`${process.cwd()}/package.json needs a "main" entry.`);
const module = (await import(pathToFileURL(resolve(manifest.main)).href)) as {
  readonly default?: Demo;
};
if (typeof module.default?.create !== "function")
  throw new Error(`${manifest.main} must default-export a Demo.`);
process.stdout.write(JSON.stringify(module.default.create().toJSON()) + "\n");
