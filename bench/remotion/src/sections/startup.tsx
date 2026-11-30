import { AbsoluteFill } from "remotion";
import { startup } from "@lumen-demos/bench-workload/sections/startup";
import { Fonts } from "../fonts.js";

export function Startup() {
  return (
    <AbsoluteFill style={{ backgroundColor: startup.background }}>
      <Fonts />
      <div
        style={{
          position: "absolute",
          left: startup.x,
          top: startup.y,
          color: startup.ink,
          fontFamily: `'${startup.font}'`,
          fontSize: startup.size,
          fontWeight: startup.weight,
          lineHeight: 1.2,
        }}
      >
        {startup.text}
      </div>
    </AbsoluteFill>
  );
}
