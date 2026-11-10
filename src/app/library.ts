import type { Demo } from "@lumen-demos/tooling";

const modules = import.meta.glob<{ default: Demo }>(
  ["../../*/src/index.ts", "!../../tooling/src/index.ts"],
  { eager: true },
);
const order = [
  "kinetic",
  "inside-graph",
  "texture-bounds",
  "shader-cache",
  "benchmark",
  "direction",
  "a-video-is-a-file",
];
export const demos = Object.values(modules)
  .map((module) => module.default)
  .sort((a, b) => {
    const index = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
    return index(a.id) - index(b.id);
  });
