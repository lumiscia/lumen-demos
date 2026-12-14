import { expressions as e } from "@lumiscia/lumen-shared";
import type { GradientPaint, HexColor, NodeProps, Num } from "@lumiscia/lumen-shared";
import { ramp } from "../../lib/clock.js";
import { ellipse, rect, typeset, type Drawing, type Ink } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { elements, glyph, pose } from "../lib/elements.js";
import type { Element } from "../lib/elements.js";
import { beats } from "../timing.js";

type Placement = Pick<NodeProps<"shape_2d">, "position" | "rotation" | "scale">;

/** Diagonal or vertical stripes repeating every `step` of the shape's box. */
function stripes(color: HexColor, other: HexColor, step: number, diagonal: boolean): GradientPaint {
  return {
    type: "linear",
    spread: "repeat",
    start: [0, 0],
    end: diagonal ? [step, step] : [step, 0],
    stops: [
      { offset: 0, color },
      { offset: 0.55, color },
      { offset: 0.56, color: other },
      { offset: 1, color: other },
    ],
  };
}

const fills = {
  shape: stripes(palette.orange, palette.ink, 0.07, true),
  transform: stripes(palette.blue, palette.paper, 0.055, false),
} as const;

/** The live element is solid; a ghost of it is an outline, or faded type. */
function draw(element: Element, placement: Placement, ink: Ink): Drawing {
  const anchor: [number, number] = [element.anchor[0], element.anchor[1]];
  if (element.id === "text") {
    return typeset(
      { content: "Ag", font_family: fonts.serif, font_size: glyph.size, anchor, ...placement },
      ink,
    );
  }
  const outline = { width: anchor[0] * 2, height: anchor[1] * 2, anchor, ...placement };
  return element.outline === "ellipse" ? ellipse(outline, ink) : rect(outline, ink);
}

function live(element: Element): Ink {
  return { fill: element.id === "text" ? palette.ink : fills[element.id] };
}

function ghost(element: Element, opacity: Num): Ink {
  return element.id === "text"
    ? { fill: palette.muted, opacity: times(opacity, 0.32) }
    : { stroke: element.color, width: 3, opacity: times(opacity, 0.75) };
}

/** Where an element's anchor goes when its centre is at (`x`, `y`). */
function corner(element: Element, x: Num, y: Num) {
  return e.vec2(plus(x, -element.anchor[0]), plus(y, -element.anchor[1]));
}

export function actors(): Drawing[] {
  return elements.map((element) =>
    draw(
      element,
      {
        position: corner(element, element.x.expr, element.y.expr),
        rotation: element.angle.expr,
        scale: e.vec2(element.scaleX.expr, element.scaleY.expr),
      },
      live(element),
    ),
  );
}

/** Snapshots of each element across the whole timeline: the history its allocation must hold. */
export function ghosts(): Drawing[] {
  const count = 7;
  return elements.flatMap((element, index) =>
    Array.from({ length: count }, (_, step) => {
      const at = pose(element, 1 + (step * (beats.duration - 1)) / (count - 1));
      const appear = beats.ghostsIn + index * 0.15 + step * 0.07;
      const pop = e.out_back(ramp(appear, 0.35));
      const fade = e.ease("in_cubic", ramp(beats.absorb + step * 0.03, 0.4));
      const grow = pop.mul(0.5).add(0.5).mul(fade.mul(0.15).oneMinus());
      return draw(
        element,
        {
          position: corner(element, at.x, at.y),
          rotation: at.angle,
          scale: e.vec2(grow.mul(at.scaleX), grow.mul(at.scaleY)),
        },
        ghost(element, ramp(appear, 0.15).mul(fade.oneMinus())),
      );
    }),
  );
}

/** Where an element with unknown bounds could be: anywhere, so its ghosts scatter over the frame. */
const anywhere = [
  [1700, 230, -14],
  [1790, 540, 9],
  [1680, 840, -6],
  [1230, 860, 12],
  [760, 850, -10],
  [290, 830, 7],
  [170, 470, -12],
  [560, 380, 15],
  [1230, 370, -8],
  [1880, 120, 6],
] as const;

export function scatter(): Drawing[] {
  const text = elements.find((element) => element.id === "text");
  if (!text) throw new Error("The text element is missing.");
  const toward = (from: Num, to: number, amount: Num) =>
    plus(from, times(plus(to, times(from, -1)), amount));
  return anywhere.map(([x, y, angle], step) => {
    const start = beats.scatter + step * 0.05;
    const fly = e.out_back(ramp(start, 0.6));
    const fade = e.ease("in_cubic", ramp(beats.release + step * 0.02, 0.45));
    const size = fly.mul(0.4).add(0.6);
    return draw(
      text,
      {
        position: corner(text, toward(text.x.expr, x, fly), toward(text.y.expr, y, fly)),
        rotation: fly.mul(angle),
        scale: e.vec2(size, size),
      },
      { fill: palette.orange, opacity: ramp(start, 0.1).mul(fade.oneMinus()).mul(0.9) },
    );
  });
}
