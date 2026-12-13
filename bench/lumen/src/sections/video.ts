import { defineAssets, ease, expr, frame, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";
import type { Num } from "@lumiscia/lumen-shared";
import {
  background,
  colors,
  overlays,
  pip,
  spec,
} from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import { backdrop, composition } from "../composition.js";
import { disc, rectangle, render } from "../draw.js";
import type { Box, Raster } from "../draw.js";
import { animate } from "../track.js";

const assets = defineAssets({
  "media/veo-rain-street.mp4": "video",
  "media/veo-serum.mp4": "video",
  "media/veo-trail.mp4": "video",
});

const screen: Box = { x: 0, y: 0, width: spec.width, height: spec.height };

const fadeIn = ({ start }: Run) => tween(0, 1, start, background.crossfade);

/** How far run `index` has faded in: the first run from the start, none past the last. */
const coverage = (index: number): Num => {
  const shot = background.runs[index];
  return shot === undefined ? 0 : index === 0 ? 1 : fadeIn(shot);
};

/** One run of a source covering `box`, its time starting from the run's first frame. */
const run = ({ file, start, frames, from, rate }: Run, box: Box): Raster => {
  const video = n.media_in({
    source: assets[`media/${file}` as keyof typeof assets],
    range_start_frame: Math.round(from * 24),
  });
  return n.clip({
    start_frame: start,
    range_end_frame: frames,
    source: n.resize({
      source: rate === 1 ? video : n.time_remap({ source: video, frame: frame.mul(rate) }),
      mode: "fill",
      ...box,
    }),
  });
};

/** Each run after the first fades in above the footage so far. */
const footage = (): Raster => {
  const [first, ...later] = background.runs;
  return later.reduce<Raster>(
    (base, shot) => n.merge({ base, overlay: run(shot, screen), opacity: fadeIn(shot) }),
    run(first!, screen),
  );
};

/** The panel's runs, resized into it, clipped to its rounded outline and slid in from the right. */
function pictureInPicture(): Raster {
  const { x, y, width, height, radius, enter } = pip;
  const video = n.multimerge({
    layers: pip.runs.map((entry) => run(entry, { x, y, width, height })),
  });
  const outline = render(
    n.fill_2d({
      geometry: n.shape_2d({ position: vec2(x, y), width, height, border_radius: radius }),
      paint: "#ffffff",
    }),
  );
  const rounded = n.merge({
    base: n.background({ paint: "#00000000" }),
    overlay: video,
    mask: outline,
  });
  return n.transform({
    source: rounded,
    translate_x: tween(enter.fromX - x, 0, enter.start, enter.frames, ease.outCubic),
  });
}

const scrim = (): Raster =>
  render(rectangle(overlays.scrim, overlays.scrim.color, overlays.scrim.opacity));

function overlayLayers(): Raster[] {
  const { bar, title } = overlays;
  const grow = tween(0, 1, bar.start, bar.frames, ease.outCubic);
  const shapes = render(
    n.fill_2d({
      geometry: n.shape_2d({
        position: vec2(bar.x, bar.y),
        width: bar.width,
        height: bar.height,
        scale: vec2(grow, 1),
      }),
      paint: bar.color,
    }),
    disc(animate(overlays.disc.x), overlays.disc.y, overlays.disc.size, overlays.disc.color),
  );
  const type = background.runs.map(({ title: content }, index) => {
    const opacity = expr<number>`${coverage(index)} * (1 - ${coverage(index + 1)})`;
    return n.text({
      content,
      font_family: title.font,
      font_size: title.size,
      line_height: title.size * 1.2,
      color: title.color,
      position: vec2(title.x, title.y),
      opacity,
    });
  });
  return [shapes, ...type];
}

/** Decoded footage, crossfaded and cropped natively, with flat layers composited over it. */
export const create = () =>
  composition(spec, assets).addOutput(
    n.multimerge({
      layers: [
        backdrop(spec, colors.ink),
        footage(),
        scrim(),
        pictureInPicture(),
        ...overlayLayers(),
      ],
    }),
  );
