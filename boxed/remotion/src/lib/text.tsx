import type { ReactNode, SVGProps } from "react";
import { metrics, type Font } from "./fonts.js";

export type Align = "left" | "center" | "right";
export type VAlign = "top" | "middle" | "bottom" | "baseline";
export interface TextStyle {
  font?: Font;
  size: number;
  weight?: number;
  spacing?: number;
  align?: Align;
  valign?: VAlign;
}

const anchors = { left: "start", center: "middle", right: "end" } as const;

/** How far below the anchor the first baseline sits for each vertical alignment. */
export function baseline({ font = "Inter", size, valign = "middle" }: TextStyle) {
  const { ascent, descent } = metrics[font];
  switch (valign) {
    case "top":
      return ascent * size;
    case "middle":
      return ((ascent - descent) / 2) * size;
    case "bottom":
      return -descent * size;
    case "baseline":
      return 0;
  }
}

export const fontStyle = ({ font = "Inter", size, weight = 400, spacing = 0 }: TextStyle) => ({
  fontFamily: `'${font}'`,
  fontSize: size,
  fontWeight: weight,
  letterSpacing: spacing,
  fontOpticalSizing: "none" as const,
  whiteSpace: "pre" as const,
});

/** One line of SVG text anchored the way Lumen's `text` and `text_2d` anchor theirs. */
export function Text({
  x,
  y,
  children,
  style,
  ...paint
}: {
  x: number;
  y: number;
  children: ReactNode;
  style: TextStyle;
} & Omit<SVGProps<SVGTextElement>, "x" | "y" | "style">) {
  return (
    <text
      x={x}
      y={y + baseline(style)}
      textAnchor={anchors[style.align ?? "center"]}
      style={fontStyle(style)}
      {...paint}
    >
      {children}
    </text>
  );
}

let probe: SVGTextElement | undefined;
const cache = new Map<string, Layout>();
export interface Layout {
  /** Width of the whole line, letter spacing included. */
  width: number;
  /** Left and right edges of each glyph's advance from the line's start. */
  glyphs: readonly (readonly [number, number])[];
}

/** Lays out one line with the browser's shaping, so each glyph can be placed on its own. */
export function measure(content: string, style: TextStyle): Layout {
  const key = JSON.stringify([content, style.font, style.size, style.weight, style.spacing]);
  const cached = cache.get(key);
  if (cached) return cached;
  if (!probe) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("style", "position:absolute;left:-10000px;top:0;visibility:hidden");
    probe = document.createElementNS("http://www.w3.org/2000/svg", "text");
    svg.appendChild(probe);
    document.body.appendChild(svg);
  }
  const css = fontStyle(style);
  probe.setAttribute(
    "style",
    `font-family:${css.fontFamily};font-size:${css.fontSize}px;font-weight:${css.fontWeight};letter-spacing:${css.letterSpacing}px;font-optical-sizing:none;white-space:pre`,
  );
  probe.textContent = content;
  const glyphs = Array.from(content, (_, i) => {
    const start = probe!.getStartPositionOfChar(i).x;
    const end = probe!.getEndPositionOfChar(i).x;
    return [start, end] as const;
  });
  const layout = { width: probe.getComputedTextLength(), glyphs };
  cache.set(key, layout);
  return layout;
}

export interface GlyphPose {
  dx?: number;
  dy?: number;
  /** Clockwise degrees about the middle of the glyph's advance and line. */
  rotate?: number;
}

/** A line whose glyphs each take an offset and rotation, as Lumen's `glyph_*` params give them. */
export function GlyphText({
  x,
  y,
  content,
  style,
  pose,
  ...paint
}: {
  x: number;
  y: number;
  content: string;
  style: TextStyle;
  pose: (index: number) => GlyphPose;
} & Omit<SVGProps<SVGTextElement>, "x" | "y" | "style">) {
  const layout = measure(content, style);
  const align = style.align ?? "center";
  const left = x - (align === "center" ? layout.width / 2 : align === "right" ? layout.width : 0);
  const base = y + baseline(style);
  const { ascent, descent } = metrics[style.font ?? "Inter"];
  const middle = base - ((ascent - descent) / 2) * style.size;
  return (
    <>
      {Array.from(content, (char, i) => {
        if (char === " ") return null;
        const [start, end] = layout.glyphs[i]!;
        const { dx = 0, dy = 0, rotate = 0 } = pose(i);
        const cx = left + (start + end) / 2;
        return (
          <text
            key={i}
            x={left + start}
            y={base}
            transform={`translate(${dx} ${dy}) rotate(${rotate} ${cx} ${middle})`}
            style={{ ...fontStyle(style), letterSpacing: 0 }}
            {...paint}
          >
            {char}
          </text>
        );
      })}
    </>
  );
}
