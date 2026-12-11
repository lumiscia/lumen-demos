import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

/** The parsed file, or undefined when it cannot be read. */
export const readJson = <T>(path: string): Promise<T | undefined> =>
  readFile(path, "utf8").then(
    (data) => JSON.parse(data) as T,
    () => undefined,
  );

export async function writeJson(path: string, value: unknown): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(value, null, 2) + "\n");
}
