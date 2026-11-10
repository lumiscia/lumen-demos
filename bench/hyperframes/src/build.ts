import { resolve } from "node:path";
import { buildProject } from "./project.js";

const directory = resolve(process.argv[2] ?? "output/project");
await buildProject(directory);
console.log(directory);
