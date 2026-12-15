import type { ReactNode } from "react";
import { clamp, ease } from "../lib/math.js";
import { Lens } from "../lib/lens.js";
import { Add, Fill, Flash, Raster } from "../lib/raster.js";
import { GradientDef, Svg, useSafeId } from "../lib/svg.js";
import { Text, type TextStyle } from "../lib/text.js";
import {
  framesPerBeat,
  height,
  reelStart,
  shotBeats,
  shots,
  startBeat,
  width,
  type Shot,
} from "../timing.js";
import { clockAt, ink, type Clock } from "./art.js";
import { Paths, Springs } from "./characters.js";
import { Flight } from "./flight.js";
import { Kinetic } from "./kinetic.js";
import { Cutout, Garden, Lyrics } from "./posters.js";
import { Radio } from "./radio.js";
import { Station, Tuner } from "./station.js";
import { Repeaters, Vinyl } from "./vinyl.js";

type Demo = (clock: Clock) => ReactNode;
const audioStart = startBeat("AUDIO SYNC");
const panels: Demo[] = [
  Vinyl,
  Paths,
  Springs,
  Tuner,
  Garden,
  Station,
  Repeaters,
  (clock) => <Radio {...clock} start={audioStart} />,
  Kinetic,
];

/** COMPOSITING: nine of the demos shrink from full frame into a 3 × 3 grid. */
function Wall(clock: Clock) {
  const pull = ease.inOutCubic(clamp(clock.frame / 18, 0, 1));
  const size = pull * -0.677 + 1;
  return (
    <Raster>
      <Fill color={ink} />
      {panels.map((Panel, i) => {
        const x = size * ((i % 3) - 1) * (width + 52);
        const y = size * (Math.floor(i / 3) - 1) * (height + 40);
        if (Math.abs(x) >= (width * (1 + size)) / 2 || Math.abs(y) >= (height * (1 + size)) / 2) {
          return null;
        }
        return (
          <Raster key={i} style={{ transform: `translate(${x}px, ${y}px) scale(${size})` }}>
            <Panel {...clock} />
          </Raster>
        );
      })}
    </Raster>
  );
}

function Demo({ shot, clock, beat }: { shot: Shot; clock: Clock; beat: number }) {
  switch (shot) {
    case "GLYPH ANIMATION":
      return <Station {...clock} />;
    case "EXPRESSIONS":
      return <Tuner {...clock} />;
    case "CURVED TEXT":
      return <Vinyl {...clock} />;
    case "2D INSTANCING":
      return <Repeaters {...clock} />;
    case "SPRINGS":
      return <Springs {...clock} />;
    case "MOTION PATHS":
      return <Paths {...clock} />;
    // Keep the sea and biplane WebGL contexts alive when the stencil clears.
    case "TEXT MASKS":
    case "3D SCENES":
      return (
        <Raster>
          <Flight beat={beat} />
          {shot === "TEXT MASKS" ? <Cutout {...clock} /> : null}
        </Raster>
      );
    case "AUDIO SYNC":
      return <Radio {...clock} start={audioStart} />;
    case "TYPE EFFECTS":
      return <Kinetic {...clock} />;
    case "RICH TEXT":
      return <Lyrics {...clock} />;
    case "VECTOR ART":
      return <Garden {...clock} />;
    case "COMPOSITING":
      return <Wall {...clock} />;
  }
}

function Caption({ name }: { name: string }) {
  const style: TextStyle = { font: "Inter", size: 88, weight: 900, spacing: -2 };
  // A 6-pixel dilation with a drop shadow, then the white type.
  const border = {
    stroke: "#010621",
    strokeWidth: 12,
    strokeLinejoin: "round" as const,
    fill: "#010621",
  };
  return (
    <Svg>
      <Text x={965} y={1294} style={style} {...border}>
        {name}
      </Text>
      <Text x={960} y={1287} style={style} {...border}>
        {name}
      </Text>
      <Text x={960} y={1287} style={style} fill="#ffffff">
        {name}
      </Text>
    </Svg>
  );
}

function Sweep({ y }: { y: number }) {
  const id = useSafeId();
  return (
    <Svg>
      <defs>
        <GradientDef
          id={id}
          space="userSpaceOnUse"
          paint={{
            type: "linear",
            start: [0.5, 0],
            end: [0.5, 1],
            stops: [
              [0, "#54caff00"],
              [0.45, "#54caff00"],
              [0.5, "#54caff34"],
              [0.55, "#54caff00"],
              [1, "#54caff00"],
            ],
          }}
        />
      </defs>
      <rect y={y} width={1920} height={1440} fill={`url(#${id})`} />
    </Svg>
  );
}

/** The thirteen demos, each captioned, behind curved glass with a scan line on every cut. */
export function Reel({ beat }: { beat: number }) {
  const index = clamp(Math.floor((beat - reelStart) / shotBeats), 0, shots.length - 1);
  const shot = shots[index]!;
  const frame = Math.round((beat - reelStart - index * shotBeats) * framesPerBeat);
  const clock = clockAt(frame);
  const sweepY = clock.beat * 3168 - 864;
  return (
    <Raster>
      <Lens name="reel">
        <Demo shot={shot} clock={clock} beat={beat} />
        <Caption name={shot} />
      </Lens>
      {sweepY < height ? (
        <Add>
          <Sweep y={sweepY} />
        </Add>
      ) : null}
      <Flash beat={beat} at={reelStart} strength={0.67} />
    </Raster>
  );
}
