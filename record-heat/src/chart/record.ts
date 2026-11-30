import { ease, frame, mod, nodes as n, tween, when } from "@lumiscia/lumen-sdk";

import { CALLOUT_AT, leaving, OUT_AT, PULSE_AT } from "../beats.js";
import { circle, group, type Drawing, type Raster } from "../components/draw.js";
import { riseIn } from "../components/rise-in.js";
import { RECORD } from "../facts.js";
import { signed } from "../lib/signed.js";
import { FIGURES, INK, PAPER, SANS, WARM } from "../theme.js";
import { pointOf } from "./scale.js";

const point = pointOf(RECORD.year);

/** The record year's dot, with a ring that ripples out twice through the hold. */
export function recordMark(): Drawing {
  const period = (OUT_AT - PULSE_AT) / 2;
  const phase = mod(frame.sub(PULSE_AT), period).div(period);
  const holding = when(frame.gte(PULSE_AT).and(frame.lt(OUT_AT)), 1, 0);
  const ring = n.stroke_2d({
    geometry: n.offset_2d({ geometry: circle(point.x, point.y, 20), offset: phase.mul(22) }),
    paint: WARM,
    width: 2,
    opacity: phase.sub(1).mul(-0.6).mul(holding),
  });
  const grow = tween(0, 1, CALLOUT_AT - 2, 12, ease.outCubic).mul(leaving);
  const dot = circle(point.x, point.y, 22, grow);
  return group(
    ring,
    n.fill_2d({ geometry: dot, paint: WARM }),
    n.stroke_2d({ geometry: dot, paint: PAPER, width: 3 }),
  );
}

/** The record's year and anomaly, set left of its dot. */
export function recordCallout(): Raster[] {
  const right = point.x - 26;
  const callout = { font_family: SANS, font_weight: 600, font_features: FIGURES, opacity: leaving };
  return [
    n.text({
      ...callout,
      content: String(RECORD.year),
      font_size: 26,
      color: INK,
      alignment_horizontal: "right",
      alignment_vertical: "baseline",
      position: [right, point.y - 66],
      ...riseIn(CALLOUT_AT + 2, 1.5),
    }),
    n.text({
      ...callout,
      content: `${signed(RECORD.anomaly)} °C`,
      font_size: 50,
      letter_spacing: -0.5,
      color: WARM,
      alignment_horizontal: "right",
      alignment_vertical: "baseline",
      position: [right, point.y - 12],
      ...riseIn(CALLOUT_AT + 6, 1.5),
    }),
  ];
}
