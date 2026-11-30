/** A point or offset, in canvas pixels or figure units. */
export type Pt = readonly [number, number];

export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const mix = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** `p` turned `deg` degrees clockwise about `centre`. */
export function rotate(p: Pt, centre: Pt, deg: number): Pt {
  const a = (deg * Math.PI) / 180;
  const [dx, dy] = [p[0] - centre[0], p[1] - centre[1]];
  return [
    centre[0] + dx * Math.cos(a) - dy * Math.sin(a),
    centre[1] + dx * Math.sin(a) + dy * Math.cos(a),
  ];
}

/** A frame of reference: maps local points, turned `deg` degrees, onto `origin`. */
export const frameOf =
  (origin: Pt, deg: number) =>
  (p: Pt): Pt =>
    rotate(add(origin, p), origin, deg);
