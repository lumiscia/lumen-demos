import { ease, frame, nodes as n, tween, vec2, when } from "@lumiscia/lumen-shared";

import { stack, type Layer } from "./kit.js";
import { CLEAR, fade, GROTESK, H, INK, MARGIN, SLIDE, W, type Hex } from "./theme.js";

/** The app's wordmark, top left. */
function wordmark(ink: Hex, accent: Hex): Layer {
  return stack(
    n.path({ data: "M 12 0 L 34 0 L 22 42 L 0 42 Z", fill_paint: accent, position: [MARGIN, 66] }),
    n.text({
      content: "stride",
      font_family: GROTESK.family,
      font_weight: 800,
      font_size: 56,
      letter_spacing: -2.4,
      color: ink,
      position: [MARGIN + 46, 50],
    }),
  );
}

export interface Sheet {
  readonly ground: Hex;
  readonly ink: Hex;
  readonly accent: Hex;
  readonly content: Layer;
  /** When it slides up over the sheet before; absent for the sheet already up at frame 0. */
  readonly enterAt?: number;
  /** When the next sheet slides over it, its content receding and dimming. */
  readonly leaveAt?: number;
}

/**
 * One full-frame page. It slides up from below, its content riding with it while the wordmark
 * stays put, so the wordmark changes colour as the page's edge passes under it.
 */
export function sheet(spec: Sheet): Layer {
  const top = spec.enterAt === undefined ? 0 : tween(H, 0, spec.enterAt, SLIDE, ease.inOutQuart);
  const recede =
    spec.leaveAt === undefined ? 1 : tween(1, 0.9, spec.leaveAt, SLIDE, ease.inOutQuart);
  const page = stack(
    n.background({ paint: spec.ground }),
    n.transform({
      custom_pivot: true,
      pivot_x: W / 2,
      pivot_y: H / 2,
      scale_x: recede,
      scale_y: recede,
      translate_y: top,
      source: spec.content,
    }),
    wordmark(spec.ink, spec.accent),
    ...(spec.leaveAt === undefined
      ? []
      : [
          n.shape({
            position: [0, 0],
            width: W,
            height: H,
            fill_paint: INK,
            opacity: tween(0, 0.5, spec.leaveAt, SLIDE),
          }),
        ]),
  );
  if (typeof top === "number" || spec.enterAt === undefined) return page;
  const masked = n.merge({
    mask_mode: "alpha",
    base: n.background({ paint: CLEAR }),
    overlay: page,
    mask: n.shape({ position: vec2(0, top), width: W, height: H, fill_paint: INK }),
  });
  const shade = n.shape({
    opacity: when(frame.gte(spec.enterAt).and(frame.lt(spec.enterAt + SLIDE)), 1, 0),
    position: vec2(0, top.sub(70)),
    width: W,
    height: 70,
    fill_paint: {
      type: "linear",
      start: [0.5, 0],
      end: [0.5, 1],
      stops: [
        [0, fade(INK, 0)],
        [1, fade(INK, 0.35)],
      ],
    },
  });
  return stack(shade, masked);
}
