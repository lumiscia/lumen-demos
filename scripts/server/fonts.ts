import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { fontFiles } from "../../src/shared/design/fonts.js";
import { fontRoot, outputRoot } from "../shared/paths.js";

export async function stageServerFonts(): Promise<string> {
  const root = resolve(outputRoot, "local-server");
  const directory = resolve(root, "fonts");
  await mkdir(directory, { recursive: true });
  for (const { family, file } of fontFiles) {
    await copyFile(resolve(fontRoot, file), resolve(directory, `${family}.ttf`));
  }
  return root;
}
