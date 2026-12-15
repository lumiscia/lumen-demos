import { conditions, speedup, times } from "../../../src/benchmark.js";
import { clamp, ease, fract, pop, random, range } from "../lib/math.js";
import { Flash, Raster } from "../lib/raster.js";
import { At, GradientDef, Path, Rect, Svg, useSafeId, type Gradient } from "../lib/svg.js";
import { Text, type TextStyle } from "../lib/text.js";
import { Glint } from "../parts/motion.js";
import { comparisonBeats, reelEnd } from "../timing.js";

const ink = "#08093b";
const anton = (size: number, spacing = 0): TextStyle => ({
  font: "Anton",
  size,
  weight: 400,
  spacing,
});

const sky: Gradient = {
  type: "linear",
  start: [0, 0],
  end: [0, 1],
  stops: [
    [0, "#121174"],
    [0.34, "#027dff"],
    [0.62, "#7324df"],
    [0.83, "#2f0a86"],
    [1, ink],
  ],
};
const chrome: Gradient = {
  type: "linear",
  start: [0, 0],
  end: [0, 1],
  stops: [
    [0, "#79dfff"],
    [0.41, "#ffffff"],
    [0.49, "#b8f7ff"],
    [0.5, "#2244bb"],
    [0.83, "#80d7ff"],
    [1, "#ffffff"],
  ],
};
const gold: Gradient = {
  type: "linear",
  start: [0, 0],
  end: [0, 1],
  stops: [
    [0, "#fffec9"],
    [0.53, "#ffed28"],
    [1, "#ff8705"],
  ],
};

function Flag({ t }: { t: number }) {
  return (
    <>
      <Rect x={-160} y={0} w={2240} h={112} fill={ink} />
      {range(40).map((i) => (
        <Rect
          key={i}
          x={i * 56 - 224 + fract(t) * 112}
          y={(i % 2) * 56}
          w={56}
          h={56}
          fill="#f2ffff"
        />
      ))}
      <Rect x={-160} y={112} w={2240} h={10} fill="#ff327d" />
    </>
  );
}

function Speedway({ t, id }: { t: number; id: string }) {
  return (
    <>
      <rect width={1920} height={1440} fill={`url(#${id}s)`} />
      <At x={960} y={550} rotate={-6}>
        {range(82).map((i) => (
          <At
            key={i}
            x={fract(random(1, i) + t * (random(2, i) + 0.41)) * 3000 - 1600}
            y={random(3, i) * 1270 - 635}
            sx={random(4, i) + 0.25}
            sy={random(5, i) + 0.15}
            opacity={random(6, i) * 0.57}
          >
            <Path d="M0 0 L660 -8 L660 12 Z" fill="#65faff" />
          </At>
        ))}
      </At>
      <At x={0} y={-12}>
        <Flag t={t} />
      </At>
      <At x={1920} y={1452} rotate={180}>
        <Flag t={t} />
      </At>
      <At x={960} y={81}>
        <Path d="M-299 -100 H299 L230 65 H-230 Z" fill={ink} />
        <Text x={0} y={0} style={anton(84, 9)} fill="#ffffff">
          LUMEN
        </Text>
      </At>
    </>
  );
}

const arrow = "M-66 -72 L-9 -72 L47 0 L-9 72 L-66 72 L-10 0 Z";
function Chevrons() {
  return (
    <>
      {(["#ff246d", "#ff9b00", "#ffef22"] as const).map((color, i) => (
        <At key={i} x={i * 88}>
          <Path d={arrow} stroke={ink} strokeWidth={15} />
          <Path d={arrow} fill={color} />
        </At>
      ))}
    </>
  );
}

function Headline({ t, id }: { t: number; id: string }) {
  const number = anton(472, 18);
  const words = anton(172);
  const punch = Math.sin(t * Math.PI * 2) * 0.011 + 1;
  const enter = 1 - ease.outCubic(clamp(t / 0.67, 0, 1));
  return (
    <At x={enter * -1900 + 960} y={545} rotate={t * 0.35 - 5} sx={punch * (t * 0.009 + 0.944)}>
      <At y={-119}>
        <Text x={0} y={29} style={number} fill="none" stroke={ink} strokeWidth={47}>
          {speedup}
        </Text>
        <Text x={0} y={0} style={number} fill="none" stroke="#061856" strokeWidth={39}>
          {speedup}
        </Text>
        <Text x={0} y={0} style={number} fill="none" stroke="#e0ffff" strokeWidth={16}>
          {speedup}
        </Text>
        <Text x={0} y={0} style={number} fill={`url(#${id}c)`}>
          {speedup}
        </Text>
      </At>
      <At y={224} sx={clamp(pop(t - 0.44), 0.001, 1.12)}>
        <Text x={0} y={18} style={words} fill="none" stroke={ink} strokeWidth={28}>
          RENDER SPEED
        </Text>
        <Text x={0} y={0} style={words} fill="none" stroke={ink} strokeWidth={23}>
          RENDER SPEED
        </Text>
        <Text x={0} y={0} style={words} fill={`url(#${id}g)`}>
          RENDER SPEED
        </Text>
        <At x={-780}>
          <Chevrons />
        </At>
        <At x={780} sx={-1} sy={1}>
          <Chevrons />
        </At>
      </At>
    </At>
  );
}

export function Comparison({ beat }: { beat: number }) {
  const id = useSafeId();
  const t = clamp(beat - reelEnd, 0, comparisonBeats);
  return (
    <Raster>
      <Svg>
        <defs>
          <GradientDef id={`${id}s`} paint={sky} />
          <GradientDef id={`${id}c`} paint={chrome} />
          <GradientDef id={`${id}g`} paint={gold} />
        </defs>
        <Speedway t={t} id={id} />
        <Headline t={t} id={id} />
        <Rect x={0} y={928} w={1920} h={400} fill="#08093bef" />
        <Rect x={0} y={928} w={1920} h={10} fill="#ff3682" />
        {times.map(({ name, time, x, nameX, timeX }, i) => (
          <At key={name} x={x} y={1060} sx={clamp(pop(t - (0.96 + i * 0.38)), 0.001, 1.1)}>
            <Text x={nameX} y={0} style={anton(120)} fill="#ffffff">
              {name}
            </Text>
            <Text x={timeX} y={0} style={anton(152)} fill="#ffed28">
              {time}
            </Text>
          </At>
        ))}
        <At x={858} y={1060} sx={clamp(pop(t - 1.12), 0.001, 1.1)}>
          <Text x={0} y={0} style={anton(86)} fill="#ff568a">
            VS
          </Text>
        </At>
        <Text x={960} y={1236} style={{ font: "Geist Mono", size: 62, weight: 780 }} fill="#8cfbff">
          {conditions}
        </Text>
      </Svg>
      <Glint x={t * 0.22 - 0.81} y={-0.34} strength={0.67} />
      <Flash beat={beat} at={reelEnd} />
      <Flash beat={beat} at={reelEnd + comparisonBeats} />
    </Raster>
  );
}
