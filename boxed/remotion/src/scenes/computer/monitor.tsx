import { src } from "../../lib/assets.js";
import { Lens } from "../../lib/lens.js";
import { smoothstep } from "../../lib/math.js";
import { screenY } from "../../lib/optics.js";
import { Fill, Place, Raster, Zoom } from "../../lib/raster.js";
import { Svg } from "../../lib/svg.js";
import { arcadeStart, editorStart, setupStart } from "../../timing.js";
import { Arcade } from "./arcade.js";
import { Editor } from "./editor.js";
import { Installer } from "./installer.js";
import { DesktopSky } from "./sky.js";

export const nativeScale = 0.84;
const screen = { x: 547, y: 353, width: 826, height: 620 };

function Content({ beat }: { beat: number }) {
  const power = beat - setupStart;
  if (beat < editorStart) {
    const wake = smoothstep(-0.32, 0.34, power);
    return (
      <Raster>
        <Fill color="#050b20" />
        {wake > 0 ? (
          <Raster style={{ opacity: wake }}>
            <Zoom scale={1} sy={wake * 0.99 + 0.01} pivot={[960, screenY]}>
              <Installer power={power} centerY={screenY} />
            </Zoom>
          </Raster>
        ) : null}
      </Raster>
    );
  }
  if (beat < arcadeStart) return <Editor beat={beat} />;
  return (
    <Arcade
      beat={beat - arcadeStart}
      style={{
        transformOrigin: "0 0",
        transform: "translate(533px, 346px) scale(2.54, 2.48)",
      }}
    />
  );
}

/** The CRT on the desk: sky, curved screen content, glass and bezel. */
export function Monitor({ beat }: { beat: number }) {
  const power = beat - setupStart;
  const led = smoothstep(-0.4, 0, power);
  return (
    <Raster>
      <DesktopSky time={power} />
      <Raster
        style={{
          clipPath: `inset(${screen.y}px ${1920 - screen.x - screen.width}px ${1440 - screen.y - screen.height}px ${screen.x}px)`,
        }}
      >
        <Lens name="monitor">
          <Content beat={beat} />
        </Lens>
      </Raster>
      <Place src={src("glass")} x={960} y={screenY} w={1280} h={960} scale={0.6804} />
      <Place src={src("monitor")} x={960} y={720} w={2560} h={1920} scale={nativeScale * 0.96} />
      {led > 0 ? (
        <Svg style={{ opacity: led }}>
          <ellipse cx={1222} cy={1040} rx={12} ry={12} fill="#56ff92" />
        </Svg>
      ) : null}
    </Raster>
  );
}

/** The power-on push into the monitor, then the editor and the arcade on its screen. */
export function Computer({ beat }: { beat: number }) {
  const power = beat - setupStart;
  const push = Math.min(power, 4) * 0.043 + 0.84 + smoothstep(2.18, 4.9, power) * 1.095;
  return (
    <Zoom scale={push / nativeScale} y={smoothstep(0, 4, power) * 0.047 * 1440 * push}>
      <Monitor beat={beat} />
    </Zoom>
  );
}
