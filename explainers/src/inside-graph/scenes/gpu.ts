import { clamp, ease, frame, glyph, nodes as n, sec, tween, vec2 } from "@lumiscia/lumen-sdk";
import type { Num } from "@lumiscia/lumen-sdk";
import { between } from "../../lib/clock.js";
import { rect, type Layer, type Raster } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { canvas, palette } from "../../theme.js";
import { heroSquare, imprint, lines } from "../components/artwork.js";
import { lineGrid } from "../components/backdrop.js";
import { command } from "../components/card.js";
import { label } from "../components/label.js";
import { target, targetPose } from "../lib/layout.js";
import { blip } from "../lib/motion.js";
import { finished, rendered } from "../lib/schedule.js";
import { beats, fps } from "../timing.js";

const lanes = ["shape", "text", "multimerge", "output"] as const;
/** Timeline pixels per second. */
const speed = 110;
const first = rendered[0]!;
const end = beats.readback + 3.6;
const shown = between(sec(beats.gpu + 0.6), sec(end));

/** Tiles each pass writes in the first frame: everything, the square, the words, then everything. */
function touched(pass: number, column: number, row: number): boolean {
  if (pass === 1) return column >= 10 && column <= 14 && row >= 2 && row <= 6;
  if (pass === 2) return column >= 1 && column <= 10 && row >= 1 && row <= 6;
  return true;
}

/** Each pass of each rendered frame lights its lane in the timeline. */
function timeline(): Layer[] {
  return lanes.flatMap((name, lane) => {
    const y = 150 + lane * 34;
    return [
      label(name, 340, y - 10, {
        color: palette.muted,
        tracking: 1,
        opacity: shown.mul(
          tween(0, 1, sec(beats.gpu + 0.7 + lane * 0.08), sec(0.3 - lane * 0.08), ease.outCubic),
        ),
      }),
      rect({ position: [target.x, y], width: 864, height: 1 }, { fill: "#3a3a36", opacity: shown }),
      ...rendered.map((frame) => {
        const start = frame.start + lane * frame.pass;
        return rect(
          {
            position: [target.x + (start - beats.render) * speed, y - 9],
            width: tween(0, 1, sec(start), sec(frame.pass), ease.linear).mul(
              Math.max(2, Math.round(frame.pass * speed) - 3),
            ),
            height: 18,
          },
          { fill: palette.lime, opacity: shown },
        );
      }),
    ];
  });
}

/** The render target's tiles fill in, then flash as each pass writes them. */
function tiles(): Layer[] {
  const passes = rendered.flatMap((frame, index) =>
    [0, 1, 2, 3].map((pass) => ({ at: frame.start + pass * frame.pass, pass, index })),
  );
  const size = target.tile - 2;
  return Array.from({ length: target.rows * target.columns }, (_, cell) => {
    const row = Math.floor(cell / target.columns);
    const column = cell % target.columns;
    const position: [number, number] = [
      target.x + column * target.tile + 1,
      target.y + row * target.tile + 1,
    ];
    const wave = (column + row) * 0.025;
    const fill = tween(0, 1, sec(first.start + wave), sec(0.3), ease.outBack);
    const flashes = passes
      .filter(({ pass, index }) => index > 0 || touched(pass, column, row))
      .map(({ at, pass, index }) =>
        index === 0
          ? blip(at + (pass === 3 ? row * 0.06 : wave), 0.45, 0.85)
          : blip(at + (column + row) * 0.006, 0.22, 0.55),
      );
    return [
      rect(
        {
          position,
          width: size,
          height: size,
          anchor: [size / 2, size / 2],
          scale: vec2(fill, fill),
        },
        { fill: palette.paper, opacity: shown },
      ),
      rect(
        { position, width: size, height: size },
        { fill: palette.lime, opacity: times(shown, plus(...flashes)) },
      ),
    ];
  }).flat();
}

/** "make it move." typed into the target glyph by glyph, as `text` nodes for their per-glyph fade. */
function typedWords(opacity: Num, glyphOpacity: Num): Raster[] {
  const { x, y, scale } = targetPose;
  return [lines.make, lines.move].map(({ y: top, ...line }) =>
    n.text({
      ...line,
      color: palette.ink,
      render_mode: "msdf",
      position: [x + lines.left * scale, y + top * scale],
      scale: [scale, scale],
      glyph_opacity: glyphOpacity,
      opacity,
    }),
  );
}

/** The first frame is drawn into the target, then a scanline reads it out. */
function firstFrame(): Layer[] {
  const writing = first.start + first.pass * 2.2;
  const scan = first.start + first.pass * 3;
  return [
    heroSquare(targetPose, {
      opacity: between(sec(first.start + first.pass), sec(end)),
      grow: tween(0, 1, sec(first.start + first.pass * 1.6), sec(first.pass * 0.4), ease.outBack),
    }),
    imprint(targetPose, {
      opacity: between(sec(scan), sec(end)),
      reveal: tween(0, 1, sec(scan), sec(finished(first) - scan), ease.outCubic),
    }),
    rect(
      {
        position: vec2(
          target.x - 6,
          tween(0, 486, sec(scan), sec(finished(first) - scan), ease.linear).add(target.y),
        ),
        width: 876,
        height: 4,
      },
      { fill: palette.lime, opacity: between(sec(scan), sec(finished(first))) },
    ),
    ...typedWords(
      between(sec(writing), sec(end)),
      clamp(
        frame
          .sub(Math.round(writing * fps))
          .sub(glyph.mul(2))
          .div(3),
        0,
        1,
      ),
    ),
  ];
}

/** The command buffer opens into the GPU's dark field, where the frames are rendered. */
export function gpu(): Layer[] {
  const open = tween(0, 1, sec(beats.gpu), sec(0.8), ease.inOutCubic);
  return [
    rect(
      {
        position: vec2(open.oneMinus().mul(command.x), open.oneMinus().mul(command.y)),
        width: open.mul(canvas.width - command.width).add(command.width),
        height: open.mul(canvas.height - command.height).add(command.height),
      },
      { fill: palette.ink, opacity: between(sec(beats.bar), sec(end)) },
    ),
    lineGrid(
      "#2b2b28",
      between(sec(beats.gpu), sec(end)).mul(
        tween(0, 1, sec(beats.gpu + 0.6), sec(0.5), ease.outCubic),
      ),
    ),
    ...timeline(),
    ...tiles(),
    label("wgpu", target.x, target.y + 500, { color: palette.muted, opacity: shown }),
    ...firstFrame(),
  ];
}
