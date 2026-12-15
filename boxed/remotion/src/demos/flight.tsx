import { Shader } from "../lib/gl.js";
import { clamp } from "../lib/math.js";
import { Raster } from "../lib/raster.js";
import { At, GradientDef, Path, Rect, Svg, useSafeId } from "../lib/svg.js";
import { Photo } from "../lib/three.js";
import { Cloud, CloudDefs } from "../parts/clouds.js";
import { sea } from "../shaders/index.js";
import { shotBeats, startBeat } from "../timing.js";
import { biplane } from "./biplane.js";

// A strip of sand, two ridgelines and sunlit facets, anchored at the waterline.
const ridge =
  "M-505 0 L-414 -45 L-363 -121 L-303 -135 L-220 -248 L-158 -215 L-49 -361 Q14 -438 77 -338 L135 -269 L195 -250 L253 -143 L325 -140 L447 -30 L505 0 Z";

function IslandDef({ id }: { id: string }) {
  return (
    <defs>
      <GradientDef
        id={`${id}g`}
        paint={{
          type: "linear",
          start: [0, 0],
          end: [0, 1],
          stops: [
            [0, "#54de68"],
            [1, "#12845a"],
          ],
        }}
      />
      <g id={id}>
        <Rect x={-524} y={-17} w={1048} h={38} r={19} fill="#34fdfa" />
        <Rect x={-503} y={-30} w={1006} h={33} r={14} fill="#fff6af" />
        <Path d={ridge} stroke="#81f599" strokeWidth={18} />
        <Path d={ridge} fill={`url(#${id}g)`} />
        <Path
          d="M-505 0 L-363 -121 L-303 -135 L-220 -248 L-158 -215 L-49 -361 L-10 -395 L-24 -224 L36 -159 L77 0 Z"
          fill="#115567"
        />
        <Path
          d="M-220 -248 L-153 -162 L-100 -127 L-15 0 L-257 0 L-280 -97 Z M100 0 L205 -124 L256 -72 L369 0 Z"
          fill="#109167"
        />
        <Path
          d="M-10 -395 L74 -337 L135 -269 L195 -250 L253 -143 L119 -202 L69 -276 Z"
          fill="#8af476"
        />
        <Path d="M-475 0 Q-384 -91 -303 -38 Q-232 -131 -165 -62 Q-111 -56 -61 0 Z" fill="#187258" />
        <Rect x={-523} y={0} w={1046} h={10} r={5} fill="#ffffff" />
      </g>
    </defs>
  );
}

/** The sky, islands and clouds the biplane flies through, over the TEXT MASKS and 3D SCENES shots. */
export function Flight({ beat }: { beat: number }) {
  const start = startBeat("TEXT MASKS");
  const t = clamp(beat - start, 0, 2 * shotBeats);
  const bob = Math.sin(t * 2) * -0.04;
  const y = (base: number) => bob * 1440 + base;
  // Wrap each object off camera. Speeds are in pixels per beat.
  const drift = (x: number, speed: number, span = 3240) => {
    const offset = -t * speed + x + 760;
    return offset - Math.floor(offset / span) * span - 760;
  };
  const id = useSafeId();
  const land = (x: number, base: number, w: number, h: number, speed: number, mirror = false) => (
    <At x={drift(x, speed, 4040)} y={y(base)} sx={(mirror ? -w : w) / 1048} sy={h / 400}>
      <use href={`#${id}i`} />
    </At>
  );
  return (
    <Raster>
      <Shader source={sea} values={{ beat: t, horizon: bob }} />
      <Svg>
        <CloudDefs id={`${id}c`} />
        <IslandDef id={`${id}i`} />
        <Cloud paint={`${id}c`} x={drift(234, 118)} y={y(264)} w={528} h={302} />
        <Cloud paint={`${id}c`} x={drift(1352, 124)} y={y(316)} w={597} h={369} />
        <Cloud paint={`${id}c`} x={drift(2406, 139)} y={y(208)} w={453} h={252} />
        <Cloud paint={`${id}c`} x={drift(839, 336)} y={y(576)} w={621} h={377} />
        <Cloud paint={`${id}c`} x={drift(2160, 371)} y={y(484)} w={706} h={428} />
        {land(235, 895, 836, 261, 245)}
        {land(2180, 895, 1030, 308, 245, true)}
        {land(1094, 1054, 1254, 454, 500, true)}
        {land(3103, 1054, 1080, 361, 500)}
        {land(-322, 1220, 1470, 496, 758)}
        {land(1750, 1220, 1357, 517, 758, true)}
      </Svg>
      {t >= 3 && t < 8 ? <Photo create={biplane} beat={t} width={640} height={480} /> : null}
      {t < shotBeats ? (
        <Svg>
          <CloudDefs id={`${id}f`} />
          <Cloud paint={`${id}f`} x={drift(400, 2200, 3500)} y={y(1520)} w={1210} h={621} />
          <Cloud paint={`${id}f`} x={drift(2080, 2400, 3500)} y={y(1660)} w={1275} h={613} />
        </Svg>
      ) : null}
    </Raster>
  );
}
