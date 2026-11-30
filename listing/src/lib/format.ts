import type { Listing } from "../data.js";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-US");

const count = (value: number, one: string, many: string): string =>
  `${number.format(value)} ${value === 1 ? one : many}`;

/** `$2,485,000`. */
export const price = (row: Listing): string => usd.format(row.price);

/** `4 beds`, `3.5 baths` and `3,120 sq ft`. */
export const stats = (row: Listing): readonly string[] => [
  count(row.beds, "bed", "beds"),
  count(row.baths, "bath", "baths"),
  `${number.format(row.sqft)} sq ft`,
];

/** The first letters of the first and last names, `DW` for Dana Whitfield. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words.at(-1)?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}
