import { soundtrackSamples, src } from "../lib/assets.js";
import { range } from "../lib/math.js";
import { Fill, Place, Raster, Zoom } from "../lib/raster.js";
import { At, Rect, Svg } from "../lib/svg.js";
import { fps, framesPerBeat, shotBeats } from "../timing.js";
import type { Clock } from "./art.js";

type Levels = readonly (readonly [number, number, number])[];
const analysed = new Map<number, Levels>();

// Bass, mid and treble per frame of the four-beat excerpt from `start`, measured with the same
// one-pole filters as the Lumen package's track.ts.
function bands(start: number): Levels {
  const cached = analysed.get(start);
  if (cached) return cached;
  const pcm = soundtrackSamples();
  const samples = 48000 / fps;
  const first = start * framesPerBeat * samples;
  let bass = 0;
  let mid = 0;
  const levels = range(shotBeats * framesPerBeat).map((f) => {
    let low = 0;
    let center = 0;
    let high = 0;
    for (let j = 0; j < samples; j++) {
      const at = (first + f * samples + j) * 2;
      const x = (pcm[at]! + pcm[at + 1]!) / 65536;
      bass += 0.021 * (x - bass);
      mid += 0.21 * (x - mid);
      low += bass * bass;
      center += (mid - bass) ** 2;
      high += (x - mid) ** 2;
    }
    const [a, b, c] = [low, center, high].map((v) => Math.sqrt(v / samples)) as [
      number,
      number,
      number,
    ];
    return [a * 4, b * 5, c * 13] as const;
  });
  analysed.set(start, levels);
  return levels;
}

/** AUDIO SYNC: the boombox pumps and the bars dance to the soundtrack's own levels. */
export function Radio({ frame, beat, start }: Clock & { start: number }) {
  const [bass, mid, treble] = bands(start)[Math.min(Math.max(Math.floor(frame), 0), 39)]!;
  const spectrum = (i: number) => (i % 3 === 0 ? bass : i % 3 === 1 ? mid : treble);
  return (
    <Raster>
      <Fill color="#2a1059" />
      <Svg>
        {range(40).map((i) => (
          <At
            key={i}
            x={i * 48 + 24}
            y={1260}
            sx={1}
            sy={spectrum(i) * (Math.sin(i * 1.4 + beat) * 0.32 + 0.78) + 0.18}
          >
            <Rect x={-19} y={-890} w={38} h={890} fill="#ed4dab" />
          </At>
        ))}
      </Svg>
      <Zoom scale={bass * 0.074 + 0.948} y={22} rotate={Math.sin(beat * Math.PI) * -5.15}>
        <Place src={src("boombox")} x={960} y={720} w={1728} h={1170} />
        {[-1, 1].map((side) => (
          <Place
            key={side}
            src={src("cone")}
            x={960 + 505 * side}
            y={786}
            w={408}
            h={408}
            scale={bass * 0.4 + 0.835}
          />
        ))}
        <Svg>
          {range(24).map((i) => (
            <At
              key={i}
              x={i * 17 + 765}
              y={646}
              sx={1}
              sy={Math.min(Math.max(spectrum(i), 0.06), 1)}
            >
              <Rect x={-6} y={-112} w={12} h={112} fill="#29e6ff" />
            </At>
          ))}
        </Svg>
      </Zoom>
    </Raster>
  );
}
