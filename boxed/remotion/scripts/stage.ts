import { cp, mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { stageMaps } from "./maps.js";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const boxed = here("../../");
const fonts = here("../../../fonts/");
export const publicDir = here("../output/public/");

// Copies the original film's media, click sample and fonts unchanged into Remotion's public dir.
export async function stage(): Promise<void> {
  await rm(publicDir, { recursive: true, force: true });
  await mkdir(`${publicDir}fonts`, { recursive: true });
  stageMaps(publicDir);
  await cp(`${boxed}media`, `${publicDir}media`, { recursive: true });
  await cp(`${boxed}soundtrack/samples/Menu__003.wav`, `${publicDir}media/click.wav`);
  for (const font of ["Inter.ttf", "Anton.ttf", "GeistMono.ttf"]) {
    await cp(`${fonts}${font}`, `${publicDir}fonts/${font}`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await stage();
