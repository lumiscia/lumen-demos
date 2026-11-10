import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Lumen } from "@lumiscia/lumen-sdk";
import { lumenBinary, nativeEnvironment, stageFonts } from "./native.js";
import type { Project } from "./project.js";

/** Runs `lumen-server` with this package's fonts and media root until it is interrupted. */
export async function serve(project: Project, bind: string): Promise<void> {
  const existing = await fetch(`http://${bind}/health`, { signal: AbortSignal.timeout(500) }).catch(
    () => null,
  );
  if (existing) throw new Error(`A server already responds at http://${bind}; reuse it.`);
  const fontDir = await stageFonts(project.demo.fonts, resolve(project.output, "fonts"));
  const child = spawn(lumenBinary("lumen-server"), ["--bind", bind], {
    cwd: project.root,
    env: { ...nativeEnvironment(), LUMEN_FONT_DIR: fontDir, LUMEN_MEDIA_ROOT: project.root },
    stdio: "inherit",
  });
  const forward = (signal: NodeJS.Signals) => () => child.kill(signal);
  process.once("SIGINT", forward("SIGINT"));
  process.once("SIGTERM", forward("SIGTERM"));
  await new Promise<void>((done, fail) => {
    child.once("error", fail);
    child.once("close", (code) => {
      process.exitCode = code ?? 0;
      done();
    });
  });
}

/** Renders through a local `lumen-server` with the SDK, as an app would. */
export async function renderRemote(project: Project, baseUrl: string, output: string) {
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(baseUrl).hostname))
    throw new Error("--server expects a local lumen-server URL.");
  const client = new Lumen({
    apiKey: process.env.LUMISCIA_API_KEY ?? "local-development",
    baseUrl,
  });
  const queued = await client.render(project.demo.create());
  const render = await client.waitForRender(queued, {
    onProgress: ({ progress }) => console.log(`${Math.round(progress * 100)}%`),
  });
  if (render.status !== "succeeded") throw new Error(JSON.stringify(render.error ?? render));
  const artifact = await client.download(render);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, new Uint8Array(await artifact.arrayBuffer()));
}
