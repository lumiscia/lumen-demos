import { fonts, palette } from "../../src/shared/design/palette.js";
import { appear, blip, disappear, gate, move, product, sum, vector } from "../clock.js";
import type { Drawing } from "../graph/drawing.js";
import { FRAME_COUNT, times } from "../timeline.js";
import { consumed, ENCODER_X, keyframe } from "./frames.js";

const BLOCK = { width: 400, height: 520, y: 280 } as const;
const STRIP = 1210;

/** Slices of encoded video, one per frame swallowed; keyframes stand tall. */
export function slices(draw: Drawing): void {
  for (let index = 0; index < FRAME_COUNT; index++) {
    const out = consumed(index);
    const height = keyframe(index) ? 240 : 104;
    const packed = move(0, 1, times.file + 0.3 + index * 0.02, times.file + 0.9 + index * 0.02);
    const x = sum(
      move(ENCODER_X + BLOCK.width - 30, STRIP + index * 42, out, out + 0.4, "out_back"),
      product(packed, 768 + index * 24 - (STRIP + index * 42)),
    );
    const squash = sum(1, product(packed, -0.42));
    draw.shape({
      position: vector(x, sum(540, product(-height / 2, squash))),
      width: 26,
      height: product(height, squash),
      anchor: vector(13, product(height, squash, 0.5)),
      scale: vector(1, move(0.3, 1, out, out + 0.35, "out_back")),
      fill_paint: keyframe(index) ? palette.orange : palette.ink,
      opacity: product(gate(out, times.unfold + 0.4), disappear(times.unfold, times.unfold + 0.35)),
      motion_blur: 180,
    });
  }
  draw.text({
    content: ".mp4",
    font_family: fonts.mono,
    font_size: 30,
    position: [STRIP, 360],
    opacity: product(gate(times.encode, times.file + 0.3), appear(consumed(0), consumed(0) + 0.3)),
  });
}

/** The encoder swallows each frame with a small squash. */
export function encoder(draw: Drawing): void {
  const x = sum(move(2000, ENCODER_X, times.encode - 0.8, times.encode, "out_back"));
  const y = sum(BLOCK.y, move(0, 900, times.file, times.file + 0.5, "in_back"));
  const gulps = Array.from({ length: FRAME_COUNT }, (_, index) =>
    blip(consumed(index) - 0.1, 0.3, 0.04),
  );
  const pulse = sum(1, ...gulps);
  const visible = gate(times.encode - 0.8, times.file + 0.5);
  draw.shape({
    position: vector(sum(x, 14), sum(y, 14)),
    width: BLOCK.width,
    height: BLOCK.height,
    fill_paint: palette.ink,
    opacity: visible,
    motion_blur: 180,
  });
  draw.shape({
    position: vector(x, y),
    width: BLOCK.width,
    height: BLOCK.height,
    anchor: [BLOCK.width / 2, BLOCK.height / 2],
    scale: vector(pulse, sum(2, product(-1, pulse))),
    fill_paint: palette.orange,
    opacity: visible,
    motion_blur: 180,
  });
  for (let bar = 0; bar < 9; bar++) {
    const height = sum(60, ...gulps.map((gulp) => product(gulp, 2600 - bar * 180)));
    draw.shape({
      position: vector(sum(x, 64 + bar * 32), sum(y, 300, product(height, -0.5))),
      width: 14,
      height,
      fill_paint: palette.ink,
      opacity: visible,
    });
  }
  draw.text({
    content: "FFmpeg",
    font_size: 64,
    font_weight: 650,
    letter_spacing: -2,
    position: vector(sum(x, 40), sum(y, 40)),
    color: palette.ink,
    opacity: visible,
  });
  draw.text({
    content: "libx264",
    font_family: fonts.mono,
    font_size: 22,
    position: vector(sum(x, 44), sum(y, 460)),
    color: palette.ink,
    opacity: visible,
  });
}
