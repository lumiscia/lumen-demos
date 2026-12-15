import type { CSSProperties, ReactNode } from "react";
import { height, width } from "../timing.js";
import { Raster } from "./raster.js";
import { useSafeId } from "./svg.js";

/** Lumen's blur radius to a Gaussian standard deviation. */
export const sigma = (radius: number) => Math.sqrt((radius * (radius + 1)) / 3);

const region = { x: 0, y: 0, width, height, filterUnits: "userSpaceOnUse" as const };

/**
 * Lumen's `glow`: light above `threshold` luminance, blurred and added to the source. The bright
 * pass ramps each pixel's colour by its luminance rather than Lumen's normalised chroma.
 */
export function GlowFilter({
  id,
  threshold,
  radius,
  intensity,
}: {
  id: string;
  threshold: number;
  radius: number;
  intensity: number;
}) {
  const slope = 1 / Math.max(1 - threshold, 1 / 255);
  return (
    <filter id={id} {...region} colorInterpolationFilters="sRGB">
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0.2126 0.7152 0.0722 0 0"
      />
      <feComponentTransfer>
        <feFuncA type="linear" slope={slope} intercept={-threshold * slope} />
      </feComponentTransfer>
      <feComposite in2="SourceGraphic" operator="in" />
      <feGaussianBlur stdDeviation={sigma(radius)} />
      <feComposite in="SourceGraphic" operator="arithmetic" k1={0} k2={1} k3={intensity} k4={0} />
    </filter>
  );
}

/** A frame-sized layer with a glow on everything drawn in it. */
export function Glow({
  threshold,
  radius,
  intensity,
  children,
  style,
}: {
  threshold: number;
  radius: number;
  intensity: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  const id = useSafeId();
  return (
    <Raster clip={false} style={style}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <GlowFilter id={id} threshold={threshold} radius={radius} intensity={intensity} />
      </svg>
      <Raster style={{ filter: `url(#${id})` }}>{children}</Raster>
    </Raster>
  );
}

/** A frame-sized layer under a Gaussian blur of Lumen's `radius`. */
export function Blur({ radius, children }: { radius: number; children: ReactNode }) {
  return <Raster style={{ filter: `blur(${sigma(radius)}px)` }}>{children}</Raster>;
}
