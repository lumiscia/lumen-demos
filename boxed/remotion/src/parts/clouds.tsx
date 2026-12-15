import { At, GradientDef, Path, useSafeId } from "../lib/svg.js";

// A cumulus with its local origin at the centre of its base, 500 × 320 before scaling.
const outline =
  "M-222 0 C-280 -76 -224 -192 -139 -155 C-117 -327 79 -350 109 -192 C198 -237 287 -102 226 0 Z";
const shade = "M-218 0 Q-177 -94 -105 -65 Q-42 -169 56 -76 Q163 -107 217 0 Z";

/** The shared cloud gradient; render once inside each SVG that draws clouds. */
export function CloudDefs({ id }: { id: string }) {
  return (
    <defs>
      <GradientDef
        id={id}
        paint={{
          type: "linear",
          start: [0, 0],
          end: [0, 1],
          stops: [
            [0, "#ffffff"],
            [0.44, "#dffbff"],
            [1, "#82e7fa"],
          ],
        }}
      />
    </defs>
  );
}

export const useCloudPaint = useSafeId;

export function Cloud({
  paint,
  x,
  y,
  w,
  h,
}: {
  paint: string;
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  return (
    <At x={x} y={y} sx={w / 500} sy={h / 320}>
      <Path d={outline} stroke="#f5ffff" strokeWidth={34} />
      <Path d={outline} fill={`url(#${paint})`} />
      <Path d={shade} fill="#45d2ef47" />
    </At>
  );
}
