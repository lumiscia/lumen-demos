import {
  defineAssets,
  expressions as e,
  nodes as n,
  type Num,
  type NodeProps,
} from "@lumiscia/lumen-shared";

export const arcadeArt = defineAssets({
  "media/arcade/dolphin.png": "image",
  "media/arcade/ring.png": "image",
  "media/arcade/spark.png": "image",
});

export type Sprite = keyof typeof arcadeArt;

export function sprite(
  path: Sprite,
  x: Num,
  y: Num,
  options: Partial<NodeProps<"transform">> = {},
) {
  const asset = arcadeArt[path];
  return n.transform({
    source: n.media_in({ source: asset }),
    sampling: "nearest",
    translate_x: e.num(x).sub(asset.width.div(2)),
    translate_y: e.num(y).sub(asset.height.div(2)),
    ...options,
  });
}
