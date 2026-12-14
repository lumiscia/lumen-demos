import { nodes as n, type AssetRef, type Expr } from "@lumiscia/lumen-shared";

import { assets } from "../assets.js";
import type { Pt } from "../lib/vec.js";
import { FPS, H, W } from "../theme.js";
import type { Raster } from "./nodes.js";

/** A Mixkit clip in `output/footage/`, read by path from the package root. */
export interface Clip {
  readonly source: AssetRef<string, "video">;
  readonly width: number;
  readonly height: number;
}

/** Mixkit 17547: a golden wheat field at sunrise, the sun behind a tree line. */
export const WHEAT_SUNRISE: Clip = {
  source: assets["output/footage/mixkit-17547-wheat-sunrise.mp4"],
  width: 1280,
  height: 720,
};
/** Mixkit 7728: a sunlit wheat field crossed by tractor tracks. */
export const WHEAT_TRACKS: Clip = {
  source: assets["output/footage/mixkit-7728-wheat-tracks.mp4"],
  width: 1280,
  height: 720,
};
/** Mixkit 2509: dry heath at sunset beside a path, under an oak branch. */
export const HEATH: Clip = {
  source: assets["output/footage/mixkit-2509-heath-sunset.mp4"],
  width: 1920,
  height: 1080,
};

/** One still frame of a clip, framed and graded as a shot's background. */
export interface Plate {
  readonly clip: Clip;
  /** The second of the clip held for the whole shot. */
  readonly second: number;
  /** How much closer than a plain cover crop. */
  readonly zoom: number;
  /** The clip pixel kept at the frame's centre, as far as the clip's edges allow. */
  readonly focus: Pt;
  readonly exposure?: number;
  readonly contrast?: number;
  readonly saturation?: number;
  /** How far toward a golden-hour curve: warmer highlights, amber mids, deeper shadows. */
  readonly warmth?: number;
}

const GOLDEN = "rgb1d:0.02,0.01,0;0.28,0.2,0.12;0.6,0.5,0.36;0.86,0.76,0.6;1,0.96,0.84";

/**
 * The plate cover-cropped to the 9:16 frame, then scaled by the camera's `push` about `pivot`, in
 * one transform so the footage is resampled once.
 */
export function footage(plate: Plate, push: Expr<number>, pivot: Pt): Raster {
  const { clip } = plate;
  const scale = Math.max(W / clip.width, H / clip.height) * plate.zoom;
  const left = Math.min(0, Math.max(W - clip.width * scale, W / 2 - plate.focus[0] * scale));
  const top = Math.min(0, Math.max(H - clip.height * scale, H / 2 - plate.focus[1] * scale));
  const still = n.time_remap({
    frame: Math.round(plate.second * FPS),
    source: n.media_in({ source: clip.source }),
  });
  const graded = n.color_grade({
    lut: GOLDEN,
    strength: plate.warmth ?? 0,
    source: n.hue_saturation({
      saturation: plate.saturation ?? 1,
      source: n.exposure({
        exposure: plate.exposure ?? 0,
        contrast: plate.contrast ?? 1,
        source: still,
      }),
    }),
  });
  return n.transform({
    custom_pivot: true,
    scale_x: push.mul(scale),
    scale_y: push.mul(scale),
    translate_x: push.mul(left - pivot[0]).add(pivot[0]),
    translate_y: push.mul(top - pivot[1]).add(pivot[1]),
    source: graded,
  });
}
