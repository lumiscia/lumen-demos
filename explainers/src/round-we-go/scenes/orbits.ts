import { nodes as n, expressions as e } from "@lumiscia/lumen-shared";
import type { Expr, Num } from "@lumiscia/lumen-shared";
import { between } from "../../lib/clock.js";
import { path, rect, type Drawing } from "../../lib/draw.js";
import { palette } from "../../theme.js";
import { beats, stage } from "../timing.js";

function point(radius: number, degrees: number): string {
  const angle = (degrees * Math.PI) / 180;
  return `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
}

/** A clockwise arc of `radius` around the origin, between two angles in degrees. */
function arc(radius: number, from: number, to: number): string {
  const large = to - from > 180 ? 1 : 0;
  return `M ${point(radius, from)} A ${radius} ${radius} 0 ${large} 1 ${point(radius, to)}`;
}

/** One ring: drawn on from `start`, turning at `speed` degrees a frame, then spun by `spin`. */
interface Ring {
  readonly speed: number;
  readonly spin: number;
  readonly draw: (reveal: Expr<number>, opacity: Num) => Drawing;
}

const arcs =
  (data: string, width: number): Ring["draw"] =>
  (reveal, opacity) =>
    path({ data }, { stroke: palette.ink, width, trim: { end: reveal }, opacity });

/** Sixty radial ticks, revealed one after another around the ring. */
const ticks = { radius: 452, length: 22, weight: 3, count: 60 } as const;
const tickRing: Ring["draw"] = (reveal, opacity) =>
  n.instance_2d({
    drawing: rect(
      {
        position: [ticks.radius, -ticks.weight / 2],
        width: ticks.length,
        height: ticks.weight,
      },
      { fill: palette.ink },
    ),
    count: ticks.count,
    rotation: e.instance.mul(360 / ticks.count),
    opacity: e.clamp(reveal.mul(ticks.count).sub(e.instance), 0, 1).mul(opacity),
  });

const rings: readonly Ring[] = [
  { draw: arcs(`${arc(318, -20, 140)} ${arc(318, 190, 300)}`, 10), speed: 1.6, spin: 360 },
  { draw: arcs(`${arc(392, 30, 110)} ${arc(392, 150, 330)}`, 3), speed: -1.1, spin: -300 },
  { draw: tickRing, speed: 0.5, spin: 180 },
];

/** Concentric orbits drawn around the stage centre; they counter-rotate, then spin and collapse. */
export function orbits(): Drawing[] {
  const collapse = e.tween(1, 0.02, beats.collapse, 12, "in_back");
  return rings.map((ring, index) => {
    const start = beats.round + index * 4;
    return n.merge_2d({
      position: [...stage.center],
      rotation: e.frame
        .sub(start)
        .mul(ring.speed)
        .add(e.tween(-60 * Math.sign(ring.speed), 0, start, 24, "out_cubic"))
        .add(e.tween(0, ring.spin, beats.spin, 28, "in_out_cubic")),
      scale: e.vec2(collapse, collapse),
      drawings: [
        ring.draw(e.tween(0, 1, start, 20, "out_cubic"), between(start, beats.collapse + 12)),
      ],
    });
  });
}
