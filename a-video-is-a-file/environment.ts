import { fontFiles } from "../src/shared/design/fonts.js";
import { AUDIO } from "./track.js";

// The film reads two things from outside itself, and how depends on where it is built: the
// gallery fetches them and the render scripts read the disk.
const browser = typeof window !== "undefined";
// A specifier the bundler can't see, since the browser never asks for it.
const disk = "node:fs/promises";
const fs = browser
  ? undefined
  : ((await import(/* @vite-ignore */ disk)) as typeof import("node:fs/promises"));
const root = new URL("../", import.meta.url);

async function font(file: string): Promise<Uint8Array> {
  if (fs !== undefined) {
    return fs.readFile(new URL(`public/fonts/${file}`, root));
  }
  const response = await fetch(`/fonts/${file}`);
  if (!response.ok) {
    throw new Error(`Could not load font ${file}: ${response.status}`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

/** The bundled fonts by family, which the film measures its type with. */
export const fontBytes: ReadonlyMap<string, Uint8Array> = new Map(
  await Promise.all(fontFiles.map(async ({ family, file }) => [family, await font(file)] as const)),
);

/** Whether the music is on disk. Without it the film is silent, as it always is in the gallery. */
export const hasTrack: boolean =
  fs !== undefined &&
  (await fs.access(new URL(AUDIO, root)).then(
    () => true,
    () => false,
  ));
