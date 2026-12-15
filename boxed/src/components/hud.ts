import {
  expressions as e,
  nodes as n,
  type Num,
  type NodeProps,
  type HexColor,
} from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import { draw, fill, group, oval, placed, stroke } from "./draw.js";

const gold = "#ffda17";
const white = "#ffffff";
const shadow = "#261053";

function label(content: NonNullable<NodeProps<"text_2d">["content"]>, x: number, color: HexColor) {
  const type = n.text_2d({
    content,
    position: [x, 0],
    font_family: fonts["Geist Mono"],
    font_weight: 900,
    font_size: 21,
    alignment_horizontal: "left",
    alignment_vertical: "middle",
    letter_spacing: 1.3,
  });
  return group(
    placed(stroke(type, shadow, 2.5), 1, 2),
    stroke(type, color, 0.8),
    fill(type, color),
  );
}

export function hud(count: Num, bounce: Num) {
  const coin = oval(0, 0, 14);
  const scale = e.num(bounce).mul(0.07).add(1);
  const digits = e.concat("0", e.format(count, 0));
  return draw(
    placed(group(label("2D", 0, gold), label("SPRITES", 42, white)), 44, 40),
    placed(group(stroke(coin, "#ff9200", 6), stroke(coin, white, 3)), 237, 40, 0, scale),
    placed(group(label("x", 0, white), label(digits, 14, gold)), 254, e.num(40).sub(bounce)),
  );
}
