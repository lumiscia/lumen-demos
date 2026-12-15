import type { CSSProperties, ReactNode } from "react";
import { Img } from "remotion";
import { decay } from "./math.js";
import { height, width } from "../timing.js";

// HTML stand-ins for Lumen's raster nodes. Each raster is a frame-sized layer that clips what
// falls outside it.
export function Raster({
  children,
  style,
  clip = true,
}: {
  children?: ReactNode;
  style?: CSSProperties | undefined;
  clip?: boolean;
}) {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width,
        height,
        overflow: clip ? "hidden" : "visible",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export const Fill = ({ color }: { color: string }) => <Raster style={{ background: color }} />;

/** Lumen's `transform` on a frame-sized raster: scale and rotate about a pivot, then move. */
export function Zoom({
  scale,
  sx = scale,
  sy = scale,
  rotate = 0,
  x = 0,
  y = 0,
  pivot = [width / 2, height / 2],
  children,
  style,
}: {
  scale: number;
  sx?: number;
  sy?: number;
  rotate?: number;
  x?: number;
  y?: number;
  pivot?: readonly [number, number];
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <Raster
      style={{
        transform: `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${sx}, ${sy})`,
        transformOrigin: `${pivot[0]}px ${pivot[1]}px`,
        ...style,
      }}
    >
      {children}
    </Raster>
  );
}

/** Adds a layer's light onto what is below it, as Lumen's `add` merge does. */
export const Add = ({ children, amount = 1 }: { children: ReactNode; amount?: number }) =>
  amount <= 0 ? null : (
    <Raster style={{ mixBlendMode: "plus-lighter", opacity: Math.min(amount, 1) }}>
      {children}
    </Raster>
  );

/** The white-blue flash that marks a cut, strongest on `at` and gone within half a beat. */
export function Flash({ beat, at, strength = 1 }: { beat: number; at: number; strength?: number }) {
  const amount = decay(Math.abs(beat - at), 12) * strength;
  if (amount < 1 / 512) return null;
  return (
    <Add amount={amount}>
      <Fill color="#ceeaff" />
    </Add>
  );
}

/** A PNG placed by its centre and scaled about it, as Lumen's `place` does. */
export function Place({
  src,
  x,
  y,
  w,
  h,
  scale = 1,
  sx = scale,
  sy = scale,
  rotate = 0,
  pixelated = false,
}: {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  scale?: number;
  sx?: number;
  sy?: number;
  rotate?: number;
  pixelated?: boolean;
}) {
  return (
    <Img
      src={src}
      style={{
        position: "absolute",
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        transform: `rotate(${rotate}deg) scale(${sx}, ${sy})`,
        imageRendering: pixelated ? "pixelated" : "auto",
      }}
    />
  );
}
