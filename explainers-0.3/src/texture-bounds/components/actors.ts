import { ease, outBack } from "@lumiscia/lumen-shared";
import type { Expr, HexColor, Num, Vec2 } from "@lumiscia/lumen-shared";
import { rect, text } from "../../components/primitives.js";
import { ramp } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { elements, glyph, pose } from "../lib/elements.js";
import type { Element, Pose } from "../lib/elements.js";
import { beats } from "../timing.js";

interface Look {
  readonly position: Expr<Vec2> | [number, number];
  readonly rotation: Num;
  readonly scale: Expr<Vec2> | [number, number];
  readonly opacity?: Num;
  readonly motion_blur?: number;
}

const stripes = (color: HexColor, other: HexColor, step: number, diagonal: boolean) => ({
  type: "linear" as const,
  spread: "repeat" as const,
  start: [0, 0] as [number, number],
  end: (diagonal ? [step, step] : [step, 0]) as [number, number],
  stops: [
    [0, color],
    [0.55, color],
    [0.56, other],
    [1, other],
  ] as [number, HexColor][],
});

const anchors = { shape: [110, 110], text: glyph.anchor, transform: [120, 120] } as const;

/** One drawing per element: solid for the live element, outline for a ghost of its timeline. */
function draw(
  element: Element,
  look: Look,
  ghost: boolean,
  ink: HexColor = ghost ? palette.muted : palette.ink,
) {
  const anchor = anchors[element.id];
  if (element.id === "text")
    return text({
      content: "Ag",
      font_family: fonts.serif,
      font_size: glyph.size,
      color: ink,
      anchor: [anchor[0], anchor[1]],
      ...look,
    });
  const size = anchor[0] * 2;
  return rect({
    geometry_kind: element.outline,
    width: size,
    height: size,
    anchor: [anchor[0], anchor[1]],
    ...(ghost
      ? {
          fill_enabled: false,
          stroke_enabled: true,
          stroke_paint: element.color,
          stroke_width: 3,
        }
      : {
          fill_paint:
            element.id === "shape"
              ? stripes(palette.orange, palette.ink, 0.07, true)
              : stripes(palette.blue, palette.paper, 0.055, false),
        }),
    ...look,
  });
}

const placed = (element: Element, at: Pose): [number, number] => {
  const anchor = anchors[element.id];
  return [at.x - anchor[0], at.y - anchor[1]];
};

export function actors() {
  return elements.map((element) => {
    const anchor = anchors[element.id];
    return draw(
      element,
      {
        position: point(plus(element.x.expr, -anchor[0]), plus(element.y.expr, -anchor[1])),
        rotation: element.angle.expr,
        scale: point(element.scaleX.expr, element.scaleY.expr),
        motion_blur: 180,
      },
      false,
    );
  });
}

/** Snapshots of each element across the whole timeline: the history its allocation must hold. */
export function ghosts() {
  const count = 7;
  return elements.flatMap((element, index) =>
    Array.from({ length: count }, (_, step) => {
      const at = pose(element, 1 + (step * (beats.duration - 1)) / (count - 1));
      const appear = beats.ghostsIn + index * 0.15 + step * 0.07;
      const pop = outBack(ramp(appear, 0.35));
      const fade = ease(ease.inCubic, ramp(beats.absorb + step * 0.03, 0.4));
      const grow = pop.mul(0.5).add(0.5).mul(fade.mul(0.15).oneMinus());
      return draw(
        element,
        {
          position: placed(element, at),
          rotation: at.angle,
          scale: point(grow.mul(at.scaleX), grow.mul(at.scaleY)),
          opacity: ramp(appear, 0.15)
            .mul(element.id === "text" ? 0.32 : 0.75)
            .mul(fade.oneMinus()),
        },
        true,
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

export function scatter() {
  const text = elements.find((element) => element.id === "text")!;
  const toward = (from: Num, to: number, amount: Num) =>
    plus(from, times(plus(to, times(from, -1)), amount));
  return anywhere.map(([x, y, angle], step) => {
    const start = beats.scatter + step * 0.05;
    const fly = outBack(ramp(start, 0.6));
    const fade = ease(ease.inCubic, ramp(beats.release + step * 0.02, 0.45));
    const size = fly.mul(0.4).add(0.6);
    return draw(
      text,
      {
        position: point(
          plus(toward(text.x.expr, x, fly), -glyph.anchor[0]),
          plus(toward(text.y.expr, y, fly), -glyph.anchor[1]),
        ),
        rotation: fly.mul(angle),
        scale: point(size, size),
        opacity: ramp(start, 0.1).mul(fade.oneMinus()).mul(0.9),
        motion_blur: 180,
      },
      true,
      palette.orange,
    );
  });
}
