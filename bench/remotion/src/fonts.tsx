import { useEffect, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import { fontAssets, fontCss } from "@lumen-demos/bench-workload";

/** The bundled faces as `@font-face` rules; holds the render until every face has loaded. */
export function Fonts() {
  const [handle] = useState(() => delayRender("Load the bundled font files"));
  useEffect(() => {
    Promise.all(fontAssets.map((font) => document.fonts.load(`400 32px '${font.family}'`)))
      .then(() => continueRender(handle))
      .catch((error: unknown) => cancelRender(error));
  }, [handle]);
  return <style>{fontCss((file) => staticFile(`fonts/${file}`))}</style>;
}
