import { floor, format, frame, glyph, nodes as n, vec2, type Expr } from "@lumiscia/lumen-shared";

import type { Layer } from "./chart.js";
import { drawing, GRID_TICKS, tipAt, tipYear } from "./chart.js";
import { COLDEST, LATEST, RECENT_STREAK, RECORD, signed } from "./facts.js";
import { drawn, leaving, ramp } from "./motion.js";
import { pointOf, x, y, ZERO_Y } from "./scale.js";
import { CALLOUT_AT, COOL, DEK, INK, MUTED, PLOT, SANS, SERIF, WARM } from "./theme.js";

const MARGIN = 96;
const NUMERALS = { tnum: 1 };

export function headline(): Layer[] {
  const first = LATEST.year - RECENT_STREAK + 1;
  return [
    n.text({
      content: `${RECORD.year} was the warmest year on record`,
      font_family: SERIF,
      font_size: 88,
      color: INK,
      position: [MARGIN, 58],
    }),
    n.text({
      content: `Global surface temperature, compared with the 1951–1980 average. The ${RECENT_STREAK} warmest years since records began are the last ${RECENT_STREAK}, ${first}–${LATEST.year}.`,
      font_family: SANS,
      font_size: 29,
      line_height: 40,
      color: DEK,
      max_width: 1180,
      position: [MARGIN, 168],
    }),
  ];
}

export function source(): Layer {
  return n.text({
    content: "Source: NASA GISTEMP v4 · anomaly vs 1951–1980 average",
    font_family: SANS,
    font_size: 21,
    color: MUTED,
    position: [MARGIN, 1012],
  });
}

const AXIS_SIZE = 22;

/** Sparse °C labels left of the plot, and decade labels under it. */
export function axes(): Layer[] {
  const ticks = [...GRID_TICKS, 0].sort((a, b) => a - b);
  const top = Math.max(...ticks);
  const yLabels = ticks.map((tick) =>
    n.text({
      content: tick === top ? `${signed(tick, 1)} °C` : tick === 0 ? "0" : signed(tick, 1),
      font_family: SANS,
      font_size: AXIS_SIZE,
      font_features: NUMERALS,
      color: MUTED,
      alignment_horizontal: "right",
      max_width: 160,
      position: [PLOT.left - 16 - 160, y(tick) - AXIS_SIZE * 0.62],
    }),
  );
  const years: number[] = [];
  for (let year = 1880; year <= LATEST.year; year += 20) years.push(year);
  const xLabels = years.map((year) =>
    n.text({
      content: String(year),
      font_family: SANS,
      font_size: AXIS_SIZE,
      font_features: NUMERALS,
      color: MUTED,
      alignment_horizontal: "center",
      max_width: 120,
      position: [x(year) - 60, PLOT.bottom + 18],
    }),
  );
  const baseline = n.text({
    content: "1951–1980 average",
    font_family: SANS,
    font_size: 20,
    color: MUTED,
    position: [PLOT.left + 6, ZERO_Y - 30],
  });
  return [...yLabels, ...xLabels, baseline];
}

/** Glyphs rising into place one after another from `start`. */
const typeOn = (start: Expr<number> | number, rate: number) => {
  const lit = ramp(frame, glyph.mul(rate).add(start), 7);
  return { glyph_opacity: lit, glyph_offset: vec2(0, lit.mul(-1).add(1).mul(10)) };
};

const CALLOUT_W = 360;

/** The record's year and anomaly, set left of its dot. */
export function recordCallout(): Layer[] {
  const p = pointOf(RECORD.year);
  const right = p.x - 26;
  return [
    n.text({
      content: String(RECORD.year),
      font_family: SANS,
      font_size: 26,
      font_weight: 600,
      font_features: NUMERALS,
      color: INK,
      alignment_horizontal: "right",
      max_width: CALLOUT_W,
      position: [right - CALLOUT_W, p.y - 92],
      opacity: leaving,
      ...typeOn(CALLOUT_AT + 2, 1.5),
    }),
    n.text({
      content: `${signed(RECORD.anomaly)} °C`,
      font_family: SANS,
      font_size: 50,
      font_weight: 600,
      font_features: NUMERALS,
      letter_spacing: -0.5,
      color: WARM,
      alignment_horizontal: "right",
      max_width: CALLOUT_W,
      position: [right - CALLOUT_W, p.y - 60],
      opacity: leaving,
      ...typeOn(CALLOUT_AT + 6, 1.5),
    }),
  ];
}

/** The coldest year's label, under its dot as the line passes it. */
export function coldestCallout(): Layer {
  const p = pointOf(COLDEST.year);
  return n.text({
    content: [
      { text: `${COLDEST.year}  `, color: INK, font_weight: 600 },
      { text: `${signed(COLDEST.anomaly)} °C`, color: COOL },
    ],
    font_family: SANS,
    font_size: 22,
    font_weight: 500,
    font_features: NUMERALS,
    color: INK,
    position: [p.x - 24, p.y + 16],
    opacity: ramp(drawn, p.along, 0.04).mul(leaving),
  });
}

/** The year the line has reached, riding above its end while it draws. */
export function tipLabel(): Layer {
  return n.text({
    content: format(floor(tipYear), 0),
    font_family: SANS,
    font_size: 24,
    font_weight: 600,
    font_features: NUMERALS,
    color: INK,
    position: tipAt(-28, -48),
    opacity: drawing,
  });
}
