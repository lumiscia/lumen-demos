import { clamp, ease, mix } from "../../lib/math.js";
import { Raster } from "../../lib/raster.js";
import { At, GradientDef, Path, Rect, Svg, useSafeId } from "../../lib/svg.js";
import { Text, type Align } from "../../lib/text.js";
import { editorStart, runClick } from "../../timing.js";

const ink = "#101424";
const paper = "#fffef8";
const silver = "#dedbd1";
const keyword = "#002da7";

function Label({
  children,
  x,
  y,
  size,
  color = ink,
  align = "left",
  weight = 710,
}: {
  children: string;
  x: number;
  y: number;
  size: number;
  color?: string;
  align?: Align;
  weight?: number;
}) {
  return (
    <Text x={x} y={y} style={{ size, weight, align }} fill={color}>
      {children}
    </Text>
  );
}

function Toolbar({ beat }: { beat: number }) {
  const id = useSafeId();
  const down = beat >= runClick && beat < runClick + 0.4;
  const offset = down ? 4 : 0;
  return (
    <>
      <defs>
        <GradientDef
          id={id}
          paint={{
            type: "linear",
            start: [0, 0],
            end: [1, 0],
            stops: [
              [0, "#062482"],
              [1, "#1362d9"],
            ],
          }}
        />
      </defs>
      <Rect x={510} y={312} w={900} h={700} fill="#0836a5" />
      <Rect x={510} y={366} w={900} h={92} fill={`url(#${id})`} />
      <Rect x={630} y={394} w={51} h={47} fill="#ffffff" />
      <Label x={636} y={418} size={33} color="#07349a">
        TS
      </Label>
      <Label x={702} y={417} size={42} color="#ffffff">
        arcade.ts - Lumen
      </Label>
      <Rect x={1234} y={393} w={45} h={45} r={5} fill="#bd311b" stroke={paper} strokeWidth={3} />
      <Path d="M1245 404 L1268 427 M1245 427 L1268 404" stroke={paper} strokeWidth={5} />
      <Rect x={531} y={458} w={858} h={503} fill={silver} />
      <Label x={620} y={496} size={35}>
        {"File     Edit     View     Build"}
      </Label>
      <At x={1137} y={466}>
        <Rect x={0} y={0} w={150} h={61} fill={down ? "#ffffff" : "#625f59"} />
        <Rect x={0} y={0} w={146} h={57} fill={down ? "#625f59" : "#ffffff"} />
        <Rect x={4} y={4} w={142} h={53} fill={down ? "#c4c1b8" : silver} />
        <At x={offset} y={offset}>
          <Path d="M20 11 L20 48 L51 29 Z" fill="#096522" />
          <Label x={60} y={30} size={36}>
            Run
          </Label>
        </At>
      </At>
    </>
  );
}

const lines: readonly (readonly [string, string?])[][] = [
  [["nodes.merge", keyword], ["({"]],
  [["  base: sunset,"]],
  [["  overlay: dolphin("], ["e.frame", keyword], ["),"]],
  [["  mask: waterline,"]],
  [["})"]],
];

function Sheet({ beat }: { beat: number }) {
  const clock = beat - editorStart;
  const active = clamp(Math.floor(clock * 1.5), 0, 2);
  return (
    <>
      <Rect x={525} y={535} w={873} h={305} fill={paper} />
      <Rect x={525} y={535} w={110} h={305} fill="#ebe9df" />
      <Rect x={634} y={535} w={2} h={305} fill="#9a9993" />
      <Rect x={636} y={active * 60 + 538} w={735} h={59} fill="#ffe59a" />
      {lines.map((_, i) => (
        <Label key={i} x={594} y={568 + i * 60} size={32} color="#626050">
          {String(i + 1)}
        </Label>
      ))}
      <Rect x={525} y={839} w={873} h={4} fill="#817c70" />
      <Rect x={525} y={843} w={873} h={3} fill={paper} />
      <Label x={625} y={888} size={32}>
        TypeScript
      </Label>
      <Label x={1275} y={888} size={32} align="right" weight={660}>
        {beat >= runClick ? "Running..." : "Ready"}
      </Label>
    </>
  );
}

const pointer = "M0 0 L0 65 L17 49 L31 79 L45 72 L31 43 L55 43 Z";

/** The five-line arcade.ts listing, with the pointer travelling to Run and clicking it. */
export function Editor({ beat }: { beat: number }) {
  const clock = beat - editorStart;
  const reach = ease.inOutCubic(clamp((clock - 1.75) / 1.38, 0, 1));
  return (
    <Raster>
      <Svg>
        <Toolbar beat={beat} />
        <Sheet beat={beat} />
        {lines.map((spans, i) => (
          <Text
            key={i}
            x={650}
            y={567 + 60 * i}
            style={{ font: "Geist Mono", size: 39, weight: 660, spacing: -0.35, align: "left" }}
            fill={ink}
          >
            {spans.map(([text, color], j) => (
              <tspan key={j} fill={color ?? ink}>
                {text}
              </tspan>
            ))}
          </Text>
        ))}
        <At x={mix(1037, 1207, reach)} y={mix(1040, 509, reach)}>
          <Path d={pointer} stroke={ink} strokeWidth={8} />
          <Path d={pointer} fill="#ffffff" />
        </At>
      </Svg>
    </Raster>
  );
}
