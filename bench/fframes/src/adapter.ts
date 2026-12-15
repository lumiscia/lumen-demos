import { createHash } from "node:crypto";
import { copyFile, cp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { sections } from "@lumen-demos/bench-workload";
import type { SectionId } from "@lumen-demos/bench-workload";
import { encoding, hardwareEncoding, tunedWorkers } from "@lumen-demos/bench-workload/adapter";
import type { Adapter, Command, Lane } from "@lumen-demos/bench-workload/adapter";
import { capture, execute } from "@lumen-demos/bench-workload/process";
import { stageFonts, stageMedia } from "@lumen-demos/bench-workload/stage";
import { bakeChair } from "./chair.js";
import { effectsSource } from "./sections/effects.js";
import { motionSource, scaleSource, startupSource } from "./sections/flat.js";
import { threeSource } from "./sections/three.js";
import { typeSource } from "./sections/type.js";
import { videoSource } from "./sections/video.js";
import type { SectionSource } from "./source.js";
import { str } from "./source.js";

const renderer = fileURLToPath(new URL("../renderer", import.meta.url));
const binary = (directory: string) => resolve(directory, "bench-fframes");

/** Each section's Rust. `directory` is the prepared project, with the section's media staged. */
const sources: Record<SectionId, (directory: string) => Promise<SectionSource> | SectionSource> = {
  motion: motionSource,
  video: videoSource,
  effects: effectsSource,
  type: typeSource,
  scale: scaleSource,
  "3d": async (directory) =>
    threeSource(await bakeChair(resolve(directory, sections["3d"].media[0]!.file))),
  startup: startupSource,
};

/** `sections.rs`: the prepared sections, the state each builds once, and how each draws a frame. */
async function generate(directory: string, selected: readonly SectionId[]): Promise<string> {
  const generated = await Promise.all(
    selected.map(async (id) => ({ id, source: await sources[id](directory) })),
  );
  const state = (field: "three" | "text") =>
    generated.find(({ source }) => source.state?.[field]) ?? undefined;
  const initialise = (field: "three" | "text") => {
    const owner = state(field);
    return owner
      ? `if section == ${str(owner.id)} { Some(${owner.source.state![field]}) } else { None }`
      : "None";
  };
  return `const SECTIONS: &[(&str, usize)] = &[${generated.map(({ id }) => `(${str(id)}, ${sections[id].frames})`).join(", ")}];

${generated
  .map(({ source }) => source.items)
  .filter((items) => items)
  .join("\n\n")}

#[allow(unused_variables)]
fn load(section: &str, root: &Path) -> Result<Workload, Box<dyn Error>> {
    let &(section, frames) = SECTIONS
        .iter()
        .find(|(id, _)| *id == section)
        .ok_or("this section was not prepared")?;
    Ok(Workload {
        section,
        frames,
        three: ${initialise("three")},
        text: ${initialise("text")},
    })
}

impl Video for Workload {
    const WIDTH: usize = 1920;
    const HEIGHT: usize = 1080;
    const FPS: usize = 30;

    fn duration(&self) -> Duration<'_> {
        Duration::Frames(self.frames)
    }

    fn audio(&self) -> AudioMap<'_> {
        AudioMap(None)
    }

    #[allow(unused_variables, unused_parens)]
    fn render_frame<'a>(&'a self, frame: Frame, ctx: &FFramesContext<'a, '_>) -> Svgr<'a> {
        let index = frame.index;
        let time = index as f64 / Self::FPS as f64;
        match self.section {
${generated.map(({ id, source }) => `            ${str(id)} => ${source.frame},`).join("\n")}
            _ => unreachable!(),
        }
    }
}
`;
}

/** The renderer's lane and encoder arguments: an encoder and its `name=value` options. */
function laneArgs(lane: Lane): readonly string[] {
  switch (lane) {
    case "frames":
      return ["frames"];
    case "video":
      return ["video", encoding.codec, `crf=${encoding.crf},preset=${encoding.preset}`];
    case "nvenc":
      return [
        "video",
        "h264_nvenc",
        `b=${hardwareEncoding.bitrate},preset=${hardwareEncoding.nvencPreset}`,
      ];
    case "vulkan":
      throw new Error("fframes has no Vulkan Video encoder in this bench.");
  }
}

function command(
  directory: string,
  section: SectionId,
  lane: readonly string[],
  output: string,
  args: readonly string[],
): Command {
  const [name, ...encoder] = lane;
  return {
    binary: binary(directory),
    args: [section, name!, output, ...encoder, ...args],
    cwd: directory,
  };
}

export const adapter: Adapter = {
  tool: "fframes",
  async prepare(directory, selected) {
    const project = resolve(directory, "project");
    const target = resolve(directory, "../../fframes-target");
    for (const stage of ["assets", "video", "project"])
      await rm(resolve(directory, stage), { recursive: true, force: true });
    await cp(renderer, project, { recursive: true });
    await stageFonts(resolve(directory, "assets"));
    await stageMedia(
      resolve(directory, "video"),
      selected.includes("video") ? sections.video.media : [],
    );
    if (selected.includes("3d")) await stageMedia(directory, sections["3d"].media);
    await writeFile(resolve(project, "src/sections.rs"), await generate(directory, selected));
    await execute({
      binary: "cargo",
      // BENCH_FFRAMES_NVENC builds fframes' FFmpeg with NVENC, which needs NVIDIA's codec headers.
      args: [
        "build",
        "--release",
        "--locked",
        "--target-dir",
        target,
        ...(process.env.BENCH_FFRAMES_NVENC ? ["--features", "nvenc"] : []),
      ],
      cwd: project,
    });
    await copyFile(resolve(target, "release/bench-fframes"), binary(directory));
  },
  render(directory, section, output, { lane, tier, concurrency }) {
    return command(
      directory,
      section,
      laneArgs(lane),
      output,
      tier === "tuned" ? [String(tunedWorkers(concurrency))] : [],
    );
  },
  async still(directory, section, frame, output) {
    await execute(command(directory, section, ["still"], output, [String(frame)]));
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
