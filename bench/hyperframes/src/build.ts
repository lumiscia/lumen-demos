import { resolve } from "node:path";
import { sectionIds } from "@lumen-demos/bench-workload";
import { buildProject } from "./project.js";

// `pnpm build [directory]` writes every section's project, for previewing.
const directory = resolve(process.argv[2] ?? "output/project");
await buildProject(directory, sectionIds);
console.log(directory);
