import {
  defineComposition,
  ease,
  frame,
  key,
  keyframes,
  nodes as n,
  outCubic,
  pow,
  progress,
  sin,
  vec2,
  when,
} from "@lumiscia/lumen-shared";
import { shadow } from "../components/effects.js";
import { bg, disc, path, rect, stack } from "../components/layers.js";
import { fixed } from "../lib/geometry.js";
import { seeded } from "../lib/random.js";
import {
  CX,
  FOREST,
  GREEN,
  H,
  MINT,
  ORANGE,
  PAPER,
  PEACH,
  PINK,
  RED,
  W,
  YELLOW,
  type Hex,
} from "../theme.js";

type Piece = readonly [
  kind: "rect" | "dome" | "disc",
  w: number,
  h: number,
  color: Hex,
  dx: number,
  rot: number,
];

const FLOOR = 960;
const PIECES: readonly Piece[] = [
  ["rect", 640, 150, FOREST, 0, 0],
  ["dome", 470, 215, YELLOW, -46, 0],
  ["rect", 410, 100, PINK, 60, 2],
  ["disc", 196, 196, MINT, -26, 0],
  ["rect", 290, 72, RED, 20, -3],
  ["disc", 144, 144, ORANGE, -6, 0],
];
/** The frame piece `k` lands on. */
const landing = (k: number) => 5 + k * 11;
const SETTLED = landing(PIECES.length - 1);

/** Cut shapes dropping into a pile, each landing with some weight. */
export const pile = defineComposition({
  name: "pile",
  build: () => {
    const rnd = seeded(11);
    let y = FLOOR;
    const pieces = PIECES.map(([kind, w, h, color, dx, rot], k) => {
      const land = landing(k);
      y -= h;
      const top = keyframes(
        frame,
        ease.linear,
        key(land - 16, y - 1150, ease.inQuad),
        key(land, y, ease.outQuad),
        key(land + 5, y - 18, ease.inQuad),
        key(land + 10, y),
      );
      const tumble = fixed(rnd.uniform(-30, 30), 1);
      const geo = {
        position: vec2(CX + dx - w / 2, top),
        anchor: [w / 2, h] as const,
        rotation: outCubic(progress(land - 16, land + 5))
          .oneMinus()
          .mul(tumble)
          .add(rot),
        scale: keyframes(
          frame,
          ease.inOutQuad,
          key(land - 1, [1, 1]),
          key(land + 1, [1.07, 0.88]),
          key(land + 9, [1, 1]),
        ),
        motion_blur: 180,
      };
      if (kind === "dome") {
        return path(`M 0 ${h} A ${w / 2} ${h} 0 0 1 ${w} ${h} Z`, { fill: color, ...geo });
      }
      return n.shape({
        geometry_kind: kind === "disc" ? "ellipse" : "rectangle",
        width: w,
        height: h,
        fill_paint: color,
        ...(kind === "rect" ? { border_radius: 14 } : {}),
        ...geo,
      });
    });
    const since = frame.sub(SETTLED);
    const sway = when(frame.gt(SETTLED), sin(since.mul(0.3)).mul(2.2).mul(pow(0.95, since)), 0);
    const heap = n.transform({
      rotate: sway,
      custom_pivot: true,
      pivot_x: CX,
      pivot_y: FLOOR,
      source: stack(...pieces),
    });
    const back = shadow(
      stack(
        disc(1560, 300, 520, PAPER),
        rect(210, FLOOR - 560, 160, 560, GREEN, { border_radius: 80 }),
      ),
      { dx: 10, dy: 8 },
    );
    return stack(
      bg(PEACH),
      back,
      rect(0, FLOOR, W, H - FLOOR, RED),
      shadow(heap, { dx: 16, dy: 10, radius: 16, opacity: 0.32 }),
    );
  },
});
