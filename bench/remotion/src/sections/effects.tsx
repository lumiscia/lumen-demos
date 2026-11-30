import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  blend,
  blur,
  cards,
  colors,
  cssStops,
  field,
  glow,
  mask,
  rgba,
  spec,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import { Fonts } from "../fonts.js";
import { valueAt } from "./effects/track.js";

const box = (x: number, y: number, width: number, height: number): CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  width,
  height,
});

const type = (font: string, size: number, weight = 400): CSSProperties => ({
  fontFamily: `'${font}'`,
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.2,
  whiteSpace: "nowrap",
});

const disc = (x: number, y: number, size: number, color: string): CSSProperties => ({
  ...box(x, y, size, size),
  borderRadius: "50%",
  backgroundColor: color,
});

export function Effects() {
  const frame = useCurrentFrame();
  const glowScale = valueAt(glow.scale, frame);
  const { shadow, label } = cards;
  const wipeRadius = valueAt(wipe.radius, frame);
  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper, overflow: "hidden" }}>
      <Fonts />
      <div
        style={{
          ...box(
            spec.width / 2 - field.size / 2,
            spec.height / 2 - field.size / 2,
            field.size,
            field.size,
          ),
          background: `linear-gradient(90deg,${cssStops(field.stops)})`,
          transform: `rotate(${valueAt(field.rotation, frame)}deg)`,
        }}
      />
      <div
        style={{
          ...box(
            valueAt(glow.x, frame) - glow.size / 2,
            glow.y - glow.size / 2,
            glow.size,
            glow.size,
          ),
          background: `radial-gradient(circle closest-side,${cssStops(glow.stops)})`,
          transform: `scale(${glowScale})`,
        }}
      />
      {cards.items.map((card) => (
        <div
          key={card.label}
          style={{
            ...box(card.x, valueAt(card.y, frame), cards.width, cards.height),
            borderRadius: cards.radius,
            backgroundColor: colors.paper,
            boxShadow: `0 ${shadow.offsetY}px ${shadow.sigma * 2}px ${rgba(colors.ink, shadow.opacity)}`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: label.inset,
              top: label.inset,
              color: colors.ink,
              ...type(label.font, label.size, label.weight),
            }}
          >
            {card.label}
          </div>
        </div>
      ))}
      <div
        style={{
          ...box(wipe.x, wipe.y, wipe.width, wipe.height),
          background: `linear-gradient(to bottom right,${cssStops(wipe.stops)})`,
          clipPath: `circle(${wipeRadius}px at ${wipe.centre.x}px ${wipe.centre.y}px)`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: wipe.text.x - wipe.x,
            top: wipe.text.y - wipe.y,
            color: colors.paper,
            ...type(wipe.text.font, wipe.text.size),
          }}
        >
          {wipe.text.content}
        </div>
      </div>
      <AbsoluteFill style={{ filter: `blur(${valueAt(blur.sigma, frame)}px)` }}>
        <div
          style={{
            position: "absolute",
            left: blur.text.x,
            top: blur.text.y,
            color: colors.ink,
            ...type(blur.text.font, blur.text.size, blur.text.weight),
          }}
        >
          {blur.text.content}
        </div>
        {blur.shapes.map((shape) => (
          <div
            key={shape.x}
            style={{
              ...box(shape.x, shape.y, shape.width, shape.height),
              borderRadius: shape.kind === "ellipse" ? "50%" : 0,
              backgroundColor: shape.color,
            }}
          />
        ))}
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: mask.text.x,
          top: mask.text.y,
          ...type(mask.text.font, mask.text.size, mask.text.weight),
          color: "transparent",
          backgroundImage: `linear-gradient(90deg,${cssStops(mask.stops)})`,
          backgroundSize: `${mask.period}px 100%`,
          backgroundPosition: `${valueAt(mask.offset, frame)}px 0`,
          backgroundRepeat: "repeat-x",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
        }}
      >
        {mask.text.content}
      </div>
      <div
        style={{
          ...box(blend.square.x, blend.square.y, blend.square.size, blend.square.size),
          borderRadius: blend.square.radius,
          backgroundColor: blend.square.color,
        }}
      />
      <div style={disc(blend.disc.x, blend.disc.y, blend.disc.size, blend.disc.color)} />
      <div
        style={{
          ...disc(
            valueAt(blend.multiply.x, frame),
            blend.multiply.y,
            blend.multiply.size,
            blend.multiply.color,
          ),
          mixBlendMode: "multiply",
        }}
      />
      <div
        style={{
          ...disc(
            blend.screen.x,
            valueAt(blend.screen.y, frame),
            blend.screen.size,
            blend.screen.color,
          ),
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
}
