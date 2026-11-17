/** A `w` × `h` rectangle about the origin, as path data. */
export const box = (w: number, h: number): string =>
  `M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} L ${w / 2} ${h / 2} L ${-w / 2} ${h / 2} Z`;

/** A `w` × `h` window with a round top about the origin, as path data. */
export function arch(w: number, h: number): string {
  const r = w / 2;
  const spring = -h / 2 + r;
  return `M ${-r} ${h / 2} L ${-r} ${spring} A ${r} ${r} 0 0 1 ${r} ${spring} L ${r} ${h / 2} Z`;
}
