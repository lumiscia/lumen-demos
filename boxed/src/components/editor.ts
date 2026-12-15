import {
  expressions as e,
  nodes as n,
  type HexColor,
  type NodeProps,
} from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import { editorStart, runClick } from "../timing.js";
import { box, draw, fill, group, path, placed, stroke } from "./draw.js";
import { beat } from "./motion.js";
import { stack } from "./layers.js";

const ink = "#101424";
const paper = "#fffef8";
const silver = "#dedbd1";
const clock = beat.sub(editorStart);

function label(
  content: NonNullable<NodeProps<"text_2d">["content"]>,
  x: number,
  y: number,
  size: number,
  color: HexColor = ink,
  align: "left" | "right" = "left",
  weight = 710,
) {
  return fill(
    n.text_2d({
      content,
      font_family: fonts.Inter,
      font_size: size,
      font_weight: weight,
      position: [x, y],
      alignment_horizontal: align,
      alignment_vertical: "middle",
    }),
    color,
  );
}

function toolbar() {
  const down = beat.gte(runClick).and(beat.lt(runClick + 0.4));
  const offset = e.when(down, 4, 0);
  const button = group(
    fill(box(0, 0, 150, 61), e.when(down, e.hex("#ffffff"), e.hex("#625f59"))),
    fill(box(0, 0, 146, 57), e.when(down, e.hex("#625f59"), e.hex("#ffffff"))),
    fill(box(4, 4, 142, 53), e.when(down, e.hex("#c4c1b8"), e.hex(silver))),
    placed(
      group(fill(path("M20 11 L20 48 L51 29 Z"), "#096522"), label("Run", 60, 30, 36)),
      offset,
      offset,
    ),
  );
  const close = box(1234, 393, 45, 45, 5);
  return group(
    fill(box(510, 312, 900, 700), "#0836a5"),
    fill(box(510, 366, 900, 92), {
      type: "linear",
      start: [0, 0],
      end: [1, 0],
      stops: [
        [0, "#062482"],
        [1, "#1362d9"],
      ],
    }),
    fill(box(630, 394, 51, 47), "#ffffff"),
    label("TS", 636, 418, 33, "#07349a"),
    label("arcade.ts - Lumen", 702, 417, 42, "#ffffff"),
    fill(close, "#bd311b"),
    stroke(close, paper, 3),
    stroke(path("M1245 404 L1268 427 M1245 427 L1268 404"), paper, 5),
    fill(box(531, 458, 858, 503), silver),
    label("File     Edit     View     Build", 620, 496, 35),
    placed(button, 1137, 466),
  );
}

const span = (text: string, color: HexColor = ink) => ({ text, color });
const lines = [
  [span("nodes.merge", "#002da7"), span("({")],
  [span("  base: sunset,")],
  [span("  overlay: dolphin("), span("e.frame", "#002da7"), span("),")],
  [span("  mask: waterline,")],
  [span("})")],
];

function sheet() {
  const active = e.floor(clock.mul(1.5)).clamp(0, 2);
  return group(
    fill(box(525, 535, 873, 305), paper),
    fill(box(525, 535, 110, 305), "#ebe9df"),
    fill(box(634, 535, 2, 305), "#9a9993"),
    placed(fill(box(0, 0, 735, 59), "#ffe59a"), 636, active.mul(60).add(538)),
    ...lines.map((_, i) => label(String(i + 1), 594, 568 + i * 60, 32, "#626050")),
    fill(box(525, 839, 873, 4), "#817c70"),
    fill(box(525, 843, 873, 3), paper),
    label("TypeScript", 625, 888, 32),
    label(e.when(beat.gte(runClick), "Running...", "Ready"), 1275, 888, 32, ink, "right", 660),
  );
}

export function editor() {
  const listing = lines.map((content, i) =>
    n.text({
      content,
      font_family: fonts["Geist Mono"],
      font_size: 39,
      font_weight: 660,
      letter_spacing: -0.35,
      position: [650, 567 + 60 * i],
      alignment_horizontal: "left",
      alignment_vertical: "middle",
      color: ink,
    }),
  );
  const reach = e.in_out_cubic(clock.sub(1.75).div(1.38).clamp(0, 1));
  const pointer = path("M0 0 L0 65 L17 49 L31 79 L45 72 L31 43 L55 43 Z");
  const cursor = placed(
    group(stroke(pointer, ink, 8), fill(pointer, "#ffffff")),
    e.lerp(1037, 1207, reach),
    e.lerp(1040, 509, reach),
  );
  // Keep the sheet on its own layer to preserve antialiasing around the bevels.
  return stack(draw(toolbar()), draw(sheet()), ...listing, draw(cursor));
}
