import { expressions as e, nodes as n, type HexColor, type Num } from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import { box, draw, fill, path, stroke } from "./draw.js";
import { place, stack, zoom } from "./layers.js";

const ink = "#05154b";

function label(
  content: string,
  x: number,
  y: number,
  size: number,
  weight: number,
  color: HexColor = ink,
) {
  return fill(
    n.text_2d({
      content,
      font_family: fonts.Inter,
      font_size: size,
      font_weight: weight,
      position: [x, y],
      alignment_horizontal: "center",
      alignment_vertical: "middle",
      letter_spacing: -0.8,
    }),
    color,
  );
}

function desktop(power: Num) {
  const blue = n.background({
    paint: {
      type: "linear",
      start: [0, 0.2],
      end: [0, 0.85],
      stops: [
        [0, "#082d9a"],
        [0.39, "#116ae7"],
        [0.67, "#082ba0"],
        [1, "#071864"],
      ],
    },
  });
  const waves = n.instance_2d({
    count: 23,
    position: e.vec2(e.num(power).mul(-44), e.instance.mul(9).add(557)),
    drawing: stroke(path("M180 100 C680 -250 921 327 1690 -50"), "#5de9ff", 3),
    opacity: e.sin(e.instance.mul(0.14)).mul(0.43),
  });
  return stack(blue, draw(waves));
}

export function installer(power: Num, centerY: number) {
  const open = e.smoothstep(0.27, 0.69, power).mul(0.99).add(0.01);
  const progress = e.smoothstep(0.45, 3.6, power);
  const bar = n.instance_2d({
    count: 19,
    position: e.vec2(e.instance.mul(19).add(873), 719),
    opacity: e.when(e.instance.lt(progress.mul(19)), 1, 0),
    drawing: fill(box(0, 0, 16, 35), {
      type: "linear",
      start: [0, 0],
      end: [0, 1],
      stops: [
        [0, "#21aa28"],
        [0.28, "#8bf770"],
        [0.65, "#26c53a"],
        [1, "#079b19"],
      ],
    }),
  });
  const close = box(1246, 469, 43, 43, 7);
  const track = box(863, 710, 380, 53, 5);
  const window = draw(
    fill(box(608, 457, 704, 412, 14), {
      type: "linear",
      start: [0, 0],
      end: [0, 0.16],
      stops: [
        [0, "#64aaff"],
        [0.13, "#1352f6"],
        [0.82, "#0638d3"],
        [1, "#0c39e6"],
      ],
    }),
    fill(box(614, 523, 692, 340, 6), "#f1eee1"),
    label("Lumen Setup", 755, 490, 36, 760, "#ffffff"),
    fill(close, "#f3431c"),
    stroke(close, "#fff5ed", 2.5),
    stroke(path("M1256 479L1279 502 M1279 479L1256 502"), "#ffffff", 4),
    label("Installing Lumen...", 1054, 600, 43, 760),
    label("Rendering commercial.mp4", 1054, 667, 30, 570),
    fill(track, "#fbfbfb"),
    stroke(track, "#858580", 3),
    bar,
  );
  const cover = place("media/packaging/cover.png", 709, 693, 0.148, 0, { scale_y: 0.212 });
  const setup = zoom(stack(window, cover), open, {
    custom_pivot: true,
    pivot_x: 960,
    pivot_y: centerY,
  });
  return stack(desktop(power), setup);
}
