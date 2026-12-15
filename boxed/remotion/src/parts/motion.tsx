import { Glow } from "../lib/filters.js";
import { Shader } from "../lib/gl.js";
import { fract, range } from "../lib/math.js";
import { Add, Raster } from "../lib/raster.js";
import { At, Path, Svg } from "../lib/svg.js";
import { light } from "../shaders/index.js";

export const screenX = (x: number) => x * 1440 + 960;
export const screenY = (y: number) => y * 1440 + 720;

const twinkle = "M0 -30 L4 -4 L39 0 L4 4 L0 30 L-4 4 L-39 0 L-4 -4 Z";

/** The lit blue stage behind the packaging, with drifting glints. */
export function Backdrop({ clock }: { clock: number }) {
  return (
    <Raster>
      <Shader source={light} values={{ beat: clock }} />
      <Add>
        <Glow threshold={0.15} radius={30} intensity={2}>
          <Svg>
            {range(12).map((i) => (
              <At
                key={i}
                x={fract(i * 0.321 + clock * (Math.sin(i) * 0.04 + 0.08)) * 2880 - 480}
                y={Math.sin(i * 41) * 670 + 720}
                opacity={Math.max(0, Math.sin(clock * 3 + i)) ** 3}
              >
                <Path d={twinkle} fill="#d8ffff" />
              </At>
            ))}
          </Svg>
        </Glow>
      </Add>
    </Raster>
  );
}

const star = "M0 -118 L9 -9 L166 0 L9 9 L0 118 L-9 9 L-166 0 L-9 -9 Z";

/** A four-point lens glint added at a screen position given in frame heights from the centre. */
export function Glint({ x, y, strength = 1 }: { x: number; y: number; strength?: number }) {
  return (
    <Add amount={strength}>
      <Glow threshold={0.1} radius={29} intensity={2.3}>
        <Svg>
          <At x={screenX(x)} y={screenY(y)}>
            <Path d={star} fill="#dcffff" />
          </At>
          <At x={screenX(x)} y={screenY(y)} rotate={45} sx={0.57}>
            <Path d={star} fill="#dcffff" />
          </At>
        </Svg>
      </Glow>
    </Add>
  );
}
