import { mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";
import { argument, demoArgument } from "../shared/arguments.js";
import { outputRoot, projectRoot } from "../shared/paths.js";

const id = demoArgument();
const frame = Number(argument("frame") ?? 60);
if (!Number.isInteger(frame) || frame < 0) throw new Error("Frame must be a nonnegative integer.");
const output = resolve(argument("output") ?? resolve(outputRoot, id, `wasm-${frame}.png`));
await mkdir(dirname(output), { recursive: true });
let server: Awaited<ReturnType<typeof createServer>> | undefined;
let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
try {
  const existing = await fetch("http://127.0.0.1:5176/src/app/main.tsx")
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
  await page.evaluate(async (requested) => {
    await window.__lumenDemo?.seek(requested);
  }, frame);
  if (process.argv.includes("--page")) await page.screenshot({ path: output, fullPage: true });
  else {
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
        });
      });
    await page.evaluate(async (requested) => {
      await window.__lumenDemo?.seek(requested);
    }, frame);
    await page.locator("canvas[data-canvas=lumen]").screenshot({ path: output });
  }
  console.log(output);
} finally {
  await browser?.close();
  await server?.close();
}
