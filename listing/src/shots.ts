import { ease, frame, lerp, max, nodes as n, tween, vec2 } from "@lumiscia/lumen-shared";

import { FRAMES, H, W, WHITE, type Layer } from "./theme.js";

/**
 * One shot of the walkthrough. Each clip in `output/footage/` is 1920×1080 at 30 fps and starts
 * at the frame the shot comes in on; it pushes in from `scale[0]` to `scale[1]` about `pivot`
 * while drifting by `pan` pixels.
 */
export interface Shot {
  readonly source: string;
  readonly at: number;
  readonly pivot: readonly [number, number];
  readonly scale: readonly [number, number];
  readonly pan: readonly [number, number];
  readonly exposure: number;
}

export const SHOTS: readonly Shot[] = [
  {
    source: "output/footage/exterior.mp4",
    at: 0,
    pivot: [1380, 300],
    scale: [1.02, 1.1],
    pan: [0, 0],
    exposure: 0,
  },
  {
    source: "output/footage/living.mp4",
    at: 58,
    pivot: [960, 520],
    scale: [1.07, 1.1],
    pan: [36, -36],
    exposure: 0.3,
  },
  {
    source: "output/footage/kitchen.mp4",
    at: 112,
    pivot: [1060, 520],
    scale: [1.0, 1.08],
    pan: [0, 0],
    exposure: 0,
  },
  {
    source: "output/footage/bedroom.mp4",
    at: 166,
    pivot: [880, 470],
    scale: [1.03, 1.1],
    pan: [0, 0],
    exposure: 0.25,
  },
];

/** Frames each soft wipe takes, and the width of its soft edge. */
const WIPE = 22;
const EDGE = 520;

function footage(shot: Shot, end: number): Layer {
  const clip = n.media_in({ kind: "video", source: shot.source });
  const played = n.time_remap({ frame: max(0, frame.sub(shot.at)), source: clip });
  const t = tween(0, 1, shot.at, end - shot.at, ease.inOutSine);
  const scale = lerp(shot.scale[0], shot.scale[1], t);
  return n.transform({
    custom_pivot: true,
    pivot_x: shot.pivot[0],
    pivot_y: shot.pivot[1],
    scale_x: scale,
    scale_y: scale,
    translate_x: lerp(shot.pan[0], shot.pan[1], t),
    source: n.exposure({ exposure: shot.exposure, source: played }),
  });
}

/** A band with a soft leading edge that sweeps in from the right and leaves the frame covered. */
function wipe(at: number): Layer {
  const width = W * 2 + EDGE;
  return n.shape({
    geometry_kind: "rectangle",
    position: vec2(tween(W, -EDGE, at, WIPE, ease.inOutSine), 0),
    width,
    height: H,
    fill_paint: {
      type: "linear",
      start: [0, 0.5],
      end: [1, 0.5],
      stops: [
        [0, "#FFFFFF00"],
        [EDGE / width, WHITE],
        [1, WHITE],
      ],
    },
  });
}

/** The walkthrough: each shot wipes softly over the last, and the last runs to the loop. */
export function walkthrough(): Layer {
  return SHOTS.reduce<Layer | undefined>((base, shot, i) => {
    const end = (SHOTS[i + 1]?.at ?? FRAMES - WIPE) + WIPE;
    const layer = footage(shot, end);
    if (!base) return layer;
    return n.merge({ base, overlay: layer, mask: wipe(shot.at), mask_mode: "alpha" });
  }, undefined)!;
}
