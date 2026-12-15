import { Text, type TextStyle } from "../lib/text.js";
import { At, GradientDef, Path, useSafeId, type Gradient } from "../lib/svg.js";

const headline = (size: number): TextStyle => ({ font: "Anton", size, weight: 400 });

// The two offers share a 22-point foil sticker.
const points = Array.from({ length: 44 }, (_, i) => {
  const a = (i * Math.PI) / 22;
  const r = i % 2 === 0 ? 287 : 338;
  return [Math.cos(a) * r, Math.sin(a) * r].join(" ");
});
const shape = "M" + points.join(" L") + " Z";
const foil: Gradient = {
  type: "radial",
  center: [0.5, 0.43],
  radius: 0.54,
  stops: [
    [0, "#fff864"],
    [0.64, "#ffbe0d"],
    [1, "#fa6a00"],
  ],
};

function Red({ content, y, size }: { content: string; y: number; size: number }) {
  return (
    <>
      <Text x={5} y={y + 8} style={headline(size)} fill="#ffffff">
        {content}
      </Text>
      <Text x={0} y={y} style={headline(size)} fill="#d91004">
        {content}
      </Text>
    </>
  );
}

/** The foil sticker with either offer, drawn into an SVG. */
export function Sticker({
  offer,
  x,
  y,
  scale,
  angle,
}: {
  offer: "code" | "price";
  x: number;
  y: number;
  scale: number;
  angle: number;
}) {
  const id = useSafeId();
  return (
    <At x={x} y={y} rotate={angle} sx={scale}>
      <defs>
        <GradientDef id={id} paint={foil} />
      </defs>
      <Path d={shape} stroke="#ffffff" strokeWidth={39} />
      <Path d={shape} stroke="#f32f09" strokeWidth={25} />
      <Path d={shape} fill={`url(#${id})`} />
      {offer === "code" ? (
        <>
          <Red content="VIDEO" y={-77} size={169} />
          <Red content="BY CODE!" y={85} size={127} />
        </>
      ) : (
        <>
          <Text x={0} y={-124} style={headline(64)} fill="#081542">
            OPEN SOURCE
          </Text>
          <Red content="$0.00" y={30} size={197} />
        </>
      )}
    </At>
  );
}

const chrome: Gradient = {
  type: "linear",
  start: [0, 0],
  end: [0, 1],
  stops: [
    [0, "#7999db"],
    [0.44, "#ffffff"],
    [0.5, "#122965"],
    [0.91, "#f6ffff"],
    [1, "#90c4ff"],
  ],
};
const gold: Gradient = {
  type: "linear",
  start: [0, 0],
  end: [0, 1],
  stops: [
    [0, "#fff457"],
    [1, "#ff9600"],
  ],
};

/** “SOURCE CODE INCLUDED!” in chrome and gold, the gold line fading in with `appear`. */
export function SourceTitle({ appear }: { appear: number }) {
  const id = useSafeId();
  return (
    <>
      <defs>
        <GradientDef id={`${id}c`} paint={chrome} />
        <GradientDef id={`${id}g`} paint={gold} />
      </defs>
      <Text x={960} y={560} style={headline(254)} fill={`url(#${id}c)`}>
        SOURCE CODE
      </Text>
      <Text x={960} y={845} style={headline(317)} fill={`url(#${id}g)`} opacity={appear}>
        INCLUDED!
      </Text>
    </>
  );
}
