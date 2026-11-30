import { ease, lerp, nodes as n, tween } from "@lumiscia/lumen-shared";

import type { Layer, Pt } from "./ink.js";
import { FPS, H, W } from "./theme.js";

/** A Mixkit clip in `output/footage/`, read by path from the package root. */
export interface Clip {
  readonly source: string;
  readonly width: number;
  readonly height: number;
}

/** Mixkit 17547: a golden wheat field at sunrise, the sun behind a tree line. */
export const WHEAT_SUNRISE: Clip = {
  source: "output/footage/mixkit-17547-wheat-sunrise.mp4",
  width: 1280,
  height: 720,
};
/** Mixkit 7728: a sunlit wheat field crossed by tractor tracks. */
export const WHEAT_TRACKS: Clip = {
  source: "output/footage/mixkit-7728-wheat-tracks.mp4",
  width: 1280,
  height: 720,
};
/** Mixkit 2509: dry heath at sunset beside a path, under an oak branch. A locked-off shot. */
export const HEATH: Clip = {
  source: "output/footage/mixkit-2509-heath-sunset.mp4",
  width: 1920,
  height: 1080,
};

export interface Plate {
  readonly clip: Clip;
  /** The second of the clip held as a still for the whole shot. */
  readonly from: number;
  /** How much closer than a plain cover crop, and the clip pixel kept at the frame's centre. */
  readonly zoom: number;
  readonly focus: Pt;
  readonly exposure?: number;
  readonly contrast?: number;
  readonly saturation?: number;
  /** How far toward a golden-hour curve: warmer highlights, amber mids, deeper shadows. */
  readonly warmth?: number;
}

const GOLDEN = "rgb1d:0.02,0.01,0;0.28,0.2,0.12;0.6,0.5,0.36;0.86,0.76,0.6;1,0.96,0.84";

/** One frame of the clip, cover-cropped to the 9:16 frame, held at the clip's edges, with a light grade. */
export function plate(p: Plate): Layer {
  const { clip } = p;
  const scale = Math.max(W / clip.width, H / clip.height) * p.zoom;
  const tx = Math.min(0, Math.max(W - clip.width * scale, W / 2 - p.focus[0] * scale));
  const ty = Math.min(0, Math.max(H - clip.height * scale, H / 2 - p.focus[1] * scale));
  const played = n.time_remap({
    frame: Math.round(p.from * FPS),
    source: n.media_in({ kind: "video", source: clip.source }),
  });
  const graded = n.color_grade({
    lut: GOLDEN,
    strength: p.warmth ?? 0,
    source: n.hue_saturation({
      saturation: p.saturation ?? 1,
      source: n.exposure({ exposure: p.exposure ?? 0, contrast: p.contrast ?? 1, source: played }),
    }),
  });
  return n.transform({
    custom_pivot: true,
    pivot_x: 0,
    pivot_y: 0,
    scale_x: scale,
    scale_y: scale,
    translate_x: tx,
    translate_y: ty,
    source: graded,
  });
}

/** A slow camera push on a whole shot, from `zoom[0]` to `zoom[1]` about `pivot`. */
export function push(
  shot: Layer,
  from: number,
  to: number,
  pivot: Pt,
  zoom: readonly [number, number],
): Layer {
  const z = lerp(zoom[0], zoom[1], tween(0, 1, from, to - from, ease.inOutSine));
  return n.transform({
    custom_pivot: true,
    pivot_x: pivot[0],
    pivot_y: pivot[1],
    scale_x: z,
    scale_y: z,
    source: shot,
  });
}
