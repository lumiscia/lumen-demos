import { composition, nodes as n } from "@lumiscia/lumen-shared";

import { labelAssets } from "./assets.js";
import { fill, outline, render, stack, type Raster, type Rect } from "./components/draw.js";
import { adTemplate, variantAd } from "./template/ad.js";
import { AD, GROUND, H, INK, LABEL, MONO, W } from "./theme.js";
import { FPS, FRAMES } from "./timing.js";
import { variants, type Variant } from "./variants.js";

const GAP = 52;
const LEFT = (W - (variants.length * AD.width + (variants.length - 1) * GAP)) / 2;
const TOP = 68;

const slot = (index: number): Rect => ({ x: LEFT + index * (AD.width + GAP), y: TOP, ...AD });

/** The shadows the ads cast on the ground, drawn once under all three. */
function shadows(): Raster {
  const plates = variants.map((_, i) => fill(outline(slot(i), 18), INK));
  return render(
    n.shadow_2d({
      drawing: n.merge_2d({ drawings: plates }),
      shadows: [{ offset: [0, 24], radius: 48, opacity: 0.45 }],
    }),
  );
}

/** One variant's ad in its slot, with its id and hook angle underneath. */
function placed(variant: Variant, { x, y }: Rect): Raster[] {
  return [
    n.transform({ translate_x: x, translate_y: y, source: variantAd(variant) }),
    n.text({
      content: `${variant.id}  ·  ${variant.angle}`,
      font_family: MONO,
      font_size: 28,
      color: LABEL,
      position: [x + 2, y + AD.height + 22],
    }),
  ];
}

/** The three variants side by side, each one clip of the same template. */
export function createFilm() {
  return composition({
    assets: labelAssets,
    compositions: [adTemplate],
    timeline: { fps: FPS, duration_frames: FRAMES },
    render_settings: { width: W, height: H },
    metadata: {
      name: "Product ad",
      description: "One UGC ad template rendered into three variants from data.",
    },
    root: stack(
      n.background({ paint: GROUND }),
      shadows(),
      ...variants.flatMap((variant, i) => placed(variant, slot(i))),
    ),
  });
}
