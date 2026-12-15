import { clamp, fract, random, range, spring } from "../lib/math.js";
import { pathPoint, trim } from "../lib/paths.js";
import { Fill, Raster } from "../lib/raster.js";
import { At, Oval, Path, Rect, Svg } from "../lib/svg.js";
import { aqua, blue, cream, gold, grape, ink, pink, Sparkles, type Clock } from "./art.js";

function Cassette({ frame, beat }: Clock) {
  const shine = "M -118 -78 Q -76 -120 -32 -115";
  const blink = clamp(Math.abs(frame - 24) * 0.51, 0.08, 1);
  const smile = "M-91 32 Q0 88 91 32 Q 80 153 0 153 Q -80 153 -91 32 Z";
  const foot = "M-455 367 L-378 206 L378 206 L455 367 Z";
  return (
    <>
      <Rect x={-644} y={-364} w={1288} h={783} r={70} fill={ink} />
      <Rect x={-620} y={-341} w={1240} h={736} r={57} fill={grape} />
      <Rect x={-620} y={-366} w={1240} h={724} r={57} fill={pink} />
      <Rect x={-620} y={-366} w={1240} h={724} r={57} stroke={ink} strokeWidth={20} />
      <Rect x={-521} y={-279} w={1042} h={472} r={38} fill={cream} />
      <Rect x={-521} y={-179} w={1042} h={222} fill={gold} />
      <Rect x={-521} y={-192} w={1042} h={41} fill={aqua} />
      <Rect x={-521} y={-239} w={1042} h={33} fill={blue} />
      <Rect x={-521} y={-279} w={1042} h={472} r={38} stroke={ink} strokeWidth={17} />
      {[-1, 1].map((s) => (
        <At key={s} x={s * 302} y={-14}>
          <Oval x={0} y={0} w={312} fill={ink} />
          <Oval x={0} y={0} w={274} fill={cream} />
          {range(8).map((i) => (
            <At key={i} rotate={i * 45 + frame * 9}>
              <Rect x={-16} y={-145} w={32} h={45} r={6} fill={ink} />
            </At>
          ))}
          <At x={Math.sin(beat * 3) * 21} sx={1} sy={blink}>
            <Oval x={0} y={0} w={148} fill={ink} />
            <Oval x={-29} y={-30} w={49} fill={cream} />
            <Oval x={23} y={24} w={24} fill={aqua} />
          </At>
          <Path d={shine} stroke={cream} strokeWidth={9} />
        </At>
      ))}
      <Path d={smile} fill={ink} />
      <Oval x={0} y={118} w={97} h={48} fill={pink} />
      <Oval x={-139} y={70} w={63} h={35} fill={pink} />
      <Oval x={139} y={70} w={63} h={35} fill={pink} />
      <Path d={foot} fill={aqua} />
      <Path d={foot} stroke={ink} strokeWidth={18} />
      <Rect x={-177} y={253} w={354} h={39} r={17} fill={ink} />
      {[-1, 1].map((s) => (
        <g key={s}>
          <Oval x={280 * s} y={291} w={66} fill={ink} />
          {[-286, 286].map((y) => (
            <g key={y}>
              <Oval x={571 * s} y={y} w={42} fill={ink} />
              <Rect x={571 * s - 14} y={y - 4} w={28} h={8} fill={cream} />
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

/** SPRINGS: the cassette drops in on a spring and hops to the beat. */
export function Springs(clock: Clock) {
  const { frame, beat } = clock;
  const enter = 1 - spring(frame / 24, 275, 13);
  const phase = fract(beat);
  const hop = Math.sin(phase * Math.PI);
  const squash = Math.cos(phase * 2 * Math.PI) * 0.12;
  const y = hop * -160 + 762 - enter * 940;
  const sx = squash + 1 - enter * 0.18;
  const sy = 1 - squash + enter * 0.28;
  return (
    <Raster>
      <Fill color="#ffb936" />
      <Svg>
        {range(12).map((i) => (
          <At
            key={i}
            x={random(22, i) * 1920}
            y={fract(random(44, i) - frame * 0.014) * 1580}
            rotate={Math.sin(beat + i) * 32}
          >
            <Oval x={-39} y={48} w={96} h={75} fill={ink} />
            <Rect x={-14} y={-117} w={23} h={168} fill={ink} />
            <Path d="M0 -117 Q92 -88 70 -11 Q31 -58 0 -45Z" fill={ink} />
          </At>
        ))}
        <Sparkles frame={frame} paint={cream} />
        <At x={960} y={1160} sx={sx}>
          <Oval x={0} y={0} w={1190} h={93} fill="#ed6822" />
        </At>
        <At
          x={Math.sin(beat * Math.PI) * 84 + 960}
          y={y}
          rotate={Math.cos(beat * Math.PI) * 11}
          sx={sx}
          sy={sy}
        >
          <Cassette {...clock} />
        </At>
      </Svg>
    </Raster>
  );
}

const curve =
  "M-90 914 C310 290 614 333 935 704 C1364 1200 453 1281 667 652 C844 125 1463 122 1550 540 C1640 972 1084 977 1332 660 Q1606 343 2040 711";
const star =
  "M0 -214 Q13 -214 26 -179 L78 -74 L201 -54 Q228 -51 204 -26 L110 66 L130 178 Q133 211 101 194 L0 139 L-108 192 Q-138 203 -131 168 L-112 62 L-206 -28 Q-228 -51 -199 -56 L-78 -74 L-24 -185 Q-15 -214 0 -214Z";

/** MOTION PATHS: a star trails a rainbow along a looping route. */
export function Paths({ frame, beat, kick }: Clock) {
  const u = frame * 0.0235 + 0.041;
  const tail = Math.max(0, u - 0.56);
  const [hx, hy] = pathPoint(curve, u);
  const scale = kick * 0.16 + 1;
  return (
    <Raster>
      <Fill color="#24156d" />
      <Svg>
        <Sparkles frame={frame} paint={aqua} count={105} />
        <Sparkles frame={frame} paint={cream} count={36} />
        <path
          d={curve}
          fill="none"
          stroke="#917fff"
          strokeWidth={7}
          strokeDasharray={trim(curve, u, 1, [17, 27])}
        />
        {([pink, "#ff8343", gold, aqua, blue, grape] as const).map((paint, i) => (
          <At key={i} y={31 * i - 75}>
            <path
              d={curve}
              fill="none"
              stroke={paint}
              strokeWidth={33}
              strokeDasharray={trim(curve, tail, u)}
            />
          </At>
        ))}
        <At x={hx} y={hy} rotate={Math.sin(beat * 4) * 26} sx={scale}>
          <Path d={star} stroke={ink} strokeWidth={47} />
          <Path d={star} stroke={cream} strokeWidth={26} />
          <Path d={star} fill={gold} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <Oval x={52 * s} y={3} w={26} h={63} fill={ink} />
              <Oval x={85 * s} y={44} w={37} h={21} fill={pink} />
            </g>
          ))}
          <Path d="M-35 43 Q0 89 35 43" stroke={ink} strokeWidth={13} />
        </At>
      </Svg>
    </Raster>
  );
}
