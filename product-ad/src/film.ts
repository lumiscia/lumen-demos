import { Composition, nodes as n } from "@lumiscia/lumen-shared";

import { ad } from "./ad.js";
import { CLIP, FPS, FRAMES, GROUND, H, LABEL, MONO, W, type Box, type Layer } from "./theme.js";
import { variants, type Variant } from "./variants.js";

const AD_W = 504;
const AD_H = 896;
const GAP = 52;
const LEFT = (W - (variants.length * AD_W + (variants.length - 1) * GAP)) / 2;
const TOP = 68;

const boxOf = (i: number): Box => ({ x: LEFT + i * (AD_W + GAP), y: TOP, w: AD_W, h: AD_H });

/** The render's id and hook angle under the ad. */
function label(variant: Variant, box: Box): Layer {
  return n.text({
    content: `${variant.id}  ·  ${variant.angle}`,
    font_family: MONO,
    font_size: 28,
    color: LABEL,
    position: [box.x + 2, box.y + box.h + 22],
  });
}

export function createFilm(): Composition {
  const composition = new Composition({
    timeline: { fps: FPS, duration_frames: FRAMES },
    renderSettings: { width: W, height: H },
    metadata: {
      name: "Product ad",
      description: "One UGC ad template rendered into three variants from data.",
    },
  });
  const clip = n.media_in({ kind: "video", source: CLIP.source });
  return composition.addOutput(
    n.raster_multimerge({
      layers: [
        n.background({ paint: GROUND }),
        ...variants.flatMap((variant, i) => [
          ad(variant, boxOf(i), clip),
          label(variant, boxOf(i)),
        ]),
      ],
    }),
  );
}
