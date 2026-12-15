import { src } from "../../lib/assets.js";
import { range, smoothstep } from "../../lib/math.js";
import { Place, Raster, Zoom } from "../../lib/raster.js";
import { GradientDef, Path, Rect, Svg, useSafeId } from "../../lib/svg.js";
import { Text } from "../../lib/text.js";

const ink = "#05154b";

function Label({
  children,
  x,
  y,
  size,
  weight,
  color = ink,
}: {
  children: string;
  x: number;
  y: number;
  size: number;
  weight: number;
  color?: string;
}) {
  return (
    <Text x={x} y={y} style={{ size, weight, spacing: -0.8 }} fill={color}>
      {children}
    </Text>
  );
}

function Desktop({ power }: { power: number }) {
  const id = useSafeId();
  return (
    <Svg>
      <defs>
        <GradientDef
          id={id}
          space="userSpaceOnUse"
          paint={{
            type: "linear",
            start: [0, 0.2],
            end: [0, 0.85],
            stops: [
              [0, "#082d9a"],
              [0.39, "#116ae7"],
              [0.67, "#082ba0"],
              [1, "#071864"],
            ],
          }}
        />
      </defs>
      <rect width={1920} height={1440} fill={`url(#${id})`} />
      {range(23).map((i) => (
        <g
          key={i}
          transform={`translate(${power * -44} ${i * 9 + 557})`}
          opacity={Math.max(0, Math.sin(i * 0.14) * 0.43)}
        >
          <Path d="M180 100 C680 -250 921 327 1690 -50" stroke="#5de9ff" strokeWidth={3} />
        </g>
      ))}
    </Svg>
  );
}

function Window({ power }: { power: number }) {
  const id = useSafeId();
  const progress = smoothstep(0.45, 3.6, power);
  return (
    <Svg>
      <defs>
        <GradientDef
          id={`${id}w`}
          paint={{
            type: "linear",
            start: [0, 0],
            end: [0, 0.16],
            stops: [
              [0, "#64aaff"],
              [0.13, "#1352f6"],
              [0.82, "#0638d3"],
              [1, "#0c39e6"],
            ],
          }}
        />
        <GradientDef
          id={`${id}b`}
          paint={{
            type: "linear",
            start: [0, 0],
            end: [0, 1],
            stops: [
              [0, "#21aa28"],
              [0.28, "#8bf770"],
              [0.65, "#26c53a"],
              [1, "#079b19"],
            ],
          }}
        />
      </defs>
      <Rect x={608} y={457} w={704} h={412} r={14} fill={`url(#${id}w)`} />
      <Rect x={614} y={523} w={692} h={340} r={6} fill="#f1eee1" />
      <Label x={755} y={490} size={36} weight={760} color="#ffffff">
        Lumen Setup
      </Label>
      <Rect
        x={1246}
        y={469}
        w={43}
        h={43}
        r={7}
        fill="#f3431c"
        stroke="#fff5ed"
        strokeWidth={2.5}
      />
      <Path d="M1256 479L1279 502 M1279 479L1256 502" stroke="#ffffff" strokeWidth={4} />
      <Label x={1054} y={600} size={43} weight={760}>
        Installing Lumen...
      </Label>
      <Label x={1054} y={667} size={30} weight={570}>
        Rendering commercial.mp4
      </Label>
      <Rect x={863} y={710} w={380} h={53} r={5} fill="#fbfbfb" stroke="#858580" strokeWidth={3} />
      {range(19)
        .filter((i) => i < progress * 19)
        .map((i) => (
          <Rect key={i} x={i * 19 + 873} y={719} w={16} h={35} fill={`url(#${id}b)`} />
        ))}
    </Svg>
  );
}

/** The setup window opening on the desktop as the installer runs. */
export function Installer({ power, centerY }: { power: number; centerY: number }) {
  const open = smoothstep(0.27, 0.69, power) * 0.99 + 0.01;
  return (
    <Raster>
      <Desktop power={power} />
      <Zoom scale={open} pivot={[960, centerY]}>
        <Window power={power} />
        <Place src={src("cover")} x={709} y={693} w={1280} h={1600} sx={0.148} sy={0.212} />
      </Zoom>
    </Raster>
  );
}
