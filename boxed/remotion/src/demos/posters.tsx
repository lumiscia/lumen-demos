import { clamp, ease, range, spring } from "../lib/math.js";
import { Fill, Raster } from "../lib/raster.js";
import { At, Oval, Path, Rect, Svg, useSafeId } from "../lib/svg.js";
import { baseline, GlyphText, measure, Text, type TextStyle } from "../lib/text.js";
import { aqua, blue, cream, gold, grape, ink, pink, Rays, Sparkles, type Clock } from "./art.js";

/** TEXT MASKS: the flight shows through FLY, which then zooms past the lens into the sky. */
export function Cutout({ frame, beat }: Clock) {
  const id = useSafeId();
  const zoom = ease.inExpo(clamp((frame - 24) / 15, 0, 1));
  const size = zoom * 11 + 1 + beat * 0.031;
  const rotate = Math.sin(beat * 1.4) * 6;
  const style: TextStyle = { font: "Anton", size: 1020, weight: 400, spacing: 22 };
  const title = (color: string, offset: number) => (
    <At x={960} y={668 + offset} rotate={rotate} sx={size}>
      <Text x={0} y={0} style={style} fill={color}>
        FLY
      </Text>
    </At>
  );
  // The poster sits over the sky with the stencil cut out of it, and fades as the sky takes over.
  const reveal = ease.inOutCubic(clamp((frame - 32) / 7, 0, 1));
  if (reveal >= 1) return null;
  return (
    <Svg style={{ opacity: 1 - reveal }}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1440}>
          <rect width={1920} height={1440} fill="#ffffff" />
          {title("#000000", 0)}
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        <rect width={1920} height={1440} fill="#321480" />
        <Rays frame={frame} paint="#5613b4" count={24} />
        <Sparkles frame={frame} paint={aqua} />
        {title(ink, 77)}
        {title(pink, 44)}
        {title(cream, 17)}
      </g>
    </Svg>
  );
}

const words = ["MAKE", "SOME", "NOISE!"] as const;

/** RICH TEXT: three highlighted words light up and jump in turn. */
export function Lyrics({ frame, beat }: Clock) {
  const style: TextStyle = { font: "Inter", size: 281, weight: 900, spacing: -16 };
  return (
    <Raster>
      <Fill color={blue} />
      <Svg>
        {range(20).map((i) => (
          <At key={i} x={960} y={i * 142 - 690 + frame * 4} rotate={-19}>
            <Rect x={-1400} y={0} w={2800} h={65} fill={grape} />
          </At>
        ))}
        <Sparkles frame={frame} paint={cream} count={68} />
        {words.map((word, i) => {
          const age = frame - i * 10;
          const active = i === 2 ? age >= 0 : age >= 0 && age < 10;
          const jump = Math.max(0.01, spring(Math.max(0, age) / 24, 290, 16));
          const big = active ? jump * 0.19 + 0.96 : 0.96;
          const color = ([gold, aqua, pink] as const)[i]!;
          const { width } = measure(word, style);
          const lineHeight =
            baseline({ ...style, valign: "top" }) - baseline({ ...style, valign: "bottom" });
          return (
            <At
              key={word}
              x={960 + (i === 1 ? 92 : -81)}
              y={305 + i * 353}
              rotate={i === 1 ? 3 : -3}
              sx={big}
            >
              <Rect
                x={-width / 2 - 44}
                y={-lineHeight / 2 - 3}
                w={width + 88}
                h={lineHeight + 6}
                r={38}
                fill={active ? color : ink}
              />
              <GlyphText
                x={0}
                y={0}
                content={word}
                style={style}
                fill={active ? ink : cream}
                pose={(glyph) => ({ dy: Math.sin(glyph * 1.3 + beat * 4) * 12 })}
              />
            </At>
          );
        })}
      </Svg>
    </Raster>
  );
}

const flowers = [
  gold,
  "#ff793d",
  pink,
  "#ff80c1",
  grape,
  blue,
  aqua,
  "#5ff590",
  "#a7e741",
  "#ffe86c",
];

/** VECTOR ART: a smiling daisy with a ring of smaller ones over a turning checkerboard. */
export function Garden({ frame, beat, kick }: Clock) {
  const id = useSafeId();
  const wink = clamp(Math.abs(frame - 19) * 0.45, 0.09, 1);
  return (
    <Raster>
      <Fill color="#a24bfa" />
      <Svg>
        <defs>
          <g id={id}>
            {flowers.map((color, i) => (
              <At key={i} rotate={frame * 4.8 + 36 * i}>
                <Oval x={0} y={-315} w={239} h={406} stroke={ink} strokeWidth={28} />
                <Oval x={0} y={-315} w={239} h={406} fill={color} />
              </At>
            ))}
            <At rotate={Math.sin(beat * 2.5) * 14}>
              <Oval x={0} y={0} w={547} fill={ink} />
              <Oval x={0} y={0} w={514} fill={gold} />
              <Oval x={-88} y={-55} w={62} h={131} fill={ink} />
              <At x={88} y={-55} sx={1} sy={wink}>
                <Oval x={0} y={0} w={62} h={131} fill={ink} />
              </At>
              <Path d="M -152 39 C -103 208 103 208 152 39" stroke={ink} strokeWidth={25} />
              {[-1, 1].map((s) => (
                <Oval key={s} x={s * 172} y={23} w={68} h={35} fill={pink} />
              ))}
            </At>
          </g>
        </defs>
        <At x={960} y={720} rotate={frame * 0.82}>
          {range(140).map((i) => (
            <Rect
              key={i}
              x={(i % 10) * 404 - 2090 + (Math.floor(i / 10) % 2) * 202}
              y={Math.floor(i / 10) * 202 - 1414}
              w={202}
              h={202}
              fill="#df84fc"
            />
          ))}
        </At>
        {range(7).map((i) => {
          const angle = (i * 2 * Math.PI) / 7 + beat * 1.13;
          return (
            <At key={i} x={Math.cos(angle) * 862 + 960} y={Math.sin(angle) * 733 + 646} sx={0.354}>
              <use href={`#${id}`} />
            </At>
          );
        })}
        <At x={960} y={638} sx={kick * 0.126 + 0.965}>
          <use href={`#${id}`} />
        </At>
      </Svg>
    </Raster>
  );
}
