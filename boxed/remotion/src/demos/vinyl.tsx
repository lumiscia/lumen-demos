import { clamp, ease, range } from "../lib/math.js";
import { Fill, Raster } from "../lib/raster.js";
import { At, Oval, Path, Rect, Svg, useSafeId } from "../lib/svg.js";
import { baseline, fontStyle } from "../lib/text.js";
import { aqua, blue, cream, gold, ink, pink, Rays, Sparkles, type Clock } from "./art.js";

const bolt = "M 30 -128 L -93 15 L -13 15 L -36 128 L 96 -27 L 14 -27 Z";
const sheen = "M 0 0 L -328 -366 A 491 491 0 0 1 -60 -486 Z";

/** The record: grooves, sheen, label and lightning bolt. */
export function Record() {
  return (
    <>
      <Oval x={0} y={0} w={1020} fill={cream} />
      <Oval x={0} y={0} w={999} fill={ink} />
      <Path d={sheen} fill="#504693" />
      <At rotate={180}>
        <Path d={sheen} fill="#4135a1" />
      </At>
      {range(13).map((i) => (
        <Oval
          key={i}
          x={0}
          y={0}
          w={977 - i * 24}
          stroke={i % 4 ? "#6254ba" : "#0a092c"}
          strokeWidth={4}
        />
      ))}
      <Oval x={0} y={0} w={631} fill={pink} />
      <Oval x={0} y={0} w={581} stroke={cream} strokeWidth={7} />
      <Oval x={0} y={0} w={335} fill={gold} />
      <Oval x={0} y={0} w={330} stroke={ink} strokeWidth={12} />
      <Path d={bolt} stroke={ink} strokeWidth={20} />
      <Path d={bolt} fill={cream} />
      <Oval x={0} y={0} w={45} fill={ink} />
      <Oval x={0} y={0} w={22} fill={aqua} />
    </>
  );
}

const phrase = "WAVE FM  •  LUMEN  •  WAVE FM  •  LUMEN  •  ";
const arm = "M0 0 L-45 457 L-294 639";

/** CURVED TEXT: the label's phrase runs round the spinning record as the tonearm drops. */
export function Vinyl({ frame, beat }: Clock) {
  const turn = frame * 5.4;
  const size = 51;
  const style = { font: "Geist Mono", size, weight: 850 } as const;
  return (
    <Raster>
      <Fill color="#fb5b29" />
      <Svg>
        <Rays frame={frame} paint={gold} count={22} />
        <Sparkles frame={frame} paint={cream} />
        <Oval x={944} y={680} w={1020} fill={ink} />
        <At x={920} y={650} rotate={turn}>
          <Record />
        </At>
        {Array.from(phrase, (char, i) => {
          if (char === " ") return null;
          const a = (i * 2 * Math.PI) / phrase.length + (turn * Math.PI) / 180;
          const cx = 920 + Math.sin(a) * 233;
          const cy = 650 - Math.cos(a) * 233;
          return (
            <text
              key={i}
              x={cx}
              y={cy + baseline(style)}
              textAnchor="middle"
              transform={`rotate(${(a * 180) / Math.PI} ${cx} ${cy})`}
              style={fontStyle(style)}
              fill={cream}
            >
              {char}
            </text>
          );
        })}
        <At x={1588} y={256} rotate={ease.outCubic(clamp(frame / 15, 0, 1)) * 31 - 34 + beat}>
          <Path d={arm} stroke={ink} strokeWidth={76} />
          <Path d={arm} stroke={cream} strokeWidth={48} />
          <Path d={arm} stroke={aqua} strokeWidth={15} />
          <At x={-310} y={656} rotate={52}>
            <Rect x={-64} y={-99} w={128} h={198} r={22} fill={ink} />
          </At>
          <At x={-310} y={656} rotate={52}>
            <Rect x={-53} y={-89} w={106} h={178} r={15} fill={pink} />
          </At>
          <Oval x={0} y={0} w={208} fill={ink} />
          <Oval x={0} y={0} w={168} fill={aqua} />
          <Oval x={0} y={0} w={102} fill={blue} />
          <Oval x={0} y={0} w={35} fill={cream} />
        </At>
      </Svg>
    </Raster>
  );
}

/** 2D INSTANCING: 59 records fan out into a spiral around the big one. */
export function Repeaters({ frame, beat, kick }: Clock) {
  const t = frame / 39;
  const fan = ease.outCubic(clamp(t * 1.54, 0, 1));
  const zoom = ease.outBack(clamp(t * 1.56, 0, 1)) * -0.65 + 1 + kick * 0.049;
  const id = useSafeId();
  return (
    <Raster>
      <Fill color="#bf45f4" />
      <Svg>
        <defs>
          <g id={id}>
            <Oval x={0} y={0} w={257} fill={ink} />
            <Oval x={0} y={0} w={242} stroke={cream} strokeWidth={7} />
            <Oval x={0} y={0} w={202} stroke={blue} strokeWidth={6} />
            <Oval x={0} y={0} w={168} stroke={blue} strokeWidth={6} />
            <Oval x={0} y={0} w={130} fill={gold} />
            <At sx={0.44}>
              <Path d={bolt} fill={pink} />
            </At>
            <Oval x={0} y={0} w={11} fill={cream} />
          </g>
        </defs>
        <Rays frame={frame} paint={pink} />
        {range(59).map((i) => {
          const a = i * 0.37 + frame * 0.14 + Math.sin(beat * 2) * i * 0.033;
          const radius = (i * 13.2 + 202) * fan;
          const size = i * 0.015 + 0.6 + kick * 0.18;
          return (
            <At
              key={i}
              x={Math.cos(a) * radius + 960}
              y={Math.sin(a) * radius + 674}
              rotate={a * 57.3}
              sx={size}
            >
              <use href={`#${id}`} />
            </At>
          );
        })}
        <At x={960} y={674} rotate={frame * 10} sx={zoom}>
          <Record />
        </At>
      </Svg>
    </Raster>
  );
}
