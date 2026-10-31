import { Lumen } from "@lumiscia/lumen-sdk";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { demoArgument } from "../shared/arguments.js";
import { loadDemo } from "../shared/demos.js";
import { projectRoot } from "../shared/paths.js";

const demo = await loadDemo(demoArgument());
const baseUrl = process.env.LUMISCIA_BASE_URL ?? "http://127.0.0.1:8080";
const url = new URL(baseUrl);
if (!["127.0.0.1", "localhost", "[::1]"].includes(url.hostname))
  throw new Error("render:sdk expects a local lumen-server URL.");
const client = new Lumen({ apiKey: process.env.LUMISCIA_API_KEY ?? "local-development", baseUrl });
const result = await client.render(demo.create());
if (result.error || !result.id)
  throw new Error(JSON.stringify(result.error ?? "No render ID returned"));
await client.waitForRender(result.id, { onEvent: (event) => console.log(event) });
const artifact = await client.getRenderArtifact(result.id);
const output = resolve(projectRoot, "public/renders", `${demo.id}.mp4`);
await mkdir(dirname(output), { recursive: true });
await writeFile(output, new Uint8Array(await artifact.arrayBuffer()));
console.log(output);
