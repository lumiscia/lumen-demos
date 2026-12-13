import { expressions as e, type Expr } from "@lumiscia/lumen-shared";

/** `1284` as `1,284`. */
export const grouped = (value: number): string => Math.round(value).toLocaleString("en-US");

/** A running count as `1,284`, for counts under a million. */
export const groupedCount = (value: Expr<number>): Expr<string> =>
  e.when(
    value.gte(1000),
    e.concat(e.format(e.floor(value.div(1000))), ",", e.format(e.mod(value, 1000), 0, 3, "0")),
    e.format(value),
  );

/** `-1:12` with a true minus. */
export const signed = (change: string): string => change.replace(/^-/, "−");
