import { ease, sec, tween } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { plus, point, times } from "../../lib/num.js";
import { fonts, palette } from "../../theme.js";
import { shape, text } from "../components/ink.js";
import { blip } from "../lib/motion.js";
import { consumed, ENCODER_X, keyframe } from "../lib/schedule.js";
import { beats, FRAME_COUNT } from "../timing.js";

const BLOCK = { width: 400, height: 520, y: 280 } as const;
const STRIP = 1210;

/** Slices of encoded video, one per frame swallowed; keyframes stand tall. */
export function slices() {
  const cut = Array.from({ length: FRAME_COUNT }, (_, index) => {
    const out = consumed(index);
    const height = keyframe(index) ? 240 : 104;
    const packed = tween(0, 1, sec(beats.file + 0.3 + index * 0.02), sec(0.6), ease.inOutCubic);
    const x = tween(
      ENCODER_X + BLOCK.width - 30,
      STRIP + index * 42,
      sec(out),
      sec(0.4),
      ease.outBack,
    ).add(packed.mul(768 + index * 24 - (STRIP + index * 42)));
    const squash = packed.mul(-0.42).add(1);
    return shape({
      position: point(x, squash.mul(-height / 2).add(540)),
      width: 26,
      height: squash.mul(height),
      anchor: point(13, squash.mul(height).mul(0.5)),
      scale: point(1, tween(0.3, 1, sec(out), sec(0.35), ease.outBack)),
      fill_paint: keyframe(index) ? palette.orange : palette.ink,
      opacity: between(sec(out), sec(beats.unfold + 0.4)).mul(
        tween(1, 0, sec(beats.unfold), sec(0.35), ease.inCubic),
      ),
      motion_blur: 180,
    });
  });
  return [
    ...cut,
    text({
      content: ".mp4",
      font_family: fonts.mono,
      font_size: 30,
      position: [STRIP, 360],
      opacity: between(sec(beats.encode), sec(beats.file + 0.3)).mul(
        tween(0, 1, sec(consumed(0)), sec(0.3), ease.outCubic),
      ),
    }),
  ];
}

/** The encoder swallows each frame with a small squash. */
export function encoder() {
  const x = tween(2000, ENCODER_X, sec(beats.encode - 0.8), sec(0.8), ease.outBack);
  const y = tween(0, 900, sec(beats.file), sec(0.5), ease.inBack).add(BLOCK.y);
  const gulps = Array.from({ length: FRAME_COUNT }, (_, index) =>
    blip(consumed(index) - 0.1, 0.3, 0.04),
  );
  const pulse = plus(1, ...gulps);
  const visible = between(sec(beats.encode - 0.8), sec(beats.file + 0.5));
  const bars = Array.from({ length: 9 }, (_, bar) => {
    const height = plus(60, ...gulps.map((gulp) => gulp.mul(2600 - bar * 180)));
    return shape({
      position: point(x.add(64 + bar * 32), plus(y, 300, times(height, -0.5))),
      width: 14,
      height,
      fill_paint: palette.ink,
      opacity: visible,
    });
  });
  return [
    shape({
      position: point(x.add(14), y.add(14)),
      width: BLOCK.width,
      height: BLOCK.height,
      fill_paint: palette.ink,
      opacity: visible,
      motion_blur: 180,
    }),
    shape({
      position: point(x, y),
      width: BLOCK.width,
      height: BLOCK.height,
      anchor: [BLOCK.width / 2, BLOCK.height / 2],
      scale: point(pulse, plus(2, times(-1, pulse))),
      fill_paint: palette.orange,
      opacity: visible,
      motion_blur: 180,
    }),
    ...bars,
    text({
      content: "FFmpeg",
      font_size: 64,
      font_weight: 650,
      letter_spacing: -2,
      position: point(x.add(40), y.add(40)),
      color: palette.ink,
      opacity: visible,
    }),
    text({
      content: "libx264",
      font_family: fonts.mono,
      font_size: 22,
      position: point(x.add(44), y.add(460)),
      color: palette.ink,
      opacity: visible,
    }),
  ];
}
