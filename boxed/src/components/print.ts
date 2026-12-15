import { nodes as n, type Num } from "@lumiscia/lumen-shared";
import { fonts } from "../media.js";
import { box, draw, fill, group, path, placed, stroke } from "./draw.js";
import { image } from "./layers.js";

function headline(content: string, y: number, size: number) {
  return n.text_2d({
    content,
    position: [0, y],
    font_family: fonts.Anton,
    font_weight: 400,
    font_size: size,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
  });
}

// The two offers share a 22-point foil sticker.
const points = Array.from({ length: 44 }, (_, i) => {
  const a = (i * Math.PI) / 22;
  const r = i % 2 === 0 ? 287 : 338;
  return [Math.cos(a) * r, Math.sin(a) * r].join(" ");
});
const shape = path("M" + points.join(" L") + " Z");
const foil = group(
  stroke(shape, "#ffffff", 39),
  stroke(shape, "#f32f09", 25),
  fill(shape, {
    type: "radial",
    center: [0.5, 0.43],
    radius: 0.54,
    stops: [
      [0, "#fff864"],
      [0.64, "#ffbe0d"],
      [1, "#fa6a00"],
    ],
  }),
);
function red(content: string, y: number, size: number) {
  const type = headline(content, y, size);
  return group(placed(fill(type, "#ffffff"), 5, 8), fill(type, "#d91004"));
}
export function sticker(offer: "code" | "price", x: Num, y: Num, scale: Num, angle: Num) {
  const words =
    offer === "code"
      ? group(red("VIDEO", -77, 169), red("BY CODE!", 85, 127))
      : group(fill(headline("OPEN SOURCE", -124, 64), "#081542"), red("$0.00", 30, 197));
  return draw(placed(group(foil, words), x, y, angle, scale));
}

export function guideCover() {
  const cover = image("media/packaging/guide.png");
  const imprint = draw(
    fill(box(0, 784, 896, 224), "#ffffff"),
    placed(fill(headline("TYPESCRIPT + RUST", 892, 100), "#051346"), 448, 0),
    fill(box(0, 1008, 896, 112), "#061548"),
    placed(fill(headline("QUICK START GUIDE", 1063, 65), "#ffffff"), 448, 0),
  );
  return n.merge({
    base: cover,
    overlay: n.crop({ source: imprint, x: 0, y: 0, width: 896, height: 1120 }),
  });
}
export function sourceTitle(appear: Num) {
  const chrome = fill(headline("SOURCE CODE", 0, 254), {
    type: "linear",
    start: [0, 0],
    end: [0, 1],
    stops: [
      [0, "#7999db"],
      [0.44, "#ffffff"],
      [0.5, "#122965"],
      [0.91, "#f6ffff"],
      [1, "#90c4ff"],
    ],
  });
  const gold = n.fill_2d({
    geometry: headline("INCLUDED!", 0, 317),
    opacity: appear,
    paint: {
      type: "linear",
      start: [0, 0],
      end: [0, 1],
      stops: [
        [0, "#fff457"],
        [1, "#ff9600"],
      ],
    },
  });
  return draw(placed(chrome, 960, 560), placed(gold, 960, 845));
}
