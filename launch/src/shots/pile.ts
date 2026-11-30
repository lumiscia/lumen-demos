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
  type HexColor,
} from "@lumiscia/lumen-sdk";
import {
  circle,
  fill,
  group,
  outline,
  rect,
  render,
  shadowed,
  type Geometry,
  type ShapeProps,
} from "../components/draw.js";
import { bg, stack } from "../components/raster.js";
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
} from "../theme.js";

interface Piece {
  readonly kind: "slab" | "dome" | "disc";
  readonly w: number;
  readonly h: number;
  readonly color: HexColor;
  /** How far right of centre it lands. */
  readonly dx: number;
  /** The angle it rests at. */
  readonly tilt: number;
  /** The extra angle it falls at, which it loses as it lands. */
  readonly tumble: number;
}

const FLOOR = 960;
const PIECES: readonly Piece[] = [
  { kind: "slab", w: 640, h: 150, color: FOREST, dx: 0, tilt: 0, tumble: 18 },
  { kind: "dome", w: 470, h: 215, color: YELLOW, dx: -46, tilt: 0, tumble: -24 },
  { kind: "slab", w: 410, h: 100, color: PINK, dx: 60, tilt: 2, tumble: 27 },
  { kind: "disc", w: 196, h: 196, color: MINT, dx: -26, tilt: 0, tumble: -12 },
  { kind: "slab", w: 290, h: 72, color: RED, dx: 20, tilt: -3, tumble: 21 },
  { kind: "disc", w: 144, h: 144, color: ORANGE, dx: -6, tilt: 0, tumble: -29 },
];
/** The frame piece `k` lands on. */
const landing = (k: number) => 5 + k * 11;
const SETTLED = landing(PIECES.length - 1);

function outlineOf(kind: Piece["kind"], w: number, h: number, placement: ShapeProps): Geometry {
  switch (kind) {
    case "slab":
      return n.shape_2d({ width: w, height: h, border_radius: 14, ...placement });
    case "disc":
      return n.shape_2d({ geometry_kind: "ellipse", width: w, height: h, ...placement });
    case "dome":
      return outline(`M 0 ${h} A ${w / 2} ${h} 0 0 1 ${w} ${h} Z`, placement);
  }
}

/** Cut shapes dropping into a pile, each landing with some weight. */
export const pile = defineComposition({
  name: "pile",
  build: () => {
    let top = FLOOR;
    const pieces = PIECES.map(({ kind, w, h, color, dx, tilt, tumble }, k) => {
      const land = landing(k);
      top -= h;
      const y = keyframes(
        frame,
        key(land - 16, top - 1150, ease.inQuad),
        key(land, top, ease.outQuad),
        key(land + 5, top - 18, ease.inQuad),
        key(land + 10, top),
      );
      const placement: ShapeProps = {
        position: vec2(CX + dx - w / 2, y),
        anchor: [w / 2, h],
        rotation: outCubic(progress(land - 16, land + 5))
          .oneMinus()
          .mul(tumble)
          .add(tilt),
        scale: keyframes(
          frame,
          ease.inOutQuad,
          key(land - 1, [1, 1]),
          key(land + 1, [1.07, 0.88]),
          key(land + 9, [1, 1]),
        ),
      };
      return fill(outlineOf(kind, w, h, placement), color);
    });

    // Once the last piece lands, the whole heap rocks on its base and settles.
    const since = frame.sub(SETTLED);
    const sway = when(frame.gt(SETTLED), sin(since.mul(0.3)).mul(2.2).mul(pow(0.95, since)), 0);
    const heap = n.merge_2d({ drawings: pieces, anchor: [CX, FLOOR], rotation: sway });

    const back = shadowed(
      group(
        fill(circle(1560, 300, 520), PAPER),
        fill(rect(210, FLOOR - 560, 160, 560, { border_radius: 80 }), GREEN),
      ),
      { dx: 10, dy: 8 },
    );
    const ground = fill(rect(0, FLOOR, W, H - FLOOR), RED);
    return stack(
      bg(PEACH),
      render(back, ground),
      n.motion_blur({
        samples: 8,
        source: render(shadowed(heap, { dx: 16, dy: 10, radius: 16, opacity: 0.32 })),
      }),
    );
  },
});
