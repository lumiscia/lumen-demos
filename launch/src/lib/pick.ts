import { expressions as e, type Color, type Expr, type HexColor } from "@lumiscia/lumen-shared";

/** A colour and how likely it is to be picked, relative to the others. */
export type WeightedColor = readonly [color: HexColor, weight: number];

/** One of `colors` by `u` in `0..1`, each as likely as its weight. */
export function pickColor(u: Expr<number>, colors: readonly WeightedColor[]): Expr<Color> {
  const total = colors.reduce((sum, [, weight]) => sum + weight, 0);
  let edge = 0;
  const bands = colors.map(([color, weight]) => {
    edge += weight;
    return [color, edge / total] as const;
  });
  const [last, ...earlier] = bands.reverse();
  if (last === undefined) throw new Error("pickColor needs at least one colour");
  return earlier.reduce<Expr<Color>>(
    (later, [color, upTo]) => e.when(u.lt(upTo), e.hex(color), later),
    e.hex(last[0]),
  );
}

/** Each of `colors` equally likely. */
export const evenly = (colors: readonly HexColor[]): WeightedColor[] =>
  colors.map((color) => [color, 1]);
