import { ease, frame, key, keyframes, type Expr } from "@lumiscia/lumen-shared";

/** A closed outline of `radius * shape(angle)` about the origin, always with the same commands so that outlines morph. */
function outline(shape: (angle: number) => number, radius: number, points = 144): string {
  const parts: string[] = [];
  for (let i = 0; i < points; i += 1) {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / points;
    const r = radius * shape(angle);
    parts.push(`${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`);
  }
  return `M ${parts.join(" L ")} Z`;
}

const superellipse =
  (power: number) =>
  (angle: number): number =>
    (Math.abs(Math.cos(angle)) ** power + Math.abs(Math.sin(angle)) ** power) ** (-1 / power);
const star =
  (points: number, depth: number) =>
  (angle: number): number =>
    1 - depth + depth * Math.abs(Math.cos((points * (angle + Math.PI / 2)) / 2)) ** 0.7;
const flower =
  (petals: number, depth: number) =>
  (angle: number): number =>
    1 - depth * 0.5 + depth * 0.5 * Math.cos(petals * (angle + Math.PI / 2));

/** The outlines the picture moves through, by index. */
export const FORMS: readonly string[] = [
  outline(() => 1, 250),
  outline(superellipse(5), 235),
  outline(star(5, 0.46), 300),
  outline(flower(6, 0.5), 285),
  outline(star(8, 0.34), 290),
  outline(superellipse(0.62), 300),
  outline(flower(3, 0.62), 300),
  outline(star(12, 0.2), 275),
];

export function form(index: number): string {
  return FORMS[index % FORMS.length] ?? "";
}

/** Path data that holds each form for `hold` frames and morphs to the next over `move`. */
export function morph(order: readonly number[], hold: number, move: number): Expr<string> {
  const keys = order.flatMap((index, i) => {
    const at = i * (hold + move);
    return [key(at, form(index), ease.hold), key(at + hold, form(index), ease.inOutExpo)];
  });
  const [first, ...rest] = keys;
  if (first === undefined) {
    throw new Error("`morph` needs at least one form.");
  }
  return keyframes(frame, first, ...rest);
}
