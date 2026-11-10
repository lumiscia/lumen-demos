import type { Composition, CompositionNode, NodeInput } from "@lumiscia/lumen-shared";
import { fonts, palette } from "../../src/shared/design/palette.js";
import { rectangle, text } from "../../src/shared/graph/scene.js";
import { beats, bump, ease, ramp, visible } from "../motion.js";

type Hex = `#${string}`;
const open = beats.peel + 0.45;
const shut = beats.close;
const inside = visible(open, shut + 0.05, 0.15);
const tile = { x: 506, y: 456, size: 288 } as const;
const chip = { x: 1000, y: 456, width: 420, height: 170 } as const;

const stripes = (a: Hex, b: Hex, end: [number, number]) => ({
  type: "linear" as const,
  spread: "repeat" as const,
  start: [0, 0] as [number, number],
  end,
  stops: [
    [0, a],
    [0.5, a],
    [0.51, b],
    [1, b],
  ] as [number, Hex][],
});
const firstTexture = stripes(palette.orange, palette.ink, [0.09, 0.09]);
const nextTexture = stripes(palette.blue, palette.paper, [0, 0.08]);

function label(
  composition: Composition,
  content: string,
  x: number,
  y: number,
  color: Hex,
  opacity: string,
  size = 26,
) {
  return text(composition, {
    content,
    position: [x, y],
    font_family: fonts.mono,
    font_size: size,
    color,
    opacity: `=${opacity}` as const,
  });
}

/** A texture tile or value chip that flies in from off-stage and docks. */
function arrival(from: [number, number], to: [number, number], start: number) {
  const fly = ease("out_cubic", start, 0.45);
  return `vec2(${from[0]} + ${to[0] - from[0]} * ${fly}, ${from[1]} + ${to[1] - from[1]} * ${fly})`;
}

/** An incoming copy identical to what is already bound: it merges and nothing is written. */
function match(
  composition: Composition,
  from: [number, number],
  to: [number, number],
  start: number,
  shape: NodeInput<"shape">["params"],
) {
  const merge = ramp(start + 0.45, 0.3);
  return rectangle(composition, {
    ...shape,
    stroke_enabled: true,
    stroke_paint: palette.lime,
    stroke_width: 4,
    position: `=${arrival(from, to, start)}` as const,
    opacity: `=${ramp(start, 0.05)} * (1 - ${merge}) * 0.85` as const,
  });
}

/** A lime ring expands off a resource that was kept. */
function kept(
  composition: Composition,
  x: number,
  y: number,
  width: number,
  height: number,
  at: number,
) {
  const grow = ease("out_cubic", at, 0.5);
  return rectangle(composition, {
    position: [x - 10, y - 10],
    anchor: [width / 2 + 10, height / 2 + 10],
    width: width + 20,
    height: height + 20,
    border_radius: 14,
    fill_enabled: false,
    stroke_enabled: true,
    stroke_paint: palette.lime,
    stroke_width: 5,
    scale: `=vec2(1 + 0.12 * ${grow}, 1 + 0.12 * ${grow})` as const,
    opacity: `=${ramp(at, 0.04)} * (1 - ${grow})` as const,
  });
}

/** The socket outline is assembled when the program opens, and rebuilt when its texture changes. */
function frameBars(composition: Composition): CompositionNode[] {
  const rebuild = bump(beats.frameTwo + 0.35, 0.4);
  const bars: [number, number, number, number][] = [
    [tile.x - 12, tile.y - 12, tile.size + 24, 6],
    [tile.x - 12, tile.y + tile.size + 6, tile.size + 24, 6],
    [tile.x - 12, tile.y - 12, 6, tile.size + 24],
    [tile.x + tile.size + 6, tile.y - 12, 6, tile.size + 24],
  ];
  return bars.map(([x, y, width, height], index) => {
    const along = `${ease("out_back", open + index * 0.05, 0.4)} * (1 - ${rebuild})`;
    const horizontal = width > height;
    return rectangle(composition, {
      position: [x, y],
      anchor: [width / 2, height / 2],
      width,
      height,
      fill_paint: palette.orange,
      scale: (horizontal ? `=vec2(${along}, 1)` : `=vec2(1, ${along})`) as Formula,
      opacity: `=${inside}` as const,
    });
  });
}
type Formula = `=${string}`;

export function sockets(composition: Composition): CompositionNode[] {
  const two = beats.frameTwo;
  const three = beats.frameThree;
  const knock = ramp(two + 0.4, 0.7);
  const tileShape = { width: tile.size, height: tile.size, border_radius: 10 };
  const chipShape = {
    width: chip.width,
    height: chip.height,
    border_radius: 14,
    fill_paint: palette.paper,
  };
  return [
    label(composition, "BIND GROUP", tile.x - 12, 390, palette.paper, inside),
    label(composition, "UNIFORMS", chip.x, 390, palette.paper, inside),
    label(composition, "FRAME 1", 1290, 390, palette.lime, `${inside} * (1 - ${ramp(two, 0.08)})`),
    label(
      composition,
      "FRAME 2",
      1290,
      390,
      palette.lime,
      `${ramp(two + 0.08, 0.08)} * (1 - ${ramp(three, 0.08)})`,
    ),
    label(
      composition,
      "FRAME 3",
      1290,
      390,
      palette.lime,
      `${ramp(three + 0.08, 0.08)} * ${visible(0, shut + 0.05, 0.15)}`,
    ),
    ...frameBars(composition),
    // Frame 2: a new texture arrives and knocks the old one out, so the bind group is rebuilt.
    rectangle(composition, {
      ...tileShape,
      position: `=vec2(${tile.x} + 160 * ${knock}, ${tile.y} + 900 * ${knock} * ${knock})` as const,
      anchor: [tile.size / 2, tile.size / 2],
      rotation: `=38 * ${knock}` as const,
      scale: `=vec2(${ease("out_back", open, 0.4)}, ${ease("out_back", open, 0.4)})` as const,
      fill_paint: firstTexture,
      opacity: `=${inside}` as const,
    }),
    rectangle(composition, {
      ...tileShape,
      position: `=${arrival([-420, tile.y], [tile.x, tile.y], two)}` as const,
      fill_paint: nextTexture,
      opacity: `=${ramp(two, 0.05)} * ${visible(0, shut + 0.05, 0.15)}` as const,
    }),
    // Frame 3: the same texture arrives again and merges into the bound one.
    match(composition, [-420, tile.y], [tile.x, tile.y], three, {
      ...tileShape,
      fill_paint: nextTexture,
    }),
    kept(composition, tile.x, tile.y, tile.size, tile.size, three + 0.45),
    rectangle(composition, {
      ...chipShape,
      position: [chip.x, chip.y],
      anchor: [chip.width / 2, chip.height / 2],
      scale:
        `=vec2(${ease("out_back", open + 0.1, 0.4)}, ${ease("out_back", open + 0.1, 0.4)})` as const,
      opacity: `=${inside}` as const,
    }),
    label(composition, "0.5", chip.x + 34, chip.y + 30, palette.ink, inside, 96),
    ...[0, 1, 2, 3].map((byte) =>
      rectangle(composition, {
        position: [chip.x + byte * 108, chip.y + chip.height + 26],
        width: 96,
        height: 40,
        border_radius: 6,
        fill_paint: palette.paper,
        opacity: `=${inside} * ${ramp(open + 0.2 + byte * 0.05, 0.1)}` as const,
      }),
    ),
    // Frames 2 and 3 carry the same uniform value: it merges and the write is skipped.
    ...[two, three].flatMap((at) => [
      match(composition, [chip.x, -260], [chip.x, chip.y], at + 0.05, chipShape),
      text(composition, {
        content: "0.5",
        position:
          `=${arrival([chip.x + 34, -230], [chip.x + 34, chip.y + 30], at + 0.05)}` as const,
        font_family: fonts.mono,
        font_size: 96,
        color: palette.ink,
        opacity: `=${ramp(at + 0.05, 0.05)} * (1 - ${ramp(at + 0.5, 0.3)}) * 0.85` as const,
      }),
      kept(composition, chip.x, chip.y, chip.width, chip.height, at + 0.5),
    ]),
    label(
      composition,
      "REBUILD",
      tile.x - 12,
      790,
      palette.orange,
      `${ramp(two + 0.9, 0.1)} * (1 - ${ramp(three + 0.3, 0.1)})`,
      30,
    ),
    label(
      composition,
      "REUSE",
      tile.x - 12,
      790,
      palette.lime,
      `${ramp(three + 0.5, 0.1)} * ${visible(0, shut + 0.05, 0.15)}`,
      30,
    ),
    label(
      composition,
      "SKIP WRITE",
      chip.x,
      790,
      palette.lime,
      `${ramp(two + 0.55, 0.1)} * ${visible(0, shut + 0.05, 0.15)}`,
      30,
    ),
  ];
}
