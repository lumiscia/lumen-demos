import { parseArgs } from "node:util";
import { render } from "@lumiscia/lumen-cli";
import { sectionIds, sections as specs } from "@lumen-demos/bench-workload";
import { stageMedia } from "@lumen-demos/bench-workload/stage";
import { sections } from "./sections/index.js";

// `pnpm render <section>` writes the section; `--frame <n>` writes that frame as a PNG.
const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { frame: { type: "string" } },
});
const [name = "motion"] = positionals;
const section = sectionIds.find((id) => id === name);
if (section === undefined)
  throw new Error(`Unknown section ${name}; one of ${sectionIds.join(", ")}.`);
await stageMedia("output/media", specs[section].media);
const frame = values.frame === undefined ? undefined : Number(values.frame);

await render(sections[section](), {
  output: frame === undefined ? `output/${section}.mp4` : `output/${section}-${frame}.png`,
  fontDir: "../../fonts",
  mediaRoot: "output",
  encoder: "libx264",
  ...(frame === undefined ? {} : { frame }),
});
