import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { resolve, relative } from "node:path";
import { root } from "./paths.js";

async function files(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map(async (entry) =>
        entry.isDirectory()
          ? files(resolve(directory, entry.name))
          : [resolve(directory, entry.name)],
      ),
    )
  ).flat();
}
export async function sourceFingerprint(): Promise<string> {
  const paths = [
    resolve(root, "package.json"),
    resolve(root, "pnpm-lock.yaml"),
    ...(
      await Promise.all(
        [
          "benchmarks",
          "src/compositions/benchmark",
          "src/shared",
          "scripts/benchmark",
          "public/fonts",
        ].map((directory) => files(resolve(root, directory))),
      )
    ).flat(),
  ];
  const hash = createHash("sha256");
  for (const path of paths.sort()) {
    hash.update(relative(root, path));
    hash.update(await readFile(path));
  }
  return hash.digest("hex");
}
export async function fileFingerprint(path: string): Promise<string> {
  return createHash("sha256")
    .update(await readFile(path))
    .digest("hex");
}
