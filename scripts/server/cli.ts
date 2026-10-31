import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { argument } from "../shared/arguments.js";
import { lumenSource, nativeEnvironment, projectRoot } from "../shared/paths.js";
import { stageServerFonts } from "./fonts.js";

const binary = process.env.LUMEN_SERVER_BIN ?? resolve(lumenSource, "target/release/lumen-server");
if (!existsSync(binary)) {
  throw new Error(
    `Local server missing: ${binary}. Build lumen-server with the cli feature and your platform's GPU feature, or set LUMEN_SERVER_BIN.`,
  );
}
const bind = argument("bind") ?? "127.0.0.1:8080";
const existing = await fetch(`http://${bind}/health`, { signal: AbortSignal.timeout(500) }).catch(
  () => null,
);
if (existing)
  throw new Error(
    `A server already responds at http://${bind}. Reuse it or choose another --bind address.`,
  );
const mediaRoot = await stageServerFonts();
const child = spawn(binary, ["--bind", bind], {
  cwd: projectRoot,
  env: { ...nativeEnvironment(), LUMEN_MEDIA_ROOT: mediaRoot },
  stdio: "inherit",
});
const stop = (signal: NodeJS.Signals) => child.kill(signal);
const interrupt = () => stop("SIGINT");
const terminate = () => stop("SIGTERM");
process.once("SIGINT", interrupt);
process.once("SIGTERM", terminate);
child.once("error", (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.once("close", (code) => {
  process.removeListener("SIGINT", interrupt);
  process.removeListener("SIGTERM", terminate);
  process.exitCode = code ?? 0;
});
