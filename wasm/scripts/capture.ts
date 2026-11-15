import { realpathSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
import { parseArgs } from "node:util";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { frame: { type: "string" }, output: { type: "string" }, page: { type: "boolean" } },
});
const [id] = positionals;
if (!id) throw new Error("Usage: pnpm capture <demo> [--frame <n>] [--output <path>] [--page]");
const projectRoot = resolve(import.meta.dirname, "..");
const frame = Number(values.frame ?? 60);
if (!Number.isInteger(frame) || frame < 0) throw new Error("Frame must be a nonnegative integer.");
// Each demo's captures go to its own package's output/, beside its native frames.
const demoRoot = realpathSync(resolve(projectRoot, "node_modules/@lumen-demos", id));
const output = resolve(values.output ?? resolve(demoRoot, "output", `wasm-${frame}.png`));
await mkdir(dirname(output), { recursive: true });
let server: Awaited<ReturnType<typeof createServer>> | undefined;
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  const existing = await fetch("http://127.0.0.1:5176/src/main.tsx")
    .then((response) => response.ok && response.headers.get("content-type")?.includes("javascript"))
    .catch(() => false);
  if (!existing) {
    server = await createServer({
      root: projectRoot,
      server: { host: "127.0.0.1", port: 5176, strictPort: true },
    });
    await server.listen();
  }
  browser = await chromium.launch({
    args: ["--enable-unsafe-webgpu", "--enable-features=Vulkan", "--use-angle=vulkan"],
  });
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1080 },
    deviceScaleFactor: 1,
  });
  await page.goto(`http://127.0.0.1:5176/?demo=${encodeURIComponent(id)}&frame=${frame}`);
  await page.waitForFunction(
    () => window.__lumenDemo?.ready || window.__lumenDemo?.error,
    undefined,
    {
      timeout: 120_000,
    },
  );
  const error = await page.evaluate(() => window.__lumenDemo?.error);
  if (error) throw new Error(error);
  if (!values.page) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page
      .locator(".surface")
      .first()
      .evaluate((element) => {
        Object.assign((element as HTMLElement).style, {
          position: "fixed",
          left: "0",
          top: "0",
          width: "1920px",
          height: "1080px",
          zIndex: "100",
          borderRadius: "0",
        });
      });
  }
  // The seek resolves once the frame is submitted; two animation frames let the page composite it.
  await page.evaluate(async (requested) => {
    await window.__lumenDemo?.seek(requested);
    for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
  }, frame);
  if (values.page) await page.screenshot({ path: output, fullPage: true });
  else await page.locator(".preview canvas").screenshot({ path: output });
  console.log(output);
} finally {
  await browser?.close();
  await server?.close();
}
