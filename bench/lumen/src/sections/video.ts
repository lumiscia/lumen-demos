import { ease, nodes as n, tween, vec2 } from "@lumiscia/lumen-sdk";
import type { NodeValue } from "@lumiscia/lumen-sdk";
import {
  background,
  colors,
  overlays,
  pip,
  spec,
} from "@lumen-demos/bench-workload/sections/video";
import type { Run } from "@lumen-demos/bench-workload/sections/video";
import { backdrop, composition } from "../composition.js";

type Raster = NodeValue<"raster">;

interface Box {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
const frame: Box = { x: 0, y: 0, width: spec.width, height: spec.height };

/** One run of a source covering `box`, its time starting from the run's first frame. */
const run = ({ file, start, frames, from, rate }: Run, box: Box): Raster =>
  n.clip({
    start,
    duration: frames,
    source: n.resize({
      source: n.media_in({
        kind: "video",
        source: `media/${file}`,
        range_start: Math.round(from * 24),
        speed: rate,
      }),
      mode: "fill",
      ...box,
    }),
  });

const footage = (): Raster =>
  n.merge({
    base: run(background.street, frame),
    overlay: run(background.serum, frame),
    opacity: tween(0, 1, background.crossfade.start, background.crossfade.frames),
  });

/** The panel's runs, resized into it, clipped to its rounded outline and slid in from the right. */
function pictureInPicture(): Raster {
  const { x, y, width, height, radius, enter } = pip;
  const video = n.raster_multimerge({
    layers: pip.runs.map((entry) => run(entry, { x, y, width, height })),
  });
  const outline = n.render_2d({
    drawing: n.fill_2d({
      geometry: n.shape_2d({ position: vec2(x, y), width, height, border_radius: radius }),
      paint: "#ffffff",
    }),
  });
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

const rectangle = (
  shape: { x: number; y: number; width: number; height: number; color: `#${string}` },
  opacity: number,
) =>
  n.fill_2d({
    geometry: n.shape_2d({
      position: vec2(shape.x, shape.y),
      width: shape.width,
      height: shape.height,
    }),
    paint: shape.color,
    opacity,
  });

const scrim = (): Raster =>
  n.render_2d({ drawing: rectangle(overlays.scrim, overlays.scrim.opacity) });

function overlayLayers(): Raster[] {
  const { bar, titles, title, disc } = overlays;
  const fade = background.crossfade;
  const grow = tween(0, 1, bar.start, bar.frames, ease.outCubic);
  const shapes = n.render_2d({
    drawing: n.merge_2d({
      drawings: [
        n.fill_2d({
          geometry: n.shape_2d({
            position: vec2(bar.x, bar.y),
            width: bar.width,
            height: bar.height,
            scale: vec2(grow, 1),
          }),
          paint: bar.color,
        }),
        n.fill_2d({
          geometry: n.shape_2d({
            geometry_kind: "ellipse",
            position: vec2(tween(disc.fromX, disc.toX, 0, spec.frames), disc.y),
            width: disc.size,
            height: disc.size,
          }),
          paint: disc.color,
        }),
      ],
    }),
  });
  const type = titles.map(({ content, fadeIn }) =>
    n.text({
      content,
      font_family: title.font,
      font_size: title.size,
      line_height: title.size * 1.2,
      color: title.color,
      position: vec2(title.x, title.y),
      opacity: tween(fadeIn ? 0 : 1, fadeIn ? 1 : 0, fade.start, fade.frames),
    }),
  );
  return [shapes, ...type];
}

/** Decoded footage, crossfaded and cropped natively, with flat layers composited over it. */
export const create = () =>
  composition(spec).addOutput(
    n.raster_multimerge({
      layers: [
        backdrop(spec, colors.ink),
        footage(),
        scrim(),
        pictureInPicture(),
        ...overlayLayers(),
      ],
    }),
  );
