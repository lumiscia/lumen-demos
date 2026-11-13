import { ease, tween } from "@lumiscia/lumen-shared";

import { printed } from "../components/cells.js";
import { PX, PY, finished } from "../components/finished.js";
import { black, masked, show, stack, type Layer, type Raster } from "../components/layers.js";
import { tracker } from "../components/marks.js";
import { move, punch, slam } from "../components/motion.js";
import { bursts, screen } from "../components/screen.js";
import { disc, outline, rect, stroke } from "../components/shapes.js";
import { label, text } from "../components/text.js";
import { pulse, stepped } from "../lib/signals.js";
import { DIM, HEAVY, M, MEDIUM, MONO, WHITE, type Hex } from "../theme.js";
import { beat, hitFrames, type Clock } from "../timing.js";
import type { Shot } from "./shot.js";

// Beside a headline the picture is smaller and further right, about (PLACE_X, PY).
const PLACE_SCALE = 0.84;
const PLACE_X = PX + 80;
const HALF = 400;
const SIDE = 2 * HALF;
const LEFT = PLACE_X - HALF;
const HEAD = 220;
const FRAME = "#6a6a6a";

/**
 * The picture, carried over from the shot before in the same form and the same motion, with a
 * two-line headline and the trappings of one place it runs.
 */
function place(
  name: string,
  lines: readonly [string, string],
  dress: (subject: Raster, t: Clock) => readonly Raster[],
): Shot {
  return {
    name,
    sixteenths: 16,
    build(t, source) {
      const subject = punch(
        move(finished(t), { pivot: [PX, PY], scale: PLACE_SCALE, x: PLACE_X - PX }),
        hitFrames(t, 8, 1),
        0.03,
        [PLACE_X, PY],
      );
      const line = { x: M, size: HEAD, weight: HEAVY } as const;
      const head = slam(
        stack(
          text({ ...line, content: lines[0], baseline: 470 }),
          text({ ...line, content: lines[1], baseline: 700 }),
        ),
        0,
        { from: 1.16, pivot: [M, 600], blur: 0.2 },
      );
      const whole = stack(black(), ...dress(subject, t), head);
      const snare = beat(t, 12);
      const broken = screen(whole, {
        split: pulse([snare], 4, 10),
        tear: pulse([snare], 3, 0.3),
        band: 14,
        slide: 220,
        seed: stepped(2),
      });
      return bursts(broken, [printed(whole, source, MEDIUM)], [snare]);
    },
  };
}

/** A line of small type that slides in under the headline. */
function note(content: string, row: number, at: number, color: Hex = DIM): Layer {
  return text({
    content,
    x: tween(M - 60, M, at, 12, ease.outExpo),
    baseline: 806 + row * 52,
    size: 36,
    family: MONO,
    color,
    opacity: tween(0, 1, at, 6),
  });
}

export const gpu = place("gpu", ["On a", "GPU."], (subject) => [
  subject,
  // The box closes in on the picture, the way a tracker locks on.
  show(
    move(
      tracker({
        x: LEFT,
        y: PY - HALF,
        width: SIDE,
        height: SIDE,
        readout: "wgpu   1920 × 1080   60 fps",
      }),
      { pivot: [PLACE_X, PY], scale: tween(1.25, 1, 2, 12, ease.outExpo) },
    ),
    tween(0, 1, 2, 5),
  ),
  note("Vulkan   Metal   DirectX 12", 0, 8),
]);

export const browser = place("browser", ["In a", "browser."], (subject) => {
  const bar = 70;
  const y = PY - HALF - bar;
  // The square around the picture grows a title bar and becomes a window.
  const grown = tween(0, 1, 0, 12, ease.outExpo);
  const light = (cx: number) => disc({ cx, cy: y + 35, diameter: 16, fill: FRAME });
  const chrome = show(
    stack(
      stroke({ data: `M ${LEFT} ${y + bar} L ${LEFT + SIDE} ${y + bar}`, paint: FRAME }),
      light(LEFT + 38),
      light(LEFT + 66),
      light(LEFT + 94),
      outline({ x: LEFT + 140, y: y + 16, width: 460, height: 38, stroke: "#4a4a4a", radius: 19 }),
      label({ content: "localhost:5173", x: LEFT + 162, baseline: y + 43, color: "#c8c8c8" }),
    ),
    tween(0, 1, 4, 8),
  );
  return [
    masked(subject, rect({ x: LEFT, y: y + bar, width: SIDE, height: SIDE, fill: WHITE })),
    outline({
      x: LEFT,
      y: grown.mul(-bar).add(y + bar),
      width: SIDE,
      height: grown.mul(bar).add(SIDE),
      stroke: FRAME,
      radius: grown.mul(22),
    }),
    chrome,
    note("WebGPU player", 0, 8),
  ];
});

export const server = place("server", ["On a", "server."], (subject, t) => {
  const log = ["$ lumen-server", "POST /renders   202", "render 9f2c   done"];
  const at = [4, beat(t, 4), beat(t, 12)];
  const progress = { x: LEFT, y: PY + HALF + 16, height: 8 } as const;
  return [
    subject,
    outline({ x: LEFT, y: PY - HALF, width: SIDE, height: SIDE, stroke: FRAME }),
    // The render's progress, under the frame it is filling.
    rect({ ...progress, width: SIDE, fill: "#2e2e2e" }),
    rect({
      ...progress,
      width: tween(0, SIDE, 4, beat(t, 12) - 4, ease.inOutCubic),
      fill: WHITE,
    }),
    ...log.map((line, i) => note(line, i, at[i] ?? 0, i === 0 ? WHITE : DIM)),
  ];
});
