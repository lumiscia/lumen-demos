import {
  concat,
  ease,
  format,
  frame,
  key,
  keyframes,
  nodes as n,
  round,
  vec3,
} from "@lumiscia/lumen-shared";

import { finishedStages, glowing } from "../components/finished.js";
import { black, masked, show, stack as layers, type Layer } from "../components/layers.js";
import { tracker } from "../components/marks.js";
import { SNAP, snaps, whipped } from "../components/motion.js";
import { rect } from "../components/shapes.js";
import { UNIT, orbit, seen, sheet, type Scene } from "../components/stage.js";
import { label } from "../components/text.js";
import { between, flag } from "../lib/signals.js";
import { H, M, ORANGE, RIGHT, W, WHITE } from "../theme.js";
import { beat, type Clock } from "../timing.js";
import type { Shot } from "./shot.js";

/** Half the side of the frame the picture is delivered in. */
const BOX = 462;
/** Height of the orthographic view that shows a sheet exactly as it is in 2D. */
const FLAT = H / UNIT;

/** What each sheet holds, back to front, by the node or the param that makes it. */
const NAMES = [
  "fractal_noise",
  "levels",
  "color_grade",
  "path",
  "repeat",
  "stroke_dash",
  "media_output",
] as const;

/** A node's name under its sheet, on a sheet of its own that faces the side. */
function name(content: string, k: number, from: number): Layer {
  const low = k % 2 === 1;
  return layers(
    rect({ x: W / 2 - 1, y: 1010, width: 2, height: low ? 46 : 14, fill: "#6a6a6a" }),
    label({
      content,
      x: 0,
      baseline: low ? 1070 : 1038,
      size: 26,
      color: WHITE,
      max_width: W,
      alignment_horizontal: "center",
      opacity: flag(frame.gte(from + k * 2)),
    }),
  );
}

/** The flat picture turns out to be a row of sheets, one for each node: side-on, three-quarter, and flat again. */
export const stack: Shot = {
  name: "stack",
  sixteenths: 16,
  build(t: Clock) {
    const open = beat(t, 4);
    const spring = beat(t, 7);
    const turn = beat(t, 9);
    const shut = beat(t, 12);
    const moves = [open, turn, shut];

    // How far apart the sheets stand: shut while the camera faces them, so they are one picture.
    const gap = keyframes(
      frame,
      key(open, 0.004, ease.outBack),
      key(open + 12, 1.3, "hold"),
      key(spring, 1.3, ease.outExpo),
      key(spring + 3, 0.95, ease.outBack),
      key(spring + 9, 1.5, "hold"),
      key(turn, 1.5, ease.outExpo),
      key(turn + 4, 1.0, ease.outBack),
      key(turn + 12, 1.6, "hold"),
      key(shut, 1.6, ease.outExpo),
      key(shut + SNAP, 0.004, "hold"),
    );
    const yaw = snaps(0, [
      [open, -80, 0.07],
      [turn, -44, -0.12],
      [shut, 0],
    ]);
    const pitch = snaps(0, [
      [open, 0],
      [turn, 22],
      [shut, 0],
    ]);
    const height = snaps(FLAT, [
      [turn, 12.4],
      [shut, FLAT],
    ]);

    const picture = finishedStages(t, W / 2, H / 2);
    const order = [
      masked(picture.noise, picture.shape),
      masked(picture.levels, picture.shape),
      picture.cut,
      picture.rim,
      picture.echoes,
      picture.ticks,
      tracker({
        x: W / 2 - BOX,
        y: H / 2 - BOX,
        width: 2 * BOX,
        height: 2 * BOX,
        readout: "1920 × 1080   60 fps",
      }),
    ];
    const z = (k: number) => gap.mul(k - (order.length - 1) / 2);
    const named = flag(between(open + 3, shut + 3));
    const camera = n.camera_3d({
      projection: "orthographic",
      ortho_height: height,
      position: orbit(yaw, pitch, 30),
      look_at: true,
    });
    // Every edge in the frame is inside a sheet's picture, which is filtered, so drawing larger buys nothing.
    const view = (sheets: readonly Scene[]) =>
      whipped(
        n.render_3d({ supersample: 1, scene: seen(n.merge_3d({ objects: [...sheets] }), camera) }),
        moves,
      );
    const pictured = view(order.map((source, k) => sheet(source, { position: vec3(0, 0, z(k)) })));
    // The names are drawn apart from the picture so that its glow stays off them.
    const names = view(
      NAMES.map((content, k) =>
        sheet(name(content, k, open + 4), {
          position: vec3(0, 0, z(k)),
          rotation: [0, -90, 0],
          opacity: named,
        }),
      ),
    );

    const line = { size: 24 } as const;
    return layers(
      black(),
      glowing(pictured),
      names,
      label({ ...line, content: "camera_3d   orthographic", x: M, baseline: 84 }),
      label({
        ...line,
        content: concat("yaw ", format(yaw, 0, 3), "°   pitch ", format(pitch, 0, 2), "°"),
        x: M,
        baseline: 120,
        color: WHITE,
      }),
      label({ ...line, content: "x 960   y 540", x: M, baseline: 84, color: WHITE, ...RIGHT }),
      show(
        label({
          ...line,
          content: concat("z ", format(gap.mul(order.length - 1), 2)),
          x: M,
          baseline: 120,
          color: ORANGE,
          ...RIGHT,
        }),
        flag(frame.gte(open)),
      ),
      label({ ...line, content: "frame", x: M, baseline: 1020 }),
      label({
        ...line,
        content: round(frame.add(t.start)),
        x: M + 96,
        baseline: 1020,
        color: WHITE,
      }),
    );
  },
};
