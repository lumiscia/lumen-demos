import { Fragment, type ReactNode } from "react";
import { Img, staticFile } from "remotion";
import { sigma } from "../lib/filters.js";
import {
  aberrationAt,
  channels,
  cutKick,
  finishMap,
  lensRange,
  type Channel,
} from "../lib/optics.js";
import { range } from "../lib/math.js";
import { Raster } from "../lib/raster.js";
import { GradientDef, Svg } from "../lib/svg.js";
import { arcadeStart, height, reelEnd, width } from "../timing.js";

// The Lumen package's finish.ts as one SVG filter over the whole picture: glow, a barrel lens
// with chromatic aberration, a coarser pixel grid on cuts, an ordered dither and a lift in linear
// light, then scan lines and a vignette on top.
// The 4 × 4 Bayer matrix of Lumen's ordered dither, one 4-pixel cell per entry.
function bayer(x: number, y: number) {
  let value = 0;
  for (let bit = 1; bit < 4; bit <<= 1) {
    value = value * 4 + ((x & bit ? 2 : 0) ^ (y & bit ? 3 : 0));
  }
  return value;
}
let pattern: string | undefined;
function bayerTile() {
  if (pattern) return pattern;
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext("2d")!;
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      const level = Math.round(((bayer(x, y) + 0.5) / 16) * 255);
      ctx.fillStyle = `rgb(${level},${level},${level})`;
      ctx.fillRect(x * 4, y * 4, 4, 4);
    }
  }
  return (pattern = canvas.toDataURL("image/png"));
}

// Gain 1.12 and a small offset in linear light, tabulated on the sRGB-encoded scale.
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
const lift = (offset: number) =>
  range(65)
    .map((i) => Math.min(1, toSrgb(Math.max(0, 1.12 * toLinear(i / 64) + offset))).toFixed(5))
    .join(" ");
const levels = range(7)
  .map((i) => (i / 6).toFixed(5))
  .join(" ");

const isolate = (channel: Channel) =>
  [0, 1, 2]
    .map((row) =>
      (row === channel
        ? [0, 1, 2].map((c) => (c === row ? 1 : 0)).concat(0, 0)
        : [0, 0, 0, 0, 0]
      ).join(" "),
    )
    .concat("0 0 0 1 0")
    .join("  ");

// Sample the same centre pixel across each block in one displacement pass.
const grids = new Map<number, string>();
function gridTile(pitch: number) {
  const cached = grids.get(pitch);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = pitch;
  const ctx = canvas.getContext("2d")!;
  const data = ctx.createImageData(pitch, pitch);
  const center = Math.floor((pitch - 1) / 2);
  for (let y = 0; y < pitch; y++) {
    for (let x = 0; x < pitch; x++) {
      const i = (y * pitch + x) * 4;
      data.data[i] = 128 + (center - x) * 16;
      data.data[i + 1] = 128 + (center - y) * 16;
      data.data[i + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  const url = canvas.toDataURL();
  grids.set(pitch, url);
  return url;
}

function Pixelate({ pitch, input, result }: { pitch: number; input: string; result: string }) {
  return (
    <>
      <feImage href={gridTile(pitch)} x={0} y={0} width={pitch} height={pitch} result="cell" />
      <feTile in="cell" x={0} y={0} width={width} height={height} result="grid" />
      <feDisplacementMap
        in={input}
        in2="grid"
        scale={16}
        xChannelSelector="R"
        yChannelSelector="G"
        result={result}
      />
    </>
  );
}

export function SvgFinish({ beat, children }: { beat: number; children: ReactNode }) {
  const kick = cutKick(beat);
  const inside = beat >= arcadeStart && beat < reelEnd;
  const aberration = aberrationAt(kick);
  const hrefs = channels.map((channel) => staticFile(finishMap(aberration, channel)));
  const pitch = Math.round(kick * 5 + 4);
  const blocks = kick * 0.66 + 0.17;
  const dither = kick * 0.41 + (inside ? 0.43 : 0.32);
  const id = "finish";
  return (
    <Raster>
      {hrefs.map((href) => (
        <Img key={href} src={href} style={{ display: "none" }} />
      ))}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter
          id={id}
          x={0}
          y={0}
          width={width}
          height={height}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0.2126 0.7152 0.0722 0 0"
          />
          <feComponentTransfer>
            <feFuncA type="linear" slope={5} intercept={-4} />
          </feComponentTransfer>
          <feGaussianBlur stdDeviation={sigma(23)} result="glow" />
          <feComposite
            in="SourceGraphic"
            in2="glow"
            operator="arithmetic"
            k2={1}
            k3={0.29}
            result="bloom"
          />
          {hrefs.map((href, channel) => (
            <Fragment key={channel}>
              <feImage
                href={href}
                x={0}
                y={0}
                width={width}
                height={height}
                preserveAspectRatio="none"
                result={`map${channel}`}
              />
              <feDisplacementMap
                in="bloom"
                in2={`map${channel}`}
                scale={lensRange.finish}
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feColorMatrix
                type="matrix"
                values={isolate(channel as Channel)}
                result={`lens${channel}`}
              />
            </Fragment>
          ))}
          <feComposite in="lens0" in2="lens1" operator="arithmetic" k2={1} k3={1} />
          <feComposite in2="lens2" operator="arithmetic" k2={1} k3={1} result="lens" />
          <Pixelate pitch={pitch} input="lens" result="pixels" />
          <feComposite
            in="pixels"
            in2="lens"
            operator="arithmetic"
            k2={blocks}
            k3={1 - blocks}
            result="soft"
          />
          <feImage href={bayerTile()} x={0} y={0} width={16} height={16} result="cell" />
          <feTile in="cell" x={0} y={0} width={width} height={height} result="bayer" />
          <feComposite in="soft" in2="bayer" operator="arithmetic" k2={6 / 7} k3={1 / 7} />
          <feComponentTransfer result="dither">
            <feFuncR type="discrete" tableValues={levels} />
            <feFuncG type="discrete" tableValues={levels} />
            <feFuncB type="discrete" tableValues={levels} />
          </feComponentTransfer>
          <feComposite in="dither" in2="soft" operator="arithmetic" k2={dither} k3={1 - dither} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={lift(0.008)} />
            <feFuncG type="table" tableValues={lift(0.004)} />
            <feFuncB type="table" tableValues={lift(0.018)} />
          </feComponentTransfer>
        </filter>
      </svg>
      <Raster style={{ filter: `url(#${id})` }}>{children}</Raster>
      <Raster
        style={{
          backgroundImage:
            "repeating-linear-gradient(to bottom, #00062c16 0px, #00062c16 3px, transparent 3px, transparent 6px)",
        }}
      />
      <Svg>
        <defs>
          <GradientDef
            id="vignette"
            paint={{
              type: "radial",
              center: [0.5, 0.5],
              radius: 0.707,
              stops: [
                [0, "#05001900"],
                [0.5, "#0500190d"],
                [1, "#05001933"],
              ],
            }}
          />
        </defs>
        <rect width={width} height={height} fill="url(#vignette)" />
      </Svg>
    </Raster>
  );
}
