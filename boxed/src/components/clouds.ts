import { expressions as e, nodes as n, type Num } from "@lumiscia/lumen-shared";
import { draw, fill, group, path, placed, stroke } from "./draw.js";
import { stack } from "./layers.js";

// Local origin at the centre of the cloud base.
const outline = path(
  "M-222 0 C-280 -76 -224 -192 -139 -155 C-117 -327 79 -350 109 -192 C198 -237 287 -102 226 0 Z",
);
const cumulus = group(
  stroke(outline, "#f5ffff", 34),
  fill(outline, {
    type: "linear",
    start: [0, 0],
    end: [0, 1],
    stops: [
      [0, "#ffffff"],
      [0.44, "#dffbff"],
      [1, "#82e7fa"],
    ],
  }),
  fill(path("M-218 0 Q-177 -94 -105 -65 Q-42 -169 56 -76 Q163 -107 217 0 Z"), "#45d2ef47"),
);

export function cloud(x: Num, y: Num, width: number, height: number) {
  return placed(cumulus, x, y, 0, width / 500, height / 320);
}

export function desktopSky(time: Num) {
  const sky = n.background({
    paint: {
      type: "linear",
      start: [0, 0],
      end: [0, 1],
      stops: [
        [0, "#1657dc"],
        [0.68, "#81ceff"],
        [1, "#e6faff"],
      ],
    },
  });
  const drift = (x: number, y: number, width: number, speed: number) =>
    cloud(e.num(time).mul(-speed).add(x), y, width, width * 0.34);
  const bank = draw(
    drift(120, 214, 650, 51),
    drift(741, 112, 430, 29),
    drift(1564, 250, 610, 36),
    drift(2228, 140, 590, 46),
    drift(260, 556, 446, 72),
    drift(1975, 510, 686, 68),
  );
  return stack(sky, n.blur({ source: bank, radius: 24 }));
}
