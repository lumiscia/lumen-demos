import type { Point, Ring } from "./geometry.js";
import { within } from "./random.js";

// Outlines centred on the origin, as rings: the outline, then any holes cut from it.

const polar = (points: number, radius: (angle: number) => number): Ring =>
  Array.from({ length: points }, (_, i): Point => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / points;
    const r = radius(angle);
    return [r * Math.cos(angle), r * Math.sin(angle)];
  });

const box = (width: number, height: number, x = 0, y = 0): Point[] => [
  [x - width / 2, y - height / 2],
  [x + width / 2, y - height / 2],
  [x + width / 2, y + height / 2],
  [x - width / 2, y + height / 2],
];

export const rectangle = (width: number, height: number): Ring[] => [box(width, height)];

/** A picture frame: the outline with the window cut from it. */
export const pictureFrame = (width: number, height: number, border: number): Ring[] => [
  box(width, height),
  box(width - 2 * border, height - 2 * border).reverse(),
];

/** A strip of film with a row of sprocket holes along each edge. */
export function filmStrip(length: number, width: number, hole: number): Ring[] {
  const pitch = hole * 2.1;
  const count = Math.floor((length - pitch) / pitch);
  const inset = width / 2 - hole * 0.95;
  const holes = Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * pitch;
    return [box(hole, hole * 0.8, x, -inset), box(hole, hole * 0.8, x, inset)];
  }).flat();
  return [box(length, width), ...holes.map((ring) => ring.reverse())];
}

/** A soft blob: a circle bent by a few random waves. */
export function blob(radius: number, next: () => number, lobes = 3): Ring[] {
  const waves = Array.from({ length: lobes }, (_, i) => ({
    k: i + 2,
    amount: within(next, 0.04, 0.13) / (i + 1) ** 0.4,
    phase: within(next, 0, 2 * Math.PI),
  }));
  return [
    polar(
      120,
      (a) => radius * (1 + waves.reduce((s, w) => s + w.amount * Math.sin(w.k * a + w.phase), 0)),
    ),
  ];
}

/** A star of `points` with rounded-off tips. */
export const star = (points: number, outer: number, inner: number): Ring[] => [
  polar(points * 12, (a) => {
    const k = Math.abs(Math.cos((points * (a + Math.PI / 2)) / 2)) ** 1.6;
    return inner + (outer - inner) * k;
  }),
];

/** A petal pointing up from the origin's side, `length` long. */
export function petal(length: number, width: number): Ring[] {
  const points: Point[] = [];
  const steps = 40;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    points.push([width * 0.5 * Math.sin(Math.PI * t) ** 0.8, length * (0.5 - t)]);
  }
  for (let i = steps - 1; i > 0; i -= 1) {
    const t = i / steps;
    points.push([-width * 0.5 * Math.sin(Math.PI * t) ** 0.8, length * (0.5 - t)]);
  }
  return [points.reverse()];
}
