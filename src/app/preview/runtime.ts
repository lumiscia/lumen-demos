import { createLumenBindings } from "@lumiscia/lumen-bindings/bundler";
import { createLumenPreviewRuntime, resolveLumenPreviewBindings } from "@lumiscia/lumen-preview";
import type { LumenPreviewController } from "@lumiscia/lumen-preview";
import { fontFiles } from "../../shared/design/fonts.js";

const bindings = createLumenBindings();
let fonts: Promise<{ family: string; bytes: ArrayBuffer }[]> | undefined;

export async function createController(compositionJson: string): Promise<LumenPreviewController> {
  const resolved = await resolveLumenPreviewBindings(bindings);
  const { LumenPreviewController: Controller } = createLumenPreviewRuntime(resolved);
  const controller = new Controller();
  fonts ??= Promise.all(
    fontFiles.map(async ({ family, file }) => {
      const response = await fetch(`/fonts/${file}`);
      if (!response.ok) throw new Error(`Could not load font ${family}: ${response.status}`);
      return { family, bytes: await response.arrayBuffer() };
    }),
  );
  for (const { family, bytes } of await fonts) controller.registerFontFamily(family, bytes);
  controller.setLogLevel("error");
  controller.loadComposition(compositionJson);
  return controller;
}
