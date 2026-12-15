import { type HexColor } from "@lumiscia/lumen-shared";
import { draw, fill, group, path, placed } from "./draw.js";
import { stack } from "./layers.js";
import { beat } from "./motion.js";
import { sunsetSky, water } from "../shaders/sunset.js";

function hills(layer: number, speed: number, color: HexColor) {
  const ridge = Array.from({ length: 121 }, (_, i) => {
    const x = i * 4;
    const y =
      142 + 8 * layer + 10 * Math.sin(x / 16 + layer) + 3 * Math.sin(x / 5.45) + Math.sin(x * 0.7);
    return `L${x} ${Math.round(y)}`;
  });
  return placed(fill(path(`M0 175 ${ridge.join(" ")} L480 175 Z`), color), beat.mul(-speed), 0);
}

const ink = "#110638";
const frond = fill(path("M0 0 Q18 -16 41 6 L29 1 L31 5 L21 0 L22 4 L13 0 L8 3 Z"), ink);
const palm = group(
  fill(path("M-77 0 Q-46 -8 -33 -10 Q-5 -22 24 -12 L58 -6 L74 0 Z"), ink),
  fill(path("M-4 -9 Q-3 -52 15 -77 L18 -76 Q3 -48 4 -9 Z"), ink),
  ...[-1, 1].flatMap((side) =>
    [-24, 9, 39].map((angle, i) =>
      placed(frond, 16, -75, side * angle, side * (1.12 - i * 0.1), 1),
    ),
  ),
);

export function sunset() {
  const sun = { beat, sunX: beat.mul(9.36).add(142) };
  return stack(
    sunsetSky.node(sun),
    draw(hills(0, 10.8, "#751c91"), hills(1, 20.4, "#571279"), hills(2, 30, "#39085d")),
    water.node(sun),
    draw(
      placed(palm, beat.mul(-57.6).add(257), 168),
      placed(palm, beat.mul(-80.4).add(63), 169, 0, -0.86, 0.88),
      placed(palm, beat.mul(-80.4).add(604), 169, 0, -1.15, 1.04),
    ),
  );
}
