/** One user's year, as the app would send it to the render API. */
export interface Recap {
  readonly name: string;
  readonly year: number;
  readonly km: number;
  readonly runs: number;
  readonly longestStreak: number;
  readonly topRoute: string;
  /** `mm:ss`. */
  readonly fastest5k: string;
  /** Change on last year's fastest 5k, `-m:ss` when faster. */
  readonly fastest5kGain: string;
  readonly bestMonth: string;
  /** The top route as `[east, south]` points in metres, from the start round to the finish. */
  readonly route: readonly (readonly [number, number])[];
}

export const RECAP: Recap = {
  name: "maya",
  year: 2026,
  km: 1284,
  runs: 212,
  longestStreak: 41,
  topRoute: "Riverside loop",
  fastest5k: "22:48",
  fastest5kGain: "-1:12",
  bestMonth: "October",
  route: [
    [120, 1400],
    [260, 1180],
    [420, 980],
    [640, 840],
    [900, 780],
    [1140, 700],
    [1320, 540],
    [1400, 340],
    [1500, 160],
    [1680, 60],
    [1900, 40],
    [2100, 120],
    [2240, 280],
    [2060, 380],
    [1880, 300],
    [1700, 280],
    [1600, 420],
    [1540, 620],
    [1400, 820],
    [1180, 960],
    [920, 1020],
    [700, 1100],
    [540, 1260],
    [420, 1460],
    [280, 1540],
    [140, 1520],
    [120, 1400],
  ],
};
