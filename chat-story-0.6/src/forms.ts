/** A closed outline as a radius for each angle: a family, its count and its depth. */
export type Outline = readonly [family: number, count: number, depth: number];

export const star = (points: number, depth: number): Outline => [1, points, depth];
export const flower = (petals: number, depth: number): Outline => [2, petals, depth];

const float = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

export const outlineWgsl = ([family, count, depth]: Outline): string =>
  `vec3<f32>(${float(family)}, ${float(count)}, ${float(depth)})`;
