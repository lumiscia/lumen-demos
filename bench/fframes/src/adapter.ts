import { createHash } from "node:crypto";
import { copyFile, cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sections } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { encoding, tunedWorkers } from "@lumen-demos/bench-workload/adapter";
import type { Adapter } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { stageFonts, stageMedia } from "@lumen-demos/bench-workload/stage";
import { bakeChair } from "./chair.js";
import { effectsSource } from "./sections/effects.js";
import { motionSource, scaleSource, startupSource } from "./sections/flat.js";
import { threeSource } from "./sections/three.js";
import { typeSource } from "./sections/type.js";
import { videoSource } from "./sections/video.js";
import { str, svg } from "./source.js";

const renderer = fileURLToPath(new URL("../renderer", import.meta.url));
const binary = (directory: string) => resolve(directory, "bench-fframes");
const sources = {
  motion: motionSource,
  scale: scaleSource,
  startup: startupSource,
  effects: effectsSource,
  type: typeSource,
  video: videoSource,
  "3d": () => `{
    let image = self.three.as_ref().unwrap().image(time as f32);
    ${svg('<image href={image.href()} width="1920" height="1080"/>')}
  }`,
} satisfies Record<SectionId, () => string>;

const command = (
  directory: string,
  section: SectionId,
  lane: string,
  output: string,
  args: string[],
) => ({
  binary: binary(directory),
  args: [section, lane, output, ...args],
  cwd: directory,
});

export const adapter: Adapter = {
  tool: "fframes",
  async prepare(directory, selected) {
    const project = resolve(directory, "project");
    const target = resolve(directory, "../../fframes-target");
    await mkdir(directory, { recursive: true });
    await cp(renderer, project, { recursive: true });
    await stageFonts(resolve(directory, "assets"));
    await stageMedia(
      resolve(directory, "video"),
      selected.includes("video") ? sections.video.media : [],
    );
    if (selected.includes("3d")) {
      await stageMedia(directory, sections["3d"].media);
      await bakeChair(resolve(directory, sections["3d"].media[0]!.file));
    }
    await writeFile(resolve(project, "src/three.rs"), threeSource());
    await writeFile(
      resolve(project, "src/sections.rs"),
      `
pub const SECTIONS: &[(&str, usize)] = &[${Object.values(sections)
        .map(({ id, frames }) => `(${str(id)}, ${frames})`)
        .join(", ")}];
impl Video for Workload {
    const WIDTH: usize = 1920;
    const HEIGHT: usize = 1080;
    const FPS: usize = 30;
    fn duration(&self) -> Duration<'_> { Duration::Frames(self.frames) }
    fn audio(&self) -> AudioMap<'_> { AudioMap(None) }
    #[allow(unused_parens)]
    fn render_frame<'a>(&'a self, mut frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        let index = frame.index;
        let time = index as f64 / Self::FPS as f64;
        match self.section.as_str() {
            ${Object.entries(sources)
              .map(([id, generate]) => `${str(id)} => ${generate()},`)
              .join("\n")}
            _ => unreachable!(),
        }
    }
}
`,
    );
    await execute({
      binary: "cargo",
      args: ["build", "--release", "--locked", "--target-dir", target],
      cwd: project,
    });
    await copyFile(resolve(target, "release/bench-fframes"), binary(directory));
  },
  render(directory, section, output, { lane, tier, concurrency }) {
    return command(directory, section, lane, output, [
      ...(lane === "video" ? [encoding.codec, String(encoding.crf), encoding.preset] : []),
      ...(tier === "tuned" ? [String(tunedWorkers(concurrency))] : []),
    ]);
  },
  async still(directory, section, frame, output) {
    await execute(command(directory, section, "still", output, [String(frame)]));
  },
  async describe(directory) {
    const file = binary(directory);
    return {
      binary: file,
      binarySha256: createHash("sha256")
        .update(await readFile(file))
        .digest("hex"),
      version: await capture({ binary: file, args: ["--version"] }),
      linkedLibraries: (await capture({ binary: "ldd", args: [file] })).replace(
        / \(0x[0-9a-f]+\)/g,
        "",
      ),
    };
  },
};
