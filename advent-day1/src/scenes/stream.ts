import { ease, frame, hex, nodes as n, tween, vec2, when } from "@lumiscia/lumen-sdk";

import { stack, type Raster } from "../lib/draw.js";
import { BARS, TAPE, barX, chipX } from "../layout.js";
import { INPUT } from "../puzzle.js";
import { FAINT, FLASH, GROUND, MONO, MUTED, SANS } from "../theme.js";
import { LOCK, PUZZLE, STREAM, leaves } from "../timing.js";

/** The tape clears upward just before the multiplication takes its place. */
const clearing = tween(1, 0, LOCK + 8, 14, ease.inCubic);

/** The heading in the top left corner, settling in as the puzzle starts. */
function heading(): Raster {
  return n.text({
    content: "advent of code 2026, day 1",
    font_family: SANS,
    font_weight: 400,
    font_size: 32,
    color: MUTED,
    position: vec2(96, tween(96, 84, PUZZLE, 20, ease.outCubic)),
    opacity: tween(0, 1, PUZZLE, 12),
  });
}

/** ID `i` dropping onto the tape as it is read, flashing, then settling back. */
function chip(id: number, i: number): Raster {
  const at = leaves(i);
  const shown = when(frame.gte(at), tween(0, 1, at, 5), 0);
  return n.text({
    content: String(id),
    font_family: MONO,
    font_weight: 500,
    font_size: TAPE.size,
    color: tween(hex(GROUND), hex(MUTED), at + 3, 12),
    highlight: { paint: tween(hex(FLASH), hex(FAINT), at + 3, 12), padding: [12, 6], radius: 10 },
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: vec2(
      chipX(i),
      tween(TAPE.y - 36, TAPE.y, at, 10, ease.outCubic).sub(
        tween(0, 40, LOCK + 8, 14, ease.inCubic),
      ),
    ),
    opacity: shown.mul(clearing),
  });
}

/** A copy of ID `i` dropping from its chip onto the top of its bar, `below` counts up. */
function token(id: number, i: number, below: number): Raster {
  const x = barX(id);
  const y = BARS.base - (below + 0.5) * BARS.unit;
  const drop = n.text({
    content: String(id),
    font_family: MONO,
    font_weight: 500,
    font_size: TAPE.size,
    color: FLASH,
    alignment_horizontal: "center",
    alignment_vertical: "middle",
    position: vec2(
      tween(chipX(i), x, 0, STREAM.flight, ease.inOutSine),
      tween(TAPE.y, y, 0, STREAM.flight, ease.inQuad),
    ),
  });
  return n.clip({ start: leaves(i), duration: STREAM.flight, source: drop });
}

/** The input read one ID at a time: the tape filling left to right and each ID dropping away. */
export function stream(): Raster {
  const tokens = INPUT.map((id, i) =>
    token(id, i, INPUT.slice(0, i).filter((other) => other === id).length),
  );
  return stack(heading(), ...INPUT.map(chip), ...tokens);
}
