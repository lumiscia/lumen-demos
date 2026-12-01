import {
  ease,
  frame,
  hex,
  min,
  nodes as n,
  tween,
  vec2,
  when,
  type Expr,
  type HexColor,
} from "@lumiscia/lumen-sdk";

import { render, stack, type Raster } from "../lib/draw.js";
import { BARS, barX } from "../layout.js";
import { INPUT, TALLY, WINNERS } from "../puzzle.js";
import { ACCENT, BAR, DIM, FAINT, FLASH, MONO, MUTED, TEXT, W } from "../theme.js";
import { LOCK, PUZZLE, STREAM, lands } from "../timing.js";

/** The frames each copy of `id` lands in its bar. */
const landings = (id: number): number[] =>
  INPUT.flatMap((other, i) => (other === id ? [lands(i)] : []));

const sum = (values: Expr<number>[]): Expr<number> =>
  values.reduce((total, value) => total.add(value));

/** Eases from `from` to `to` over the lock-in. */
const locking = (from: HexColor, to: HexColor) =>
  tween(hex(from), hex(to), LOCK, 14, ease.inOutCubic);

/** One bar: it grows a unit with every landing, flashing as it does, and its count rides on top. */
function bar(id: number): Raster {
  const x = barX(id);
  const won = WINNERS.includes(id);
  const times = landings(id);
  const height = sum(times.map((at) => tween(0, BARS.unit, at, 12, ease.outBack)));
  const count = sum(times.map((at) => when(frame.gte(at), 1, 0)));
  const flash = min(
    1,
    sum(times.map((at) => when(frame.gte(at), tween(1, 0, at, STREAM.flight), 0))),
  );
  const shape = n.shape_2d({
    position: vec2(x - BARS.width / 2, height.mul(-1).add(BARS.base)),
    width: BARS.width,
    height,
    border_radius: BARS.radius,
  });
  const body = render(
    n.fill_2d({ geometry: shape, paint: locking(BAR, won ? ACCENT : FAINT) }),
    n.fill_2d({ geometry: shape, paint: FLASH, opacity: flash }),
  );
  const label = n.text({
    content: String(id),
    font_family: MONO,
    font_weight: 500,
    font_size: BARS.labelSize,
    color: locking(TEXT, won ? ACCENT : MUTED),
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: [x, BARS.base + BARS.label],
    opacity: tween(0, 1, PUZZLE + 4, 12),
  });
  const tally = n.text({
    content: count,
    font_family: MONO,
    font_weight: 500,
    font_size: 36,
    color: locking(MUTED, won ? ACCENT : DIM),
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: vec2(x, height.mul(-1).add(BARS.base - 34)),
    opacity: min(count, 1),
  });
  return stack(body, label, tally);
}

/** The baseline the bars stand on. */
function baseline(): Raster {
  const span = (TALLY.length - 1) * BARS.pitch + BARS.width + 80;
  return render(
    n.fill_2d({
      geometry: n.shape_2d({
        position: [(W - span) / 2, BARS.base],
        width: tween(0, span, PUZZLE, 18, ease.outCubic),
        height: 3,
      }),
      paint: FAINT,
    }),
  );
}

/** A bar per distinct ID, smallest first. */
export function bars(): Raster {
  return stack(baseline(), ...TALLY.map((entry) => bar(entry.id)));
}
