import { useMemo } from "react";
import { decay, mix, pop, smoothstep } from "../lib/math.js";
import { Flash, Raster, Zoom } from "../lib/raster.js";
import { Svg } from "../lib/svg.js";
import { Photo, shutterOffsets } from "../lib/three.js";
import { Backdrop, Glint, screenX, screenY } from "../parts/motion.js";
import { packaging, type Poses } from "../parts/packaging.js";
import { Sticker } from "../parts/print.js";
import { boxStart } from "../timing.js";
import { Monitor, nativeScale } from "./computer/monitor.js";

// The turntable slows for the first spin and accelerates toward the disc.
function clock(beat: number) {
  const elapsed = beat - boxStart;
  const t = elapsed < 8 ? elapsed * 0.5 : (elapsed - 8) * 0.75 + 4;
  const b = t + 4;
  return { t, b, open: pop(b - 8), tilt: Math.sin(b * 4) };
}

function packagePoses(beat: number): Poses {
  const { t, b, open } = clock(beat);
  const approach = decay(t, 1.57);
  const x = smoothstep(5, 6.24, b) * -0.192 - open * 0.148;
  const y = Math.sin(t * 2) * 0.034 - 0.014;
  return {
    carton: {
      x,
      y,
      size: approach * 1.24 + 0.692 - open * 0.119,
      yaw: approach * -5.96 + 0.48 + Math.sin(b * 2.7) * 0.13,
      pitch: Math.cos(t * 1.63) * 0.23,
      roll: Math.sin(t * 1.52) * 0.13 - 0.134,
    },
    booklet:
      b > 8
        ? {
            x: x + open * 0.74,
            y: y - open * 0.08,
            size: 0.461,
            yaw: -0.38,
            pitch: 0.18,
            roll: open * 0.27,
          }
        : undefined,
  };
}

function discPose(beat: number) {
  const { b, open, tilt } = clock(beat);
  const spin = smoothstep(9.92, 12.33, b);
  const center = 1 - smoothstep(9.9, 11.3, b);
  const cx = (open * 0.15 - 0.18 + Math.sin(b * 3) * 0.025) * center;
  const cy = (open * 0.26 - 0.13) * center;
  const through = smoothstep(12.12, 14, b);
  const radius = (open * (tilt * 0.016 + 0.238) + spin * 0.198) * Math.exp(through * 3.08);
  return {
    cx,
    cy,
    radius,
    pose: {
      x: cx,
      y: cy,
      size: Math.max(radius, 0.0001),
      yaw: spin * (2 * Math.PI + 0.37) - 0.37,
      pitch: spin * 0.3 - 0.3,
      roll: (open - 1) * 1.72 + 0.32 + spin * 6.04,
    },
  };
}

function Package({ beat }: { beat: number }) {
  const { b, tilt } = clock(beat);
  const create = useMemo(() => packaging(["carton", "booklet"], packagePoses), []);
  const size = pop(b - 5.93) * (1 - smoothstep(7.93, 8.25, b));
  return (
    <Raster>
      <Backdrop clock={b} />
      <Photo create={create} beat={beat} offsets={shutterOffsets(b < 5 ? 7 : 2, 162)} />
      {size > 0.001 ? (
        <Svg>
          <Sticker
            offer="code"
            x={screenX(0.31)}
            y={screenY(tilt * 0.048)}
            scale={size}
            angle={tilt * 4 - 10.9}
          />
        </Svg>
      ) : null}
    </Raster>
  );
}

function Disc({ beat }: { beat: number }) {
  const create = useMemo(() => packaging(["disc"], (at) => ({ disc: discPose(at).pose })), []);
  const { b } = clock(beat);
  return <Photo create={create} beat={beat} offsets={shutterOffsets(b > 9.9 ? 6 : 2, 162)} />;
}

/** The box turns into view, the sticker lands, the booklet and disc slide out and the disc flies through. */
export function Unbox({ beat }: { beat: number }) {
  const { b } = clock(beat);
  const { cx, cy, radius } = discPose(beat);
  const opacity = smoothstep(11.42, 12.64, b);
  const r = radius * 537;
  return (
    <Raster>
      <Package beat={beat} />
      {b > 8 ? (
        <>
          {opacity > 0 ? (
            <Raster
              style={{
                opacity,
                clipPath: `ellipse(${r}px ${r}px at 960px 720px)`,
              }}
            >
              <Zoom scale={mix(0.58 / nativeScale, 1, smoothstep(11.4, 13.46, b))}>
                <Monitor beat={beat} />
              </Zoom>
            </Raster>
          ) : null}
          <Disc beat={beat} />
          <Glint x={cx + radius * 0.67} y={cy - radius * 0.73} strength={0.83} />
        </>
      ) : null}
      <Flash beat={beat} at={boxStart + 8} strength={0.75} />
      <Flash beat={beat} at={boxStart + 10.67} strength={0.44} />
    </Raster>
  );
}
