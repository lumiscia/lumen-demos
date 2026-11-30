import { ease, nodes as n, pathPoint, tween, vec2, when } from "@lumiscia/lumen-sdk";

import { circle, fill, render, stack, type Drawing, type Raster } from "../components/draw.js";
import { enter, rise } from "../components/motion.js";
import { baseline, numeral, sizeToWidth, words } from "../components/type.js";
import { RECAP } from "../data.js";
import { signed } from "../lib/format.js";
import { fitRoute, type Box } from "../lib/route.js";
import { fade, GROTESK, INK, MARGIN, NUMERAL, PAPER, SIGNAL, W } from "../theme.js";

const MAP: Box = { x: 1110, y: 150, w: W - MARGIN - 1110, h: 840 };
/** Width of the left column the name and the time share. */
const LW = 960;

/** Small L-shaped crop marks at the map's corners, as one outline. */
function cropMarks(t0: number): Drawing {
  const [arm, half] = [34, 1.5];
  const corners = [
    [MAP.x, MAP.y, 1, 1],
    [MAP.x + MAP.w, MAP.y, -1, 1],
    [MAP.x, MAP.y + MAP.h, 1, -1],
    [MAP.x + MAP.w, MAP.y + MAP.h, -1, -1],
  ] as const;
  const data = corners
    .map(([x, y, sx, sy]) => {
      const [x0, x1, xa] = [x - half * sx, x + half * sx, x + arm * sx];
      const [y0, y1, ya] = [y - half * sy, y + half * sy, y + arm * sy];
      return `M ${x0} ${y0} H ${xa} V ${y1} H ${x1} V ${ya} H ${x0} Z`;
    })
    .join(" ");
  return fill(n.path_2d({ data }), fade(INK, 0.45), { opacity: enter(t0 + 6, 14) });
}

/** The route faint and dashed, drawn on over it from the start, with a runner dot at the head. */
function map(t0: number): Drawing[] {
  const route = fitRoute(RECAP.route, {
    x: MAP.x + 50,
    y: MAP.y + 50,
    w: MAP.w - 100,
    h: MAP.h - 100,
  });
  const path = n.path_2d({ data: route.data });
  const drawn = tween(0, 1, t0 + 6, 40, ease.inOutCubic);
  const start = enter(t0 + 6, 12);
  return [
    cropMarks(t0),
    n.stroke_2d({
      geometry: path,
      paint: fade(INK, 0.16),
      width: 5,
      dash: [12, 12],
      opacity: enter(t0 + 4, 16),
    }),
    n.stroke_2d({ geometry: path, paint: SIGNAL, width: 20, trim_end: drawn }),
    fill(circle(route.start, 48), INK, { opacity: start }),
    fill(circle(route.start, 20), PAPER, { opacity: start }),
    fill(circle(pathPoint(route.data, drawn), 44), INK, {
      opacity: when(drawn.gt(0.001).and(drawn.lt(0.999)), 1, 0),
    }),
  ];
}

/** "Riverside loop" and the fastest 5k on the left, the route drawn on as a line on the right. */
export function route(t0: number): Raster {
  const { topRoute, fastest5k, fastest5kGain } = RECAP;
  const size = sizeToWidth(fastest5k, NUMERAL, LW, 620);
  const at = t0 + 18;
  return stack(
    render(...map(t0)),
    words({
      content: topRoute,
      font_weight: 800,
      font_size: 128,
      letter_spacing: -5.5,
      color: INK,
      max_width: LW,
      max_lines: 1,
      fit: "shrink",
      position: [MARGIN - 4, baseline(GROTESK, 128, 210)],
      ...rise(t0 + 8, { by: 70, stagger: 1 }),
    }),
    words({
      content: [
        { text: "fastest 5k  ", color: INK },
        { text: signed(fastest5kGain), color: SIGNAL },
      ],
      font_weight: 800,
      font_size: 100,
      letter_spacing: -3.5,
      max_width: LW,
      max_lines: 1,
      position: [MARGIN - 2, baseline(GROTESK, 100, 440)],
      ...rise(at, { by: 50 }),
    }),
    numeral({
      content: fastest5k,
      font_size: size,
      color: INK,
      position: vec2(MARGIN - 8, baseline(NUMERAL, size, 600)),
      ...rise(at + 4, { by: 160, stagger: 2.5, frames: 24 }),
    }),
  );
}
