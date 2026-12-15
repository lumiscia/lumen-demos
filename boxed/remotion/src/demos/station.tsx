import { clamp, ease, keyframes, range, spring } from "../lib/math.js";
import { Fill, Raster } from "../lib/raster.js";
import { At, Oval, Path, Rect, Svg } from "../lib/svg.js";
import { GlyphText, Text } from "../lib/text.js";
import {
  aqua,
  blue,
  cream,
  gold,
  heavy,
  ink,
  Lettering,
  pink,
  Rays,
  Sparkles,
  type Clock,
} from "./art.js";

/** GLYPH ANIMATION: WAVE rises glyph by glyph and keeps rolling, with an FM badge. */
export function Station({ frame }: Clock) {
  const pop = Math.max(0.001, spring(Math.max(0, frame - 13) / 24, 280, 13));
  const wave = "M-100 1080 Q 180 900 440 1080 T 980 1080 T 1520 1080 T 2600 1080";
  return (
    <Raster>
      <Fill color="#0086ef" />
      <Svg>
        <Rays frame={frame} paint="#00bdec" />
        <Oval x={960} y={616} w={983} fill={gold} />
        {range(6).map((i) => (
          <At key={i} x={frame * -6} y={i * 66}>
            <Path d={wave} stroke={i % 2 ? cream : aqua} strokeWidth={27} />
          </At>
        ))}
        <Sparkles frame={frame} paint={cream} />
        {([ink, blue, aqua, pink, gold, cream] as const).map((color, index) => (
          <At key={index} x={960} y={747 - index * 27} rotate={-8}>
            <GlyphText
              x={0}
              y={0}
              content="WAVE"
              style={{ font: "Anton", size: 608, weight: 400, spacing: 6 }}
              fill={color}
              stroke={ink}
              strokeWidth={34}
              paintOrder="stroke"
              strokeLinejoin="round"
              pose={(glyph) => {
                const lift =
                  (1 - ease.outBack(clamp((frame + 3 - glyph * 2.1) / 10, 0, 1))) * -1090;
                const phase = frame * 0.26 - glyph * 1.36;
                return {
                  dy: Math.sin(phase - (5 - index) * 0.15) * 88 + lift,
                  rotate: Math.cos(phase) * 8,
                };
              }}
            />
          </At>
        ))}
        <At x={1470} y={926} rotate={12} sx={pop}>
          <Oval x={0} y={0} w={390} h={242} fill={ink} />
        </At>
        <At x={1470} y={905} rotate={12} sx={pop}>
          <Oval x={0} y={0} w={390} h={242} fill={pink} stroke={ink} strokeWidth={14} />
        </At>
        <Lettering
          x={1470}
          y={905}
          size={165}
          rotate={12}
          scale={pop}
          style={{ spacing: -9 }}
          fill={cream}
        >
          FM
        </Lettering>
      </Svg>
    </Raster>
  );
}

/** EXPRESSIONS: one frequency drives the readout, needle and station lock. */
export function Tuner({ frame, kick }: Clock) {
  const mhz = keyframes(frame, [
    [0, 88.1, "outCubic"],
    [11, 94.3, "inOutCubic"],
    [21, 102.7, "outBack"],
    [30, 99.9, "hold"],
  ]);
  const lock = Math.abs(mhz - 99.9) < 0.05 && frame >= 28;
  const x = (mhz - 88) * 75 + 210;
  const mono = { font: "Geist Mono" } as const;
  return (
    <Raster>
      <Fill color={ink} />
      <Svg>
        <Rect x={55} y={92} w={1810} h={1098} r={90} fill={blue} />
        <Rect x={84} y={120} w={1752} h={1040} r={76} stroke={aqua} strokeWidth={12} />
        <Rect x={107} y={150} w={1706} h={984} r={68} fill="#0d1036" />
        {range(101).map((i) => (
          <At key={i} x={i * 15 + 210} y={811} sx={1} sy={i % 10 === 0 ? 1 : 0.49}>
            <Rect x={-3} y={0} w={6} h={86} fill={cream} />
          </At>
        ))}
        {range(28).map((i) => (
          <At
            key={i}
            x={i * 51 + 270}
            y={666}
            sx={1}
            sy={Math.sin(i * 1.35 + frame * 0.55) * 0.45 + 0.57 + kick * 0.2}
          >
            <Rect x={-16} y={-72} w={32} h={144} r={8} fill={aqua} />
          </At>
        ))}
        <Rect x={198} y={795} w={1524} h={9} fill={aqua} />
        <Rect x={x - 7} y={759} w={14} h={307} fill={pink} />
        <At x={x} y={750}>
          <Path d="M-30 0 L30 0 L0 44 Z" fill={pink} />
        </At>
        <Rect x={1305} y={220} w={429} h={151} r={30} fill={pink} />
        {range(6).map((i) => (
          <Text key={i} x={210 + 300 * i} y={980} style={heavy(72, mono)} fill={cream}>
            {String(88 + i * 4)}
          </Text>
        ))}
        <Text
          x={762}
          y={392}
          style={heavy(mhz >= 99.96 ? 330 : 396, { ...mono, spacing: -29 })}
          fill={lock ? "#b9ff28" : gold}
        >
          {mhz.toFixed(1)}
        </Text>
        <Text x={1510} y={475} style={heavy(144)} fill={aqua}>
          FM
        </Text>
        <Text x={1520} y={295} style={heavy(83)} fill={cream}>
          {lock ? "ON AIR" : "SEEK"}
        </Text>
      </Svg>
    </Raster>
  );
}
