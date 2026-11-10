import type { Composition, CompositionNode } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { rectangle, text } from "../../src/shared/graph/scene.js";
import { beats } from "../motion/beats.js";
import { elements, glyph, pose } from "../motion/elements.js";
import type { Element, Pose } from "../motion/elements.js";

type Formula = `=${string}`;
interface Look {
  readonly position: Formula | [number, number];
  readonly rotation: Formula | number;
  readonly scale: Formula | [number, number];
  readonly opacity?: Formula | number;
  readonly motion_blur?: number;
}

const stripes = (color: `#${string}`, other: `#${string}`, step: number, diagonal: boolean) => ({
  type: "linear" as const,
  spread: "repeat" as const,
  start: [0, 0] as [number, number],
  end: (diagonal ? [step, step] : [step, 0]) as [number, number],
  stops: [
    [0, color],
    [0.55, color],
    [0.56, other],
    [1, other],
  ] as [number, `#${string}`][],
});

const anchors = { shape: [110, 110], text: glyph.anchor, transform: [120, 120] } as const;

/** One drawing per element: solid for the live element, outline for a ghost of its timeline. */
function draw(
  composition: Composition,
  element: Element,
  look: Look,
  ghost: boolean,
  ink: `#${string}` = ghost ? palette.muted : palette.ink,
) {
  const anchor = anchors[element.id];
  if (element.id === "text")
    return text(composition, {
      content: "Ag",
      font_family: fonts.serif,
      font_size: glyph.size,
      color: ink,
      anchor: [anchor[0], anchor[1]],
      ...look,
    });
  const size = anchor[0] * 2;
  return rectangle(composition, {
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

const placed = (element: Element, at: Pose) => {
  const anchor = anchors[element.id];
  return [at.x - anchor[0], at.y - anchor[1]] as [number, number];
};

export function actors(composition: Composition): CompositionNode[] {
  return elements.map((element) => {
    const anchor = anchors[element.id];
    return draw(
      composition,
      element,
      {
        position: `=vec2(${element.x.expr} - ${anchor[0]}, ${element.y.expr} - ${anchor[1]})`,
        rotation: `=${element.angle.expr}`,
        scale: `=vec2(${element.scaleX.expr}, ${element.scaleY.expr})`,
        motion_blur: 180,
      },
      false,
    );
  });
}

/** Snapshots of each element across the whole timeline: the history its allocation must hold. */
export function ghosts(composition: Composition): CompositionNode[] {
  const count = 7;
  return elements.flatMap((element, index) =>
    Array.from({ length: count }, (_, step) => {
      const at = pose(element, 1 + (step * (beats.duration - 1)) / (count - 1));
      const appear = beats.ghostsIn + index * 0.15 + step * 0.07;
      const pop = `out_back(clamp((time - ${appear}) / 0.35, 0, 1))`;
      const fade = `in_cubic(clamp((time - ${beats.absorb + step * 0.03}) / 0.4, 0, 1))`;
      const grow = `(0.5 + 0.5 * ${pop}) * (1 - 0.15 * ${fade})`;
      return draw(
        composition,
        element,
        {
          position: placed(element, at),
          rotation: at.angle,
          scale: `=vec2(${at.scaleX} * ${grow}, ${at.scaleY} * ${grow})`,
          opacity: `=${element.id === "text" ? 0.32 : 0.75} * clamp((time - ${appear}) / 0.15, 0, 1) * (1 - ${fade})`,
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

export function scatter(composition: Composition): CompositionNode[] {
  const text = elements.find((element) => element.id === "text")!;
  return anywhere.map(([x, y, angle], step) => {
    const start = beats.scatter + step * 0.05;
    const fly = `out_back(clamp((time - ${start}) / 0.6, 0, 1))`;
    const fade = `in_cubic(clamp((time - ${beats.release + step * 0.02}) / 0.45, 0, 1))`;
    return draw(
      composition,
      text,
      {
        position: `=vec2(${text.x.expr} + (${x} - (${text.x.expr})) * ${fly} - ${glyph.anchor[0]}, ${text.y.expr} + (${y} - (${text.y.expr})) * ${fly} - ${glyph.anchor[1]})`,
        rotation: `=${angle} * ${fly}`,
        scale: `=vec2(0.6 + 0.4 * ${fly}, 0.6 + 0.4 * ${fly})`,
        opacity: `=clamp((time - ${start}) / 0.1, 0, 1) * (1 - ${fade}) * 0.9`,
        motion_blur: 180,
      },
      true,
      palette.orange,
    );
  });
}
