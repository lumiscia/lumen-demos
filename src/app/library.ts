import type { Demo } from "@lumen-demos/tooling";

const modules = import.meta.glob<{ default: Demo }>(
  ["../../*/src/index.ts", "../../bench/lumen/src/index.ts", "!../../tooling/src/index.ts"],
  { eager: true },
);
const order = ["prelaunch", "a-video-is-a-file", "bench-lumen"];
export const demos = Object.values(modules)
  .map((module) => module.default)
  .sort((a, b) => {
    const index = (id: string) => (order.includes(id) ? order.indexOf(id) : order.length);
    return index(a.id) - index(b.id);
  });
