import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Adapter, Tool } from "@lumen-demos/bench-workload/adapter";

export const bench = fileURLToPath(new URL("..", import.meta.url));
export const workspace = resolve(bench, "..");
/** `BENCH_OUTPUT` moves every prepared project, still and run, e.g. to keep parallel work apart. */
export const output = resolve(process.env.BENCH_OUTPUT ?? resolve(bench, "output"));
export const manifestPath = resolve(output, "prepared/manifest.json");
export const preparedDirectory = (tool: Tool) => resolve(output, "prepared", tool);

const loaders: Readonly<Record<Tool, () => Promise<{ adapter: Adapter }>>> = {
  lumen: () => import("@lumen-demos/bench-lumen/adapter"),
  remotion: () => import("@lumen-demos/bench-remotion/adapter"),
  hyperframes: () => import("@lumen-demos/bench-hyperframes/adapter"),
  fframes: () => import("@lumen-demos/bench-fframes/adapter"),
};

/** A tool's adapter, loaded only when a command uses that tool. */
export const adapterFor = async (tool: Tool): Promise<Adapter> => (await loaders[tool]()).adapter;
