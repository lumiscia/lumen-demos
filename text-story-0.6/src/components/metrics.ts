import { H, PT, W } from "../theme.js";

const pt = (points: number): number => points * PT;

/** Message text. */
export const BODY = { size: pt(17), line: pt(22) } as const;
export const SMALL = { size: pt(11), line: pt(13) } as const;

/** Thread margin from the screen's sides. */
export const SIDE = pt(12);

export const BUBBLE = {
  padX: pt(12),
  padY: pt(7),
  radius: pt(18),
  /** Widest a bubble grows before its text wraps. */
  max: (W - 2 * SIDE) * 0.8,
} as const;

/** Widest a line of message text runs. */
export const TEXT_MAX = BUBBLE.max - 2 * BUBBLE.padX;

export const TYPING = {
  dot: pt(7.5),
  step: pt(12),
  width: pt(60),
  height: BODY.line + 2 * BUBBLE.padY,
} as const;

export const HEADER = {
  height: pt(94),
  top: pt(20),
  avatar: pt(44),
  name: pt(12.5),
  rule: pt(0.5),
} as const;

export const FIELD = {
  height: pt(34),
  bottom: pt(22),
  hint: pt(16.5),
  inset: pt(14),
  stroke: pt(0.6),
} as const;

export const FIELD_TOP = H - FIELD.bottom - FIELD.height;

/** The band of the screen the thread shows in, between the header and the field. */
export const VIEW = {
  top: Math.round(HEADER.height),
  bottom: Math.round(FIELD_TOP - pt(8)),
} as const;

export const SPACING = {
  top: pt(10),
  stamp: SMALL.line,
  afterStamp: pt(8),
  group: pt(2),
  sender: pt(8),
  delivered: pt(3) + SMALL.line,
  afterDelivered: pt(5),
  typing: TYPING.height,
  padding: 2 * BUBBLE.padY,
  bottom: pt(6),
} as const;

/** Corner radius the screen takes as it becomes a card. */
export const CARD_RADIUS = pt(16);
