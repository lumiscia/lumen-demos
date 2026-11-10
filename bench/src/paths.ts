import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Adapter, Tool } from "@lumen-demos/bench-workload/adapter";
import { adapter as hyperframes } from "@lumen-demos/bench-hyperframes/adapter";
import { adapter as lumen } from "@lumen-demos/bench-lumen/adapter";
import { adapter as remotion } from "@lumen-demos/bench-remotion/adapter";

export const bench = fileURLToPath(new URL("..", import.meta.url));
export const workspace = resolve(bench, "..");
export const output = resolve(bench, "output");
export const manifestPath = resolve(output, "prepared/manifest.json");
export const preparedDirectory = (tool: Tool) => resolve(output, "prepared", tool);

export const adapters: Readonly<Record<Tool, Adapter>> = { lumen, remotion, hyperframes };
