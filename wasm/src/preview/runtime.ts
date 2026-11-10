import { createLumenBindings } from "@lumiscia/lumen-bindings/bundler";
import { createLumenPreviewRuntime, resolveLumenPreviewBindings } from "@lumiscia/lumen-preview";
import type { LumenPreviewController } from "@lumiscia/lumen-preview";
import type { DemoFont } from "@lumen-demos/tooling";

const bindings = createLumenBindings();
const fonts = new Map<string, Promise<ArrayBuffer>>();

function fontBytes({ family, url }: DemoFont): Promise<ArrayBuffer> {
  const key = url.href;
  let bytes = fonts.get(key);
  if (!bytes) {
    bytes = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Could not load font ${family}: ${response.status}`);
      return response.arrayBuffer();
    });
    fonts.set(key, bytes);
  }
  return bytes;
}

export async function createController(
  compositionJson: string,
  demoFonts: readonly DemoFont[],
): Promise<LumenPreviewController> {
  const resolved = await resolveLumenPreviewBindings(bindings);
  const { LumenPreviewController: Controller } = createLumenPreviewRuntime(resolved);
  const controller = new Controller();
  for (const font of demoFonts) controller.registerFontFamily(font.family, await fontBytes(font));
  controller.setLogLevel("error");
  controller.loadComposition(compositionJson);
  return controller;
}
