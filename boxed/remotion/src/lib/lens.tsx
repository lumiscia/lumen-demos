import type { ReactNode } from "react";
import { Img, staticFile } from "remotion";
import { lensRange } from "./optics.js";
import { height, width } from "../timing.js";
import { Raster } from "./raster.js";
import { useSafeId } from "./svg.js";

export function Lens({ name, children }: { name: "reel" | "monitor"; children: ReactNode }) {
  const id = useSafeId();
  const href = staticFile(`maps/${name}.png`);
  return (
    <Raster clip={false}>
      <Img src={href} style={{ display: "none" }} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter
          id={id}
          x={0}
          y={0}
          width={width}
          height={height}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={href}
            x={0}
            y={0}
            width={width}
            height={height}
            preserveAspectRatio="none"
            result="map"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={lensRange[name]}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <Raster style={{ filter: `url(#${id})` }}>{children}</Raster>
    </Raster>
  );
}
