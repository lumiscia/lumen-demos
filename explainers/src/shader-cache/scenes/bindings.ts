import { expressions as e } from "@lumiscia/lumen-shared";
import { eased, ramp } from "../../lib/clock.js";
import { rect, typeset, type Drawing } from "../../lib/draw.js";
import { fonts, palette } from "../../theme.js";
import { arrival, kept, label, match, stripes } from "../components/binding.js";
import type { Slot } from "../components/binding.js";
import { bump, visible } from "../lib/motion.js";
import { beats } from "../timing.js";

const open = beats.peel + 0.45;
const shut = beats.close;
const inside = visible(open, shut + 0.05, 0.15);
const untilShut = visible(0, shut + 0.05, 0.15);
const tile = { x: 506, y: 456, size: 288 } as const;
const chip = { x: 1000, y: 456, width: 420, height: 170 } as const;
const firstTexture = stripes(palette.orange, palette.ink, [0.09, 0.09]);
const nextTexture = stripes(palette.blue, palette.paper, [0, 0.08]);
const tileSlot: Slot = { width: tile.size, height: tile.size, border_radius: 10 };
const chipSlot: Slot = { width: chip.width, height: chip.height, border_radius: 14 };

/** The socket outline is assembled when the program opens, and rebuilt when its texture changes. */
function socket(): Drawing[] {
  const rebuild = bump(beats.frameTwo + 0.35, 0.4);
  const bars: [number, number, number, number][] = [
    [tile.x - 12, tile.y - 12, tile.size + 24, 6],
    [tile.x - 12, tile.y + tile.size + 6, tile.size + 24, 6],
    [tile.x - 12, tile.y - 12, 6, tile.size + 24],
    [tile.x + tile.size + 6, tile.y - 12, 6, tile.size + 24],
  ];
  return bars.map(([x, y, width, height], index) => {
    const along = eased("out_back", open + index * 0.05, 0.4).mul(rebuild.oneMinus());
    return rect(
      {
        position: [x, y],
        anchor: [width / 2, height / 2],
        width,
        height,
        scale: width > height ? e.vec2(along, 1) : e.vec2(1, along),
      },
      { fill: palette.orange, opacity: inside },
    );
  });
}

/** Inside the opened S program: its bind group and uniforms across three frames. */
export function bindings(): Drawing[] {
  const two = beats.frameTwo;
  const three = beats.frameThree;
  const knock = ramp(two + 0.4, 0.7);
  const pop = eased("out_back", open, 0.4);
  const chipPop = eased("out_back", open + 0.1, 0.4);
  const frameLabel = (content: string, opacity: typeof inside) =>
    label(content, [1290, 390], palette.lime, opacity);
  return [
    label("BIND GROUP", [tile.x - 12, 390], palette.paper, inside),
    label("UNIFORMS", [chip.x, 390], palette.paper, inside),
    frameLabel("FRAME 1", inside.mul(ramp(two, 0.08).oneMinus())),
    frameLabel("FRAME 2", ramp(two + 0.08, 0.08).mul(ramp(three, 0.08).oneMinus())),
    frameLabel("FRAME 3", ramp(three + 0.08, 0.08).mul(untilShut)),
    ...socket(),
    // Frame 2: a new texture arrives and knocks the old one out, so the bind group is rebuilt.
    rect(
      {
        ...tileSlot,
        position: e.vec2(knock.mul(160).add(tile.x), knock.mul(900).mul(knock).add(tile.y)),
        anchor: [tile.size / 2, tile.size / 2],
        rotation: knock.mul(38),
        scale: e.vec2(pop, pop),
      },
      { fill: firstTexture, opacity: inside },
    ),
    rect(
      { ...tileSlot, position: arrival([-420, tile.y], [tile.x, tile.y], two) },
      { fill: nextTexture, opacity: ramp(two, 0.05).mul(untilShut) },
    ),
    // Frame 3: the same texture arrives again and merges into the bound one.
    match([-420, tile.y], [tile.x, tile.y], three, tileSlot, { fill: nextTexture }),
    kept([tile.x, tile.y], tile.size, tile.size, three + 0.45),
    rect(
      {
        ...chipSlot,
        position: [chip.x, chip.y],
        anchor: [chip.width / 2, chip.height / 2],
        scale: e.vec2(chipPop, chipPop),
      },
      { fill: palette.paper, opacity: inside },
    ),
    label("0.5", [chip.x + 34, chip.y + 30], palette.ink, inside, 96),
    ...[0, 1, 2, 3].map((byte) =>
      rect(
        {
          position: [chip.x + byte * 108, chip.y + chip.height + 26],
          width: 96,
          height: 40,
          border_radius: 6,
        },
        { fill: palette.paper, opacity: inside.mul(ramp(open + 0.2 + byte * 0.05, 0.1)) },
      ),
    ),
    // Frames 2 and 3 carry the same uniform value: it merges and the write is skipped.
    ...[two, three].flatMap((at) => [
      match([chip.x, -260], [chip.x, chip.y], at + 0.05, chipSlot, { fill: palette.paper }),
      typeset(
        {
          content: "0.5",
          position: arrival([chip.x + 34, -230], [chip.x + 34, chip.y + 30], at + 0.05),
          font_family: fonts.mono,
          font_size: 96,
        },
        {
          fill: palette.ink,
          opacity: ramp(at + 0.05, 0.05)
            .mul(ramp(at + 0.5, 0.3).oneMinus())
            .mul(0.85),
        },
      ),
      kept([chip.x, chip.y], chip.width, chip.height, at + 0.5),
    ]),
    label(
      "REBUILD",
      [tile.x - 12, 790],
      palette.orange,
      ramp(two + 0.9, 0.1).mul(ramp(three + 0.3, 0.1).oneMinus()),
      30,
    ),
    label("REUSE", [tile.x - 12, 790], palette.lime, ramp(three + 0.5, 0.1).mul(untilShut), 30),
    label("SKIP WRITE", [chip.x, 790], palette.lime, ramp(two + 0.55, 0.1).mul(untilShut), 30),
  ];
}
