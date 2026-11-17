import { abs, frame, nodes as n, when, type Num } from "@lumiscia/lumen-shared";
import { remapFrame, type Curve } from "../lib/ramp.js";
import { pose, type Layer, type Raster } from "./layers.js";

/** A video in the package's `output/footage`, read by path from the package root. */
export interface Clip {
  readonly source: string;
  readonly width: number;
  readonly height: number;
  readonly fps: number;
}

const NTSC_FILM = 24000 / 1001;

export const SKATER_BOWL: Clip = {
  source: "output/footage/skater-bowl.mp4",
  width: 1920,
  height: 1080,
  fps: NTSC_FILM,
};

export const SKATER_FRONT: Clip = {
  source: "output/footage/skater-front.mp4",
  width: 1920,
  height: 1080,
  fps: NTSC_FILM,
};

export const CROCUS_CLIP: Clip = {
  source: "output/footage/crocus.mp4",
  width: 1280,
  height: 720,
  fps: 25,
};

/** Smears the frames this close to a ramp's peak, where the source skips the most frames. */
export interface Smear {
  readonly frames: number;
  readonly samples: number;
  readonly shutter: number;
}

/** `clip` played along `curve`, smeared across each ramp's fastest frames. */
export function footage(clip: Clip, curve: Omit<Curve, "fps">, smear?: Smear): Layer {
  const played = n.time_remap({
    source: n.media_in({ kind: "video", source: clip.source }),
    frame: remapFrame({ ...curve, fps: clip.fps }),
  });
  if (smear === undefined || curve.ramps.length === 0) return played;
  const fast = curve.ramps
    .map(({ peak }) => abs(frame.sub(peak)).lt(smear.frames))
    .reduce((any, near) => any.or(near));
  return n.switch({
    selected_layer: when(fast, 1, 0),
    layers: [
      played,
      n.motion_blur({ samples: smear.samples, shutter: smear.shutter, source: played }),
    ],
  });
}

export interface Cover {
  readonly cx: number;
  readonly cy: number;
  readonly w: number;
  readonly h: number;
  /** Extra scale past the size that just covers the box. */
  readonly zoom?: number;
  /** The source point, in source pixels, that sits on the box's centre. */
  readonly focus?: readonly [Num, Num];
}

/** A raster of `clip`'s size scaled to cover a box, with `focus` on the box's centre. */
export function cover(source: Raster, clip: Clip, { cx, cy, w, h, zoom = 1, focus }: Cover): Layer {
  const centre = [clip.width / 2, clip.height / 2] as const;
  const scale = Math.max(w / clip.width, h / clip.height) * zoom;
  const shift = (target: number, at: number, point: Num | undefined): Num =>
    typeof point === "number" || point === undefined
      ? target - at - scale * ((point ?? at) - at)
      : point
          .sub(at)
          .mul(-scale)
          .add(target - at);
  return pose(source, {
    pivot: centre,
    x: shift(cx, centre[0], focus?.[0]),
    y: shift(cy, centre[1], focus?.[1]),
    scale,
  });
}
