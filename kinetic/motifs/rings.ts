import type { Composition } from "@lumiscia/lumen-shared";
import { palette } from "../../src/shared/design/palette.js";
import { between, expression, tween } from "../../src/shared/motion/tween.js";
import { beats, stage } from "../timing.js";

function point(radius: number, degrees: number): string {
  const angle = (degrees * Math.PI) / 180;
  return `${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`;
}

function arc(radius: number, from: number, to: number): string {
  const steps = Math.max(4, Math.ceil(Math.abs(to - from) / 4));
  const points = Array.from({ length: steps + 1 }, (_, step) =>
    point(radius, from + ((to - from) * step) / steps),
  );
  return `M ${points[0]} ${points
    .slice(1)
    .map((value) => `L ${value}`)
    .join(" ")}`;
}

function ticks(radius: number, count: number, length: number): string {
  return Array.from({ length: count }, (_, index) => {
    const degrees = (index * 360) / count;
    return `M ${point(radius, degrees)} L ${point(radius + length, degrees)}`;
  }).join(" ");
}

interface Ring {
  readonly data: string;
  readonly width: number;
  readonly speed: number;
  readonly spin: number;
}

const rings: readonly Ring[] = [
  { data: `${arc(318, -20, 140)} ${arc(318, 190, 300)}`, width: 10, speed: 1.6, spin: 360 },
  { data: `${arc(392, 30, 110)} ${arc(392, 150, 330)}`, width: 3, speed: -1.1, spin: -300 },
  { data: ticks(452, 60, 22), width: 3, speed: 0.5, spin: 180 },
];

/** Concentric orbits drawn around the stage centre; they counter-rotate, then spin and collapse. */
export function orbits(composition: Composition) {
  return rings.map((ring, index) => {
    const start = beats.round + index * 4;
    return composition.addNode({
      type: "path",
      params: {
        data: ring.data,
        position: [...stage.center],
        fill_enabled: false,
        stroke_enabled: true,
        stroke_paint: palette.ink,
        stroke_width: ring.width,
        trim_end: expression(tween(0, 1, start, 20, "out_cubic")),
        rotation: expression(
          `${ring.speed} * (frame - ${start}) + ${tween(-60 * Math.sign(ring.speed), 0, start, 24)} + ${tween(0, ring.spin, beats.spin, 28, "in_out_cubic")}`,
        ),
        scale: expression(`vec2(1, 1) * ${tween(1, 0.02, beats.collapse, 12, "in_back")}`),
        opacity: expression(between(start, beats.collapse + 12)),
        motion_blur: 180,
      },
    });
  });
}
