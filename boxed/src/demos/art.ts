import {
  expressions as e,
  nodes as n,
  type HexColor,
  type NodeProps,
  type Num,
} from "@lumiscia/lumen-shared";
import { framesPerBeat, shotBeats } from "../timing.js";
import { fill, path } from "../components/draw.js";
import { fonts } from "../media.js";

export { bg, stack, type Raster } from "../components/layers.js";

export {
  group,
  draw,
  fill,
  stroke,
  box,
  oval,
  path,
  placed,
  type Drawing,
  type Geo,
} from "../components/draw.js";
export const ink = "#191044",
  cream = "#fff6d9",
  pink = "#ff2976",
  gold = "#ffcb19",
  aqua = "#46f3ed",
  blue = "#283ce6",
  grape = "#782ae0";
export const shotFrame = e.mod(e.frame, shotBeats * framesPerBeat);
export const beat = shotFrame.div(framesPerBeat);
export const kick = e.out_cubic(e.fract(beat)).oneMinus();
type TextProps = NodeProps<"text">;

export function lettering(
  content: NonNullable<TextProps["content"]>,
  x: Num,
  y: Num,
  size: NonNullable<TextProps["font_size"]>,
  color: NonNullable<TextProps["color"]>,
  extra: Partial<TextProps> = {},
) {
  return n.text({
    content,
    position: e.vec2(x, y),
    font_family: fonts.Inter,
    font_size: size,
    font_weight: 900,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    color,
    ...extra,
  });
}

const sparkle = path("M 0 -37 Q 2 -2 30 0 Q 2 2 0 37 Q -2 2 -30 0 Q -2 -2 0 -37 Z");
const ray = path("M0 0 L-180 -1600 L0 -1600 Z");

export function sparkles(paint: HexColor, count = 40) {
  const size = e
    .sin(shotFrame.mul(0.29).add(e.instance.mul(32.3)))
    .mul(0.45)
    .add(0.73);
  return n.instance_2d({
    count,
    drawing: fill(sparkle, paint),
    position: e.vec2(e.random(4, e.instance).mul(1920), e.random(11, e.instance).mul(1440)),
    scale: e.vec2(size, size),
  });
}

export function rays(paint: HexColor, count = 28) {
  return n.instance_2d({
    drawing: fill(ray, paint),
    count,
    position: [960, 690],
    rotation: e.instance.mul(360 / count).add(shotFrame.mul(0.69)),
  });
}
