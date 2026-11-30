import { ease, nodes as n, pathPoint, tween, vec2, when } from "@lumiscia/lumen-shared";

import { RECAP } from "./data.js";
import { enter, rise, sizeFor, stack, topForCap, type Layer } from "./kit.js";
import { fitRoute, type Box } from "./path.js";
import { fade, GROTESK, INK, MARGIN, NUMERAL, PAPER, SIGNAL, W } from "./theme.js";

const MAP: Box = { x: 1110, y: 150, w: W - MARGIN - 1110, h: 840 };
const LW = 960;

/** Small L-shaped crop marks at the corners of the map. */
function cropMarks(t0: number): Layer {
  const arm = 34;
  const paint = fade(INK, 0.45);
  const corners = [
    [MAP.x, MAP.y, 1, 1],
    [MAP.x + MAP.w, MAP.y, -1, 1],
    [MAP.x, MAP.y + MAP.h, 1, -1],
    [MAP.x + MAP.w, MAP.y + MAP.h, -1, -1],
  ] as const;
  const opacity = enter(t0 + 6, 14);
  return stack(
    ...corners.flatMap(([x, y, sx, sy]) => [
      n.shape({
        position: [sx > 0 ? x : x - arm, y - 1.5],
        width: arm,
        height: 3,
        fill_paint: paint,
        opacity,
      }),
      n.shape({
        position: [x - 1.5, sy > 0 ? y : y - arm],
        width: 3,
        height: arm,
        fill_paint: paint,
        opacity,
      }),
    ]),
  );
}

/** The route drawn on from its start, with a runner dot at the head. */
function map(t0: number): Layer {
  const route = fitRoute(RECAP.route, {
    x: MAP.x + 50,
    y: MAP.y + 50,
    w: MAP.w - 100,
    h: MAP.h - 100,
  });
  const drawn = tween(0, 1, t0 + 6, 40, ease.inOutCubic);
  const head = pathPoint(route.data, drawn);
  const [sx, sy] = route.start;
  return stack(
    cropMarks(t0),
    n.path({
      data: route.data,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: fade(INK, 0.16),
      stroke_width: 5,
      stroke_dash: [12, 12],
      opacity: enter(t0 + 4, 16),
    }),
    n.path({
      data: route.data,
      fill_enabled: false,
      stroke_enabled: true,
      stroke_paint: SIGNAL,
      stroke_width: 20,
      trim_end: drawn,
    }),
    n.shape({
      geometry_kind: "ellipse",
      position: [sx - 24, sy - 24],
      width: 48,
      height: 48,
      fill_paint: INK,
      opacity: enter(t0 + 6, 12),
    }),
    n.shape({
      geometry_kind: "ellipse",
      position: [sx - 10, sy - 10],
      width: 20,
      height: 20,
      fill_paint: PAPER,
      opacity: enter(t0 + 6, 12),
    }),
    n.shape({
      geometry_kind: "ellipse",
      position: head.sub([22, 22]),
      width: 44,
      height: 44,
      fill_paint: INK,
      opacity: when(drawn.gt(0.001).and(drawn.lt(0.999)), 1, 0),
    }),
  );
}

/** "-1:12" with a true minus. */
const signed = (gain: string): string => gain.replace(/^-/, "−");

/** "Riverside loop" and the fastest 5k on the left, the route drawn on as a line on the right. */
export function route(t0: number): Layer {
  const { topRoute, fastest5k, fastest5kGain } = RECAP;
  const size = sizeFor(fastest5k, NUMERAL, LW, 620);
  const at = t0 + 18;
  return stack(
    n.text({
      content: topRoute,
      font_family: GROTESK.family,
      font_weight: 800,
      font_size: 128,
      letter_spacing: -5.5,
      color: INK,
      max_width: LW,
      max_lines: 1,
      fit: "shrink",
      position: vec2(MARGIN - 4, topForCap(GROTESK, 128, 210)),
      ...rise(t0 + 8, 70, 1),
    }),
    n.text({
      content: [
        { text: "fastest 5k  ", color: INK },
        { text: signed(fastest5kGain), color: SIGNAL },
      ],
      font_family: GROTESK.family,
      font_weight: 800,
      font_size: 100,
      letter_spacing: -3.5,
      max_width: LW,
      max_lines: 1,
      position: vec2(MARGIN - 2, topForCap(GROTESK, 100, 440)),
      ...rise(at, 50),
    }),
    n.text({
      content: fastest5k,
      font_family: NUMERAL.family,
      font_size: size,
      color: INK,
      render_mode: "msdf",
      position: vec2(MARGIN - 8, topForCap(NUMERAL, size, 600)),
      ...rise(at + 4, 160, 2.5, 24),
    }),
    map(t0),
  );
}
