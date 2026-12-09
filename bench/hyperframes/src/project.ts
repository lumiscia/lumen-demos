import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { fontCss, sections as specs } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { colors } from "@lumen-demos/bench-workload/palette";
import { stageFonts, stageMedia } from "@lumen-demos/bench-workload/stage";
import { sections } from "./sections/index.js";

const here = fileURLToPath(new URL("..", import.meta.url));

/** The sections' shared paper colour, painted on the stage so PNG frames are never transparent. */
const paper = colors.paper;

function documentHtml(id: SectionId): string {
  const spec = specs[id];
  const section = sections[id];
  const size = `width:${spec.width}px;height:${spec.height}px;`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${spec.title}</title><style>${fontCss((file) => `fonts/${file}`)}html,body{margin:0;${size}overflow:hidden;background:${paper};}#root{position:relative;${size}overflow:hidden;background:${paper};}${section.css?.() ?? ""}</style></head><body><div id="root" data-composition-id="${id}" data-start="0" data-duration="${spec.seconds}" data-fps="${spec.fps}" data-width="${spec.width}" data-height="${spec.height}">${section.body()}</div><script src="vendor/gsap.min.js"></script><script src="runtime.js"></script></body></html>\n`;
}

/** Writes one HyperFrames project per section under `directory/<section>`, with fonts and media. */
export async function buildProject(
  directory: string,
  selected: readonly SectionId[],
): Promise<void> {
  await rm(directory, { recursive: true, force: true });
  for (const id of selected) {
    const project = resolve(directory, id);
    await mkdir(resolve(project, "vendor"), { recursive: true });
    await copyFile(
      resolve(here, "node_modules/gsap/dist/gsap.min.js"),
      resolve(project, "vendor/gsap.min.js"),
    );
    await stageFonts(resolve(project, "fonts"));
    await stageMedia(resolve(project, "media"), specs[id].media);
    await writeFile(resolve(project, "index.html"), documentHtml(id));
    await build({
      entryPoints: [fileURLToPath(sections[id].runtime)],
      outfile: resolve(project, "runtime.js"),
      bundle: true,
      platform: "browser",
      format: "iife",
      target: "chrome120",
      logLevel: "warning",
    });
  }
}
