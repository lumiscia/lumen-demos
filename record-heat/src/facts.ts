import { GISTEMP, type YearAnomaly } from "./data.js";

const anomalies = (years: readonly YearAnomaly[]): number[] => years.map((y) => y.anomaly);

/** The one year at `anomaly`, which must not tie with another. */
function untied(anomaly: number): YearAnomaly {
  const matches = GISTEMP.filter((y) => y.anomaly === anomaly);
  const [year] = matches;
  if (!year || matches.length > 1) throw new Error(`${matches.length} years tie at ${anomaly} °C`);
  return year;
}

/** The largest k for which the k most recent years are warmer than every year before them. */
function recentRecordRun(): number {
  let run = 0;
  for (let k = 1; k < GISTEMP.length; k++) {
    const coolestRecent = Math.min(...anomalies(GISTEMP.slice(-k)));
    if (coolestRecent > Math.max(...anomalies(GISTEMP.slice(0, -k)))) run = k;
  }
  return run;
}

const [first] = GISTEMP;
const latest = GISTEMP.at(-1);
if (!first || !latest) throw new Error("GISTEMP has no years");

export const FIRST = first;
export const LATEST = latest;
export const RECORD = untied(Math.max(...anomalies(GISTEMP)));
export const COLDEST = untied(Math.min(...anomalies(GISTEMP)));
/** How many of the latest years are, in some order, the warmest on record. */
export const RECENT_RUN = recentRecordRun();

if (RECENT_RUN < 2) throw new Error("The dek's warmest-years run no longer holds.");
if (RECORD.year !== 2024 || RECORD.anomaly !== 1.28)
  throw new Error(`The record is now ${RECORD.year} at ${RECORD.anomaly} °C; recheck the copy.`);
