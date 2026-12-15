import { expressions as e, nodes as n } from "@lumiscia/lumen-shared";
import { beat } from "../components/motion.js";
import { fade, stack } from "../components/layers.js";
import { box, draw, fill, group, path, placed, stroke } from "../components/draw.js";
import { cloud } from "../components/clouds.js";
import { sea } from "../shaders/sea.js";
import { startBeat, shotBeats } from "../timing.js";
import { depth } from "./depth.js";

// A strip of sand, two ridgelines and sunlit facets, anchored at the waterline.
const ridge = path(
  "M-505 0 L-414 -45 L-363 -121 L-303 -135 L-220 -248 L-158 -215 L-49 -361 Q14 -438 77 -338 L135 -269 L195 -250 L253 -143 L325 -140 L447 -30 L505 0 Z",
);
const island = group(
  fill(box(-524, -17, 1048, 38, 19), "#34fdfa"),
  fill(box(-503, -30, 1006, 33, 14), "#fff6af"),
  stroke(ridge, "#81f599", 18),
  fill(ridge, {
    type: "linear",
    start: [0, 0],
    end: [0, 1],
    stops: [
      [0, "#54de68"],
      [1, "#12845a"],
    ],
  }),
  fill(
    path(
      "M-505 0 L-363 -121 L-303 -135 L-220 -248 L-158 -215 L-49 -361 L-10 -395 L-24 -224 L36 -159 L77 0 Z",
    ),
    "#115567",
  ),
  fill(
    path(
      "M-220 -248 L-153 -162 L-100 -127 L-15 0 L-257 0 L-280 -97 Z M100 0 L205 -124 L256 -72 L369 0 Z",
    ),
    "#109167",
  ),
  fill(path("M-10 -395 L74 -337 L135 -269 L195 -250 L253 -143 L119 -202 L69 -276 Z"), "#8af476"),
  fill(path("M-475 0 Q-384 -91 -303 -38 Q-232 -131 -165 -62 Q-111 -56 -61 0 Z"), "#187258"),
  fill(box(-523, 0, 1046, 10, 5), "#ffffff"),
);

export function flight() {
  const start = startBeat("TEXT MASKS");
  const t = beat.sub(start).clamp(0, 2 * shotBeats);
  const bob = e.sin(t.mul(2)).mul(-0.04);
  const y = (base: number) => bob.mul(1440).add(base);
  // Wrap each object off camera. Speeds are in pixels per beat.
  function drift(x: number, speed: number, span = 3240) {
    const offset = t.mul(-speed).add(x + 760);
    return offset.sub(e.floor(offset.div(span)).mul(span)).sub(760);
  }
  function land(
    x: number,
    base: number,
    width: number,
    height: number,
    speed: number,
    mirror = false,
  ) {
    return placed(
      island,
      drift(x, speed, 4040),
      y(base),
      0,
      (mirror ? -width : width) / 1048,
      height / 400,
    );
  }
  const clouds = draw(
    cloud(drift(234, 118), y(264), 528, 302),
    cloud(drift(1352, 124), y(316), 597, 369),
    cloud(drift(2406, 139), y(208), 453, 252),
    cloud(drift(839, 336), y(576), 621, 377),
    cloud(drift(2160, 371), y(484), 706, 428),
  );
  const coast = draw(
    land(235, 895, 836, 261, 245),
    land(2180, 895, 1030, 308, 245, true),
    land(1094, 1054, 1254, 454, 500, true),
    land(3103, 1054, 1080, 361, 500),
    land(-322, 1220, 1470, 496, 758),
    land(1750, 1220, 1357, 517, 758, true),
  );
  const foreground = draw(
    cloud(drift(400, 2200, 3500), y(1520), 1210, 621),
    cloud(drift(2080, 2400, 3500), y(1660), 1275, 613),
  );
  return stack(
    sea.node({ beat: t, horizon: bob }),
    clouds,
    coast,
    n.resize({ source: depth(start), width: 1920, height: 1440 }),
    fade(foreground, e.when(t.lt(shotBeats), 1, 0)),
  );
}
