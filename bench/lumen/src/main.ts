import { parseArgs } from "node:util";
import { render } from "@lumiscia/lumen-cli";
import { sectionIds, sections as specs } from "@lumen-demos/bench-workload";
import { stageMedia } from "@lumen-demos/bench-workload/stage";
import type { SectionId } from "@lumen-demos/bench-workload";
import { sections } from "./sections/index.js";

// `pnpm render <section>` writes the section; `--frame <n>` writes that frame as a PNG.
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { frame: { type: "string" } },
});
const [section = "motion"] = positionals;
if (!sectionIds.includes(section as SectionId))
  throw new Error(`Unknown section ${section}; one of ${sectionIds.join(", ")}.`);
await stageMedia("output/media", specs[section as SectionId].media);
const frame = values.frame === undefined ? undefined : Number(values.frame);

await render(sections[section as SectionId](), {
  output: frame === undefined ? `output/${section}.mp4` : `output/${section}-${frame}.png`,
  fontDir: "../../fonts",
  mediaRoot: "output",
  encoder: "libx264",
  ...(frame === undefined ? {} : { frame }),
});
