import { expressions as e } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { rect, typeset, type Drawing } from "../../lib/draw.js";
import { plus, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { label } from "../components/label.js";
import { blip } from "../lib/motion.js";
import { consumed, encoderX, keyframe } from "../lib/schedule.js";
import { beats, frameCount } from "../timing.js";

const body = { width: 400, height: 520, y: 280 } as const;
/** Left edge of the strip the encoded slices line up in. */
const strip = 1210;

/** Slices of encoded video, one per frame swallowed; keyframes stand tall. */
export function slices(): Drawing[] {
  const cut = Array.from({ length: frameCount }, (_, index) => {
    const out = consumed(index);
    const height = keyframe(index) ? 240 : 104;
    const packed = e.tween(
      0,
      1,
      e.sec(beats.file + 0.3 + index * 0.02),
      e.sec(0.6),
      "in_out_cubic",
    );
    const x = e
      .tween(encoderX + body.width - 30, strip + index * 42, e.sec(out), e.sec(0.4), "out_back")
      .add(packed.mul(768 + index * 24 - (strip + index * 42)));
    const squash = packed.mul(-0.42).add(1);
    return rect(
      {
        position: e.vec2(x, squash.mul(-height / 2).add(540)),
        width: 26,
        height: squash.mul(height),
        anchor: e.vec2(13, squash.mul(height).mul(0.5)),
        scale: e.vec2(1, e.tween(0.3, 1, e.sec(out), e.sec(0.35), "out_back")),
      },
      {
        fill: keyframe(index) ? palette.orange : palette.ink,
        opacity: between(e.sec(out), e.sec(beats.unfold + 0.4)).mul(
          e.tween(1, 0, e.sec(beats.unfold), e.sec(0.35), "in_cubic"),
        ),
      },
    );
  });
  return [
    ...cut,
    label(".mp4", strip, 360, {
      size: 30,
      opacity: between(e.sec(beats.encode), e.sec(beats.file + 0.3)).mul(
        e.tween(0, 1, e.sec(consumed(0)), e.sec(0.3), "out_cubic"),
      ),
    }),
  ];
}

/** The encoder swallows each frame with a small squash. */
export function encoder(): Drawing[] {
  const x = e.tween(2000, encoderX, e.sec(beats.encode - 0.8), e.sec(0.8), "out_back");
  const y = e.tween(0, 900, e.sec(beats.file), e.sec(0.5), "in_back").add(body.y);
  const gulps = Array.from({ length: frameCount }, (_, index) =>
    blip(consumed(index) - 0.1, 0.3, 0.04),
  );
  const pulse = plus(1, ...gulps);
  const visible = between(e.sec(beats.encode - 0.8), e.sec(beats.file + 0.5));
  const bars = Array.from({ length: 9 }, (_, bar) => {
    const height = plus(60, ...gulps.map((gulp) => gulp.mul(2600 - bar * 180)));
    return rect(
      {
        position: e.vec2(x.add(64 + bar * 32), plus(y, 300, times(height, -0.5))),
        width: 14,
        height,
      },
      { fill: palette.ink, opacity: visible },
    );
  });
  return [
    rect(
      { position: e.vec2(x.add(14), y.add(14)), width: body.width, height: body.height },
      { fill: palette.ink, opacity: visible },
    ),
    rect(
      {
        position: e.vec2(x, y),
        width: body.width,
        height: body.height,
        anchor: [body.width / 2, body.height / 2],
        scale: e.vec2(pulse, plus(2, times(-1, pulse))),
      },
      { fill: palette.orange, opacity: visible },
    ),
    ...bars,
    typeset(
      {
        content: "FFmpeg",
        font_family: fonts.sans,
        font_size: 64,
        font_weight: 650,
        letter_spacing: -2,
        position: e.vec2(x.add(40), y.add(40)),
      },
      { fill: palette.ink, opacity: visible },
    ),
    label("libx264", x.add(44), y.add(460), { opacity: visible }),
  ];
}
