import { readFile } from "node:fs/promises";
import { fonts } from "@lumen-demos/fonts";

/** The bundled fonts by family, which the film measures its type with. */
export const fontBytes: ReadonlyMap<string, Uint8Array> = new Map(
  await Promise.all(fonts.map(async ({ family, url }) => [family, await readFile(url)] as const)),
);
