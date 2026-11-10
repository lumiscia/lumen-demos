import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { bench, workspace } from "./paths.js";

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .filter((entry) => entry.name !== "node_modules" && entry.name !== "output")
      .map((entry) => {
        const path = resolve(directory, entry.name);
        return entry.isDirectory() ? files(path) : [path];
      }),
  );
  return nested.flat();
}

/** Hashes everything a prepared project is built from, so stale preparations are refused. */
export async function sourceFingerprint(): Promise<string> {
  const paths = [
    resolve(workspace, "pnpm-lock.yaml"),
    ...(await files(bench)),
    ...(await files(resolve(workspace, "fonts"))),
    ...(await files(resolve(workspace, "tooling/src"))),
  ].sort();
  const hash = createHash("sha256");
  for (const path of paths) hash.update(relative(workspace, path)).update(await readFile(path));
  return hash.digest("hex");
}
