import { GISTEMP, type Year } from "./data.js";

const byWarmth = [...GISTEMP].sort((a, b) => b.anomaly - a.anomaly);

function only(years: readonly Year[], value: number): Year {
  const matches = years.filter((y) => y.anomaly === value);
  if (matches.length !== 1) throw new Error(`${matches.length} years tie at ${value} °C`);
  return matches[0]!;
}

export const FIRST = GISTEMP[0]!;
export const LATEST = GISTEMP[GISTEMP.length - 1]!;

/** The warmest year, which must not tie with another. */
export const RECORD = only(GISTEMP, byWarmth[0]!.anomaly);
/** The coldest year, which must not tie with another. */
export const COLDEST = only(GISTEMP, byWarmth[byWarmth.length - 1]!.anomaly);

/** The largest k for which the k most recent years are, untied, the k warmest years. */
export const RECENT_STREAK = (() => {
  let streak = 0;
  for (let k = 1; k < GISTEMP.length; k++) {
    const recent = new Set(GISTEMP.slice(-k).map((y) => y.year));
    const untied = byWarmth[k - 1]!.anomaly > byWarmth[k]!.anomaly;
    if (untied && byWarmth.slice(0, k).every((y) => recent.has(y.year))) streak = k;
  }
  return streak;
})();

if (RECENT_STREAK < 2) throw new Error("The dek's warmest-years run no longer holds.");
if (RECORD.year !== 2024 || RECORD.anomaly !== 1.28)
  throw new Error(`The record is now ${RECORD.year} at ${RECORD.anomaly} °C; recheck the copy.`);

/** An anomaly as signed text with a true minus sign, such as `+1.28` or `−0.48`. */
export const signed = (value: number, digits = 2): string =>
  value === 0 ? "0" : `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(digits)}`;
