/** A closed outline of `radius * shape(angle)`, always the same commands so that outlines morph. */
function outline(shape: (angle: number) => number, radius: number, points = 144): string {
  const parts = Array.from({ length: points }, (_, i) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * i) / points;
    const r = radius * shape(angle);
    return `${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M ${parts.join(" L ")} Z`;
}

const superellipse = (power: number) => (angle: number) =>
  (Math.abs(Math.cos(angle)) ** power + Math.abs(Math.sin(angle)) ** power) ** (-1 / power);
const star = (points: number, depth: number) => (angle: number) =>
  1 - depth + depth * Math.abs(Math.cos((points * (angle + Math.PI / 2)) / 2)) ** 0.7;
const flower = (petals: number, depth: number) => (angle: number) =>
  1 - depth * 0.5 + depth * 0.5 * Math.cos(petals * (angle + Math.PI / 2));

/** Outlines about the origin, roughly 300 px in radius, that the blobs morph between. */
export const FORMS: readonly string[] = [
  outline(() => 1, 250),
  outline(superellipse(5), 235),
  outline(star(5, 0.46), 300),
  outline(flower(6, 0.5), 285),
  outline(star(8, 0.34), 290),
  outline(superellipse(0.62), 300),
  outline(flower(3, 0.62), 300),
  outline(star(12, 0.2), 275),
  outline(star(4, 0.62), 320),
  outline(flower(9, 0.3), 280),
];

export const RING = 420;
export const ringPath = `M ${-RING} 0 A ${RING} ${RING} 0 1 1 ${RING} 0 A ${RING} ${RING} 0 1 1 ${-RING} 0 Z`;
