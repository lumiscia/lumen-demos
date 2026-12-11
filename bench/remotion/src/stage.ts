import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { sectionIds, sections } from "@lumen-demos/bench-workload";
import { stageFonts, stageMedia } from "@lumen-demos/bench-workload/stage";

/** Writes the public directory every composition reads with `staticFile`: fonts and media. */
export async function stagePublic(directory: string): Promise<void> {
  await rm(directory, { recursive: true, force: true });
  await stageFonts(resolve(directory, "fonts"));
  await stageMedia(
    resolve(directory, "media"),
    sectionIds.flatMap((id) => sections[id].media),
  );
}
