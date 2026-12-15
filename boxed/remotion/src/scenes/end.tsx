import { useMemo } from "react";
import { decay, pop, smoothstep } from "../lib/math.js";
import { Flash, Raster, Zoom } from "../lib/raster.js";
import { Rect, Svg } from "../lib/svg.js";
import { Text } from "../lib/text.js";
import { Photo, shutterOffsets } from "../lib/three.js";
import { Backdrop, Glint, screenX, screenY } from "../parts/motion.js";
import { packaging, type Pose } from "../parts/packaging.js";
import { SourceTitle, Sticker } from "../parts/print.js";

/** The back cover pulls past the lens and settles while it turns. */
export function Specs({ beat, start }: { beat: number; start: number }) {
  const create = useMemo(
    () =>
      packaging(["carton"], (at) => {
        const t = at - start;
        const push = 1 - decay(t, 3.6);
        return {
          carton: {
            x: t * -0.055 + 0.11,
            y: t * 0.067 + push * 0.186 - 0.49,
            size: push * -1.32 + 2.85 - t * 0.127,
            yaw: t * 0.106 + Math.PI - 0.24,
            pitch: -0.08,
            roll: t * 0.032 - 0.09,
          },
        };
      }),
    [start],
  );
  return (
    <Raster>
      <Backdrop clock={beat} />
      <Photo create={create} beat={beat} offsets={shutterOffsets(4, 162)} />
      <Flash beat={beat} at={start} />
      <Flash beat={beat} at={start + 4} />
    </Raster>
  );
}

/** SOURCE CODE INCLUDED! spins in and lands with a hard shadow. */
export function Source({ beat, start }: { beat: number; start: number }) {
  const s = beat - start;
  const size = decay(s, 10) * 1.6 + 1 + s * 0.05;
  return (
    <Raster>
      <Backdrop clock={beat} />
      <Raster style={{ filter: "drop-shadow(0px 42px 2.8px #031550)" }}>
        <Zoom scale={size} rotate={s * 2.63 - 5.4}>
          <Svg>
            <SourceTitle appear={smoothstep(0.72, 0.97, s)} />
          </Svg>
        </Zoom>
      </Raster>
      <Glint x={s * 0.5 - 0.66} y={-0.21} strength={0.79} />
      <Flash beat={beat} at={start} />
      <Flash beat={beat} at={start + 1} strength={0.32} />
    </Raster>
  );
}

const box = (s: number): Pose => ({
  x: -0.247,
  y: -0.074,
  size: 0.618,
  yaw: Math.sin(s * 1.63) * 0.12 + 0.31,
  pitch: 0.052,
  roll: Math.sin(s * 3) * -0.024 - 0.086,
});
const cd = (s: number): Pose => ({
  x: -0.038,
  y: Math.cos(s * 3) * 0.017 + 0.145,
  size: 0.179,
  yaw: -0.32,
  pitch: 0.11,
  roll: s * 0.1 - 0.18,
});

/** The box, disc and price sticker, with the repository address along the bottom. */
export function Price({ beat, start }: { beat: number; start: number }) {
  const s = beat - start;
  const carton = useMemo(
    () => packaging(["carton"], (at) => ({ carton: box(at - start) })),
    [start],
  );
  const disc = useMemo(() => packaging(["disc"], (at) => ({ disc: cd(at - start) })), [start]);
  const push = 1 / (s * -0.023 + 1);
  const caption = smoothstep(0.65, 1.1, s);
  return (
    <Raster>
      <Zoom scale={push}>
        <Backdrop clock={beat} />
        <Photo create={carton} beat={beat} />
        <Photo create={disc} beat={beat} />
        <Svg>
          <Sticker
            offer="price"
            x={screenX(0.304)}
            y={screenY(-0.044)}
            scale={Math.max(0.001, pop(s - 0.39))}
            angle={Math.sin(s * 3) * 2.17 - 9.16}
          />
        </Svg>
        <Glint x={-0.141} y={-0.006} strength={0.65} />
      </Zoom>
      {caption > 0 ? (
        <Svg style={{ opacity: caption }}>
          <Rect x={0} y={1230} w={1920} h={210} fill="#03134cdf" />
          <Text
            x={960}
            y={1324}
            style={{ font: "Geist Mono", size: 87, weight: 710, spacing: -1.5 }}
            fill="#ffffff"
          >
            github.com/lumiscia/lumen
          </Text>
        </Svg>
      ) : null}
      <Flash beat={beat} at={start} />
      <Flash beat={beat} at={start + 0.47} strength={0.27} />
    </Raster>
  );
}
