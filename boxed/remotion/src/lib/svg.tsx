import { useId, type ReactNode, type SVGProps } from "react";
import { height, width } from "../timing.js";

// SVG stand-ins for Lumen's 2D drawing nodes. Coordinates are frame pixels.
export type Stops = readonly (readonly [offset: number, color: string])[];
export type Gradient =
  | {
      type: "linear";
      start: readonly [number, number];
      end: readonly [number, number];
      stops: Stops;
    }
  | { type: "radial"; center: readonly [number, number]; radius: number; stops: Stops };
export type Paint = string | Gradient;

/** A stable id that is safe inside `url(#…)`. */
export const useSafeId = () => `i${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

/** A gradient definition, relative to the bounds of whatever it paints unless `space` says otherwise. */
export function GradientDef({
  id,
  paint,
  space = "objectBoundingBox",
}: {
  id: string;
  paint: Gradient;
  space?: "objectBoundingBox" | "userSpaceOnUse";
}) {
  const scale = space === "userSpaceOnUse" ? [width, height] : [1, 1];
  const stops = paint.stops.map(([offset, color], i) => (
    <stop key={i} offset={offset} stopColor={color} />
  ));
  if (paint.type === "linear") {
    return (
      <linearGradient
        id={id}
        gradientUnits={space}
        x1={paint.start[0] * scale[0]!}
        y1={paint.start[1] * scale[1]!}
        x2={paint.end[0] * scale[0]!}
        y2={paint.end[1] * scale[1]!}
      >
        {stops}
      </linearGradient>
    );
  }
  return (
    <radialGradient
      id={id}
      gradientUnits={space}
      cx={paint.center[0]}
      cy={paint.center[1]}
      r={paint.radius}
    >
      {stops}
    </radialGradient>
  );
}

/** Resolves a paint to an SVG fill value, defining its gradient alongside when it has one. */
export function usePaint(paint: Paint): [string, ReactNode] {
  const id = useSafeId();
  if (typeof paint === "string") return [paint, null];
  return [
    `url(#${id})`,
    <defs key="defs">
      <GradientDef id={id} paint={paint} />
    </defs>,
  ];
}

/** A full-frame SVG layer. */
export function Svg({
  children,
  style,
  w = width,
  h = height,
}: {
  children: ReactNode;
  style?: React.CSSProperties;
  w?: number;
  h?: number;
}) {
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", ...style }}
    >
      {children}
    </svg>
  );
}

/** Lumen's `placed`: scale, then rotate clockwise in degrees, then move to `x`, `y`. */
export function At({
  x = 0,
  y = 0,
  rotate = 0,
  sx = 1,
  sy = sx,
  children,
  ...rest
}: {
  x?: number;
  y?: number;
  rotate?: number;
  sx?: number;
  sy?: number;
  children: ReactNode;
} & SVGProps<SVGGElement>) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${sx} ${sy})`} {...rest}>
      {children}
    </g>
  );
}

type ShapeStyle = { fill?: string; stroke?: string; strokeWidth?: number; opacity?: number };
const shapeProps = ({ fill = "none", stroke, strokeWidth, opacity }: ShapeStyle) => ({
  fill,
  stroke,
  strokeWidth,
  opacity,
  strokeLinejoin: "miter" as const,
});

/** `box`: a rectangle from its top left, with an optional corner radius. */
export const Rect = ({
  x,
  y,
  w,
  h,
  r = 0,
  ...style
}: { x: number; y: number; w: number; h: number; r?: number } & ShapeStyle) => (
  <rect x={x} y={y} width={w} height={h} rx={r} {...shapeProps(style)} />
);

/** `oval`: an ellipse around its centre. */
export const Oval = ({
  x,
  y,
  w,
  h = w,
  ...style
}: { x: number; y: number; w: number; h?: number } & ShapeStyle) => (
  <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} {...shapeProps(style)} />
);

export const Path = ({ d, ...style }: { d: string } & ShapeStyle) => (
  <path d={d} {...shapeProps(style)} />
);
