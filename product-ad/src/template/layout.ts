import type { Rect } from "../components/draw.js";
import { AD } from "../theme.js";

const INSET = 16;

export const BUTTON: Rect = {
  x: INSET,
  y: AD.height - 18 - 50,
  width: AD.width - INSET * 2,
  height: 50,
};

export const CARD: Rect = { x: INSET, y: BUTTON.y - 10 - 144, width: BUTTON.width, height: 144 };
