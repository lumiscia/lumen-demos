import { decay, hold } from "../lib/math.js";
import { Shader } from "../lib/gl.js";
import { Raster, Zoom } from "../lib/raster.js";
import { Svg } from "../lib/svg.js";
import { Text, type TextStyle } from "../lib/text.js";
import { halftone } from "../shaders/index.js";
import { ink, type Clock } from "./art.js";

/** TYPE EFFECTS: POP, ZAP and BOOM punch in over a halftone burst that turns with them. */
export function Kinetic({ beat }: Clock) {
  const word = Math.min(Math.floor(beat), 2);
  const age = beat - word;
  const size = decay(age, 9) * Math.cos(age * 8) * -0.33 + 1.07 - age * 0.073;
  const angle = age * 5.39 - Math.cos(word * Math.PI) * 10.89;
  const copy = hold(beat, [
    [0, "POP!"],
    [1, "ZAP!"],
    [2, "BOOM!"],
  ]);
  const style: TextStyle = { font: "Anton", size: 657, weight: 400, spacing: -3 };
  // A 21-pixel dilation reads as a round-joined 42-pixel stroke under the fill.
  const outline = { stroke: ink, strokeWidth: 42, strokeLinejoin: "round" as const, fill: ink };
  return (
    <Raster>
      <Shader source={halftone} values={{ word, size, angle, beat }} />
      <Zoom scale={size} sx={size * 0.83} rotate={angle}>
        <Svg>
          <Text x={960 + 17} y={720 + 32} style={style} {...outline}>
            {copy}
          </Text>
          <Text x={960} y={720} style={style} {...outline}>
            {copy}
          </Text>
          <Text x={960} y={720} style={style} fill="#fff8cd">
            {copy}
          </Text>
        </Svg>
      </Zoom>
    </Raster>
  );
}
