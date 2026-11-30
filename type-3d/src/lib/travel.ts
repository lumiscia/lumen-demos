/** How far along its path the camera is on frame `at`, and its speed there in distance a frame. */
export interface Mark {
  readonly at: number;
  readonly distance: number;
  readonly speed: number;
}

/**
 * Distance by frame through `marks`, in order of `at`. Between two marks the camera leaves the
 * first and reaches the second at their own speeds and is not changing speed at either, so its
 * speed swells and settles without a corner. Outside the marks it holds.
 */
export function glide(marks: readonly Mark[]): (frame: number) => number {
  const first = marks[0];
  const last = marks[marks.length - 1];
  if (!first || !last) throw new Error("`glide` needs at least one mark.");
  return (frame) => {
    const next = marks.findIndex((mark) => mark.at > frame);
    const [a, b] = [marks[next - 1], marks[next]];
    if (next < 0 || !a || !b) return next === 0 ? first.distance : last.distance;
    const span = b.at - a.at;
    const u = (frame - a.at) / span;
    const [u3, u4, u5] = [u ** 3, u ** 4, u ** 5];
    return (
      a.distance +
      (b.distance - a.distance) * (10 * u3 - 15 * u4 + 6 * u5) +
      span * a.speed * (u - 6 * u3 + 8 * u4 - 3 * u5) +
      span * b.speed * (-4 * u3 + 7 * u4 - 3 * u5)
    );
  };
}

/** The frame on which `travelled`, which only rises between `from` and `to`, reaches `distance`. */
export function arrival(
  travelled: (frame: number) => number,
  distance: number,
  from: number,
  to: number,
): number {
  let [early, late] = [from, to];
  for (let i = 0; i < 40; i++) {
    const middle = (early + late) / 2;
    if (travelled(middle) < distance) early = middle;
    else late = middle;
  }
  return (early + late) / 2;
}
