import { concat, floor, format, mod, when, type Expr } from "@lumiscia/lumen-sdk";

/** `1284` as `1,284`. */
export const grouped = (value: number): string => Math.round(value).toLocaleString("en-US");

/** A running count as `1,284`, for counts under a million. */
export const groupedCount = (value: Expr<number>): Expr<string> =>
  when(
    value.gte(1000),
    concat(format(floor(value.div(1000))), ",", format(mod(value, 1000), 0, 3, "0")),
    format(value),
  );

/** `-1:12` with a true minus. */
export const signed = (change: string): string => change.replace(/^-/, "−");
