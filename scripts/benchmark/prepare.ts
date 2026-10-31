import { parseTools, prepare } from "./lib/preparation.js";
const args = process.argv.slice(2).filter((arg) => arg !== "--");
if (args.length !== 0 && (args.length !== 2 || args[0] !== "--tool"))
  throw new Error("Usage: pnpm bench:prepare [--tool lumen|remotion|hyperframes]");
await prepare(parseTools(args[1]));
