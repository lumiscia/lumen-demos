import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { timeline } from "./index.js";
import { renderNative, stageFonts } from "./native.js";
import { exportComposition, loadProject } from "./project.js";
import { renderRemote, serve } from "./server.js";

const usage = `Usage: lumen-demo <command> [options], run from a composition package

  info                        Print the composition's size, frame rate and length
  export [--output <path>]    Write the composition JSON (output/composition.json)
  check                       Validate the composition with lumen-local --check
  render [--frame <n>]        Render natively to output/render.mp4, or one frame to a PNG
         [--output <path>]
         [--quality <preset>] [--codec <codec>] [--encoder <name>]
         [--server <url>]     Render through a local lumen-server with the SDK instead
  serve [--bind <address>]    Run lumen-server with this package's fonts (127.0.0.1:8080)`;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    output: { type: "string" },
    frame: { type: "string" },
    quality: { type: "string" },
    codec: { type: "string" },
    encoder: { type: "string" },
    server: { type: "string" },
    bind: { type: "string" },
    help: { type: "boolean", short: "h" },
  },
});

const name = positionals[0] ?? "";
if (values.help || !["info", "export", "check", "render", "serve"].includes(name)) {
  console.log(usage);
  process.exit(values.help ? 0 : 1);
}

const project = await loadProject();
const destination = (file: string) => resolve(values.output ?? resolve(project.output, file));

async function info() {
  const { fps, frames, width, height } = timeline(project.demo.create().toJSON());
  const seconds = (frames / fps).toFixed(2);
  console.log(`${project.demo.id}: ${project.demo.title}`);
  console.log(`${width}×${height} · ${fps} fps · ${frames} frames (${seconds} s)`);
}

/** Exports the JSON and stages the fonts that every native command reads. */
async function prepareNative() {
  const { path, json } = await exportComposition(project);
  const fontDir = await stageFonts(project.demo.fonts, resolve(project.output, "fonts"));
  return { json, native: { composition: path, fontDir, mediaRoot: project.root } };
}

async function render() {
  if (values.server) {
    const output = destination("render.mp4");
    await renderRemote(project, values.server, output);
    return console.log(output);
  }
  const { json, native } = await prepareNative();
  const frame = values.frame === undefined ? undefined : Number(values.frame);
  const { frames } = timeline(json);
  if (frame !== undefined && !(Number.isInteger(frame) && frame >= 0 && frame < frames))
    throw new Error(`--frame must be an integer from 0 to ${frames - 1}.`);
  const flags = (["quality", "codec", "encoder"] as const).flatMap((flag) =>
    values[flag] ? [`--${flag}`, values[flag]] : [],
  );
  const output = destination(frame === undefined ? "render.mp4" : `frame-${frame}.png`);
  await renderNative({
    ...native,
    output,
    ...(frame === undefined ? {} : { frame }),
    videoArgs: values.quality || values.encoder ? flags : ["--quality", "high", ...flags],
  });
  console.log(output);
}

const commands: Record<string, () => Promise<void>> = {
  info,
  render,
  export: async () => {
    const output = values.output === undefined ? undefined : resolve(values.output);
    console.log((await exportComposition(project, output)).path);
  },
  check: async () => {
    const { native } = await prepareNative();
    await renderNative({ ...native, output: "check" });
  },
  serve: () => serve(project, values.bind ?? "127.0.0.1:8080"),
};

await commands[name]?.();
