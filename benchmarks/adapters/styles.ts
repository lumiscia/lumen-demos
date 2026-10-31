import { evaluate, fontAssets } from "../workload/index.js";
import type { Layer } from "../workload/index.js";

export function fontCss(url: (file: string) => string): string {
  return fontAssets
    .map(
      (font) =>
        `@font-face{font-family:'${font.family}';src:url('${url(font.file)}') format('truetype');font-weight:${font.weight};font-style:normal;font-display:block;}`,
    )
    .join("\n");
}
export function layerStyle(layer: Layer, seconds: number) {
  return {
    position: "absolute" as const,
    left: 0,
    top: 0,
    transformOrigin: "0 0",
    transform: `translate(${evaluate(layer.x, seconds)}px,${evaluate(layer.y, seconds)}px) rotate(${evaluate(layer.rotation, seconds)}deg) scale(${evaluate(layer.scaleX, seconds)},${evaluate(layer.scaleY, seconds)})`,
    opacity: evaluate(layer.opacity, seconds),
    ...(layer.kind !== "text"
      ? {
          width: layer.width,
          height: layer.height,
          borderRadius: layer.kind === "ellipse" ? "50%" : (layer.radius ?? 0),
          backgroundColor: layer.color,
        }
      : {
          color: layer.color,
          fontFamily: `'${layer.font}'`,
          fontSize: layer.size,
          fontWeight: layer.weight,
          lineHeight: 1.2,
          whiteSpace: "pre" as const,
          fontKerning: "normal" as const,
        }),
  };
}
