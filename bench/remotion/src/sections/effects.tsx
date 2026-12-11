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
  sample,
  spec,
  wipe,
} from "@lumen-demos/bench-workload/sections/effects";
import { box, circle } from "../css.js";
import { Fonts } from "../fonts.js";

const type = (font: string, size: number, weight = 400): CSSProperties => ({
  fontFamily: `'${font}'`,
  fontSize: size,
  fontWeight: weight,
  lineHeight: 1.2,
  whiteSpace: "nowrap",
});

function Field() {
  const frame = useCurrentFrame();
  const { size } = field;
  return (
    <div
      style={{
        ...box(spec.width / 2 - size / 2, spec.height / 2 - size / 2, size, size),
        background: `linear-gradient(90deg,${cssStops(field.stops)})`,
        transform: `rotate(${sample(field.rotation, frame)}deg)`,
      }}
    />
  );
}

function Glow() {
  const frame = useCurrentFrame();
  const { size } = glow;
  return (
    <div
      style={{
        ...box(sample(glow.x, frame) - size / 2, glow.y - size / 2, size, size),
        background: `radial-gradient(circle closest-side,${cssStops(glow.stops)})`,
        transform: `scale(${sample(glow.scale, frame)})`,
      }}
    />
  );
}

function Cards() {
  const frame = useCurrentFrame();
  const { shadow, label } = cards;
  return cards.items.map((card) => (
    <div
      key={card.label}
      style={{
        ...box(card.x, sample(card.y, frame), cards.width, cards.height),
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
  ));
}

function Wipe() {
  const frame = useCurrentFrame();
  const { text } = wipe;
  return (
    <div
      style={{
        ...box(wipe.x, wipe.y, wipe.width, wipe.height),
        background: `linear-gradient(to bottom right,${cssStops(wipe.stops)})`,
        clipPath: `circle(${sample(wipe.radius, frame)}px at ${wipe.centre.x}px ${wipe.centre.y}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: text.x - wipe.x,
          top: text.y - wipe.y,
          color: colors.paper,
          ...type(text.font, text.size),
        }}
      >
        {text.content}
      </div>
    </div>
  );
}

function Blur() {
  const frame = useCurrentFrame();
  const { text } = blur;
  return (
    <AbsoluteFill style={{ filter: `blur(${sample(blur.sigma, frame)}px)` }}>
      <div
        style={{
          position: "absolute",
          left: text.x,
          top: text.y,
          color: colors.ink,
          ...type(text.font, text.size, text.weight),
        }}
      >
        {text.content}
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
  );
}

function GradientText() {
  const frame = useCurrentFrame();
  const { text } = mask;
  return (
    <div
      style={{
        position: "absolute",
        left: text.x,
        top: text.y,
        ...type(text.font, text.size, text.weight),
        color: "transparent",
        backgroundImage: `linear-gradient(90deg,${cssStops(mask.stops)})`,
        backgroundSize: `${mask.period}px 100%`,
        backgroundPosition: `${sample(mask.offset, frame)}px 0`,
        backgroundRepeat: "repeat-x",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
      }}
    >
      {text.content}
    </div>
  );
}

function Blends() {
  const frame = useCurrentFrame();
  const { square, multiply, screen } = blend;
  return (
    <>
      <div
        style={{
          ...box(square.x, square.y, square.size, square.size),
          borderRadius: square.radius,
          backgroundColor: square.color,
        }}
      />
      <div style={circle(blend.disc.x, blend.disc.y, blend.disc.size, blend.disc.color)} />
      <div
        style={{
          ...circle(sample(multiply.x, frame), multiply.y, multiply.size, multiply.color),
          mixBlendMode: "multiply",
        }}
      />
      <div
        style={{
          ...circle(screen.x, sample(screen.y, frame), screen.size, screen.color),
          mixBlendMode: "screen",
        }}
      />
    </>
  );
}

export function Effects() {
  return (
    <AbsoluteFill style={{ backgroundColor: colors.paper, overflow: "hidden" }}>
      <Fonts />
      <Field />
      <Glow />
      <Cards />
      <Wipe />
      <Blur />
      <GradientText />
      <Blends />
    </AbsoluteFill>
  );
}
