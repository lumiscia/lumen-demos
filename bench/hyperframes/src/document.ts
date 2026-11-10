import { layers, video } from "@lumen-demos/bench-workload";
import { fontCss, layerStyle } from "@lumen-demos/bench-workload/css";
const escape = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const css = (name: string) => name.replace(/[A-Z]/g, (character) => `-${character.toLowerCase()}`);

export function documentHtml(): string {
  const markup = layers
    .map((layer, index) => {
      const style = Object.entries(layerStyle(layer, 0))
        .map(
          ([name, value]) =>
            `${css(name)}:${typeof value === "number" && !["opacity", "fontWeight", "lineHeight"].includes(name) ? `${value}px` : value}`,
        )
        .join(";");
      return `<div id="${layer.id}" class="clip" data-start="0" data-duration="60" data-track-index="${index}" style="${escape(style)}">${layer.kind === "text" ? escape(layer.content) : ""}</div>`;
    })
    .join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Field notes benchmark</title><style>${fontCss((file) => `fonts/${file}`)}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#f2efe8;}#root{position:relative;width:1920px;height:1080px;overflow:hidden;}</style></head><body><div id="root" data-composition-id="benchmark" data-start="0" data-duration="${video.seconds}" data-fps="${video.fps}" data-width="${video.width}" data-height="${video.height}">${markup}</div><script src="vendor/gsap.min.js"></script><script src="runtime.js"></script></body></html>\n`;
}
