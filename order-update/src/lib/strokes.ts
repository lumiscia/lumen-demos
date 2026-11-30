export type Pt = readonly [number, number];

/** One pen stroke through `points`, either a smooth curve or straight runs with sharp corners. */
export interface Stroke {
  readonly points: readonly Pt[];
  readonly closed: boolean;
  readonly sharp: boolean;
}

export const line = (...points: Pt[]): Stroke => ({ points, closed: false, sharp: true });

export const poly = (points: readonly Pt[], closed = false): Stroke => ({
  points,
  closed,
  sharp: true,
});

export const curve = (...points: Pt[]): Stroke => ({ points, closed: false, sharp: false });

export const loop = (points: readonly Pt[]): Stroke => ({ points, closed: true, sharp: false });

export const rect = (x: number, y: number, w: number, h: number): Stroke =>
  poly(
    [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    true,
  );

/** Three sides of a box standing on `ground`, open at the bottom. */
export const standing = (left: number, right: number, top: number, ground: number): Stroke =>
  poly([
    [left, ground],
    [left, top],
    [right, top],
    [right, ground],
  ]);

/** A dot, drawn as a stroke so short its round caps meet. */
export const dot = ([x, y]: Pt): Stroke => line([x, y], [x + 0.5, y]);

export interface RingShape {
  readonly rx: number;
  /** Defaults to `rx`. */
  readonly ry?: number;
  readonly points: number;
  /** Every other point sits this much further out, for a scalloped edge. */
  readonly bump?: number;
  /** Where the first point sits, in radians. */
  readonly turn?: number;
}

/** A smooth closed ring around `center`. */
export function ring(center: Pt, { rx, ry = rx, points, bump = 0, turn = 0 }: RingShape): Stroke {
  return loop(
    Array.from({ length: points }, (_, i): Pt => {
      const a = turn + (i / points) * Math.PI * 2;
      const r = i % 2 === 0 ? 1 : 1 + bump;
      return [center[0] + Math.cos(a) * rx * r, center[1] + Math.sin(a) * ry * r];
    }),
  );
}
