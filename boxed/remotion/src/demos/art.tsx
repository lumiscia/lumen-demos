import type { ReactNode, SVGProps } from "react";
import { ease, fract, random, range } from "../lib/math.js";
import { At, Path } from "../lib/svg.js";
import { Text, type TextStyle } from "../lib/text.js";

export const ink = "#191044",
  cream = "#fff6d9",
  pink = "#ff2976",
  gold = "#ffcb19",
  aqua = "#46f3ed",
  blue = "#283ce6",
  grape = "#782ae0";

/** Each demo runs on the frame within its four-beat shot. */
export interface Clock {
  frame: number;
  beat: number;
  /** 1 on each beat, easing out to 0 before the next. */
  kick: number;
}
export const clockAt = (frame: number): Clock => ({
  frame,
  beat: frame / 10,
  kick: 1 - ease.outCubic(fract(frame / 10)),
});

export const heavy = (size: number, extra: Partial<TextStyle> = {}): TextStyle => ({
  font: "Inter",
  size,
  weight: 900,
  ...extra,
});

/** Lumen's `text` with the demo defaults: Inter black, centred on `x`, `y`. */
export function Lettering({
  x,
  y,
  size,
  children,
  style,
  rotate = 0,
  scale = 1,
  ...paint
}: {
  x: number;
  y: number;
  size: number;
  children: ReactNode;
  style?: Partial<TextStyle>;
  rotate?: number;
  scale?: number;
} & Omit<SVGProps<SVGTextElement>, "x" | "y" | "style" | "scale" | "rotate">) {
  return (
    <At x={x} y={y} rotate={rotate} sx={scale}>
      <Text x={0} y={0} style={heavy(size, style)} {...paint}>
        {children}
      </Text>
    </At>
  );
}

const sparkle = "M 0 -37 Q 2 -2 30 0 Q 2 2 0 37 Q -2 2 -30 0 Q -2 -2 0 -37 Z";
const ray = "M0 0 L-180 -1600 L0 -1600 Z";

export function Sparkles({
  frame,
  paint,
  count = 40,
}: {
  frame: number;
  paint: string;
  count?: number;
}) {
  return (
    <>
      {range(count).map((i) => {
        const size = Math.sin(frame * 0.29 + i * 32.3) * 0.45 + 0.73;
        return (
          <At key={i} x={random(4, i) * 1920} y={random(11, i) * 1440} sx={size}>
            <Path d={sparkle} fill={paint} />
          </At>
        );
      })}
    </>
  );
}

export function Rays({
  frame,
  paint,
  count = 28,
}: {
  frame: number;
  paint: string;
  count?: number;
}) {
  return (
    <>
      {range(count).map((i) => (
        <At key={i} x={960} y={690} rotate={(i * 360) / count + frame * 0.69}>
          <Path d={ray} fill={paint} />
        </At>
      ))}
    </>
  );
}
