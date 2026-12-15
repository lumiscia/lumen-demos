import { Blur } from "../../lib/filters.js";
import { Raster } from "../../lib/raster.js";
import { GradientDef, Svg, useSafeId } from "../../lib/svg.js";
import { Cloud, CloudDefs } from "../../parts/clouds.js";

const banks = [
  [120, 214, 650, 51],
  [741, 112, 430, 29],
  [1564, 250, 610, 36],
  [2228, 140, 590, 46],
  [260, 556, 446, 72],
  [1975, 510, 686, 68],
] as const;

/** The blue sky behind the monitor with soft clouds drifting left. */
export function DesktopSky({ time }: { time: number }) {
  const id = useSafeId();
  return (
    <Raster>
      <Svg>
        <defs>
          <GradientDef
            id={id}
            paint={{
              type: "linear",
              start: [0, 0],
              end: [0, 1],
              stops: [
                [0, "#1657dc"],
                [0.68, "#81ceff"],
                [1, "#e6faff"],
              ],
            }}
          />
        </defs>
        <rect width={1920} height={1440} fill={`url(#${id})`} />
      </Svg>
      <Blur radius={24}>
        <Svg>
          <CloudDefs id={`${id}c`} />
          {banks.map(([x, y, w, speed], i) => (
            <Cloud key={i} paint={`${id}c`} x={-time * speed + x} y={y} w={w} h={w * 0.34} />
          ))}
        </Svg>
      </Blur>
    </Raster>
  );
}
