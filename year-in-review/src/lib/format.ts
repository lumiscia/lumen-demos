/** `1284` as `1,284`. */
export const grouped = (value: number): string =>
  Math.round(value).toLocaleString("en-US", { useGrouping: true });

/** `412800` as `412k`, and millions as `2.4M`. */
export function short(value: number): string {
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${Math.round(value / 1e3)}k`;
  return String(Math.round(value));
}
