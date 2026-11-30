/** What the app would send to the render API for one user: a daily habit and an assumed return. */
export interface SavingsPlan {
  /** Dollars put aside each day. */
  readonly perDay: number;
  readonly years: number;
  /** Yearly return, compounded monthly, e.g. `0.07`. */
  readonly annualRate: number;
}

export const PLAN: SavingsPlan = { perDay: 5, years: 10, annualRate: 0.07 };

/** The daily amount as a monthly deposit. */
export const monthlyDeposit = (plan: SavingsPlan): number => (plan.perDay * 365) / 12;

/** The balance after `plan.years` of monthly deposits made at the end of each month. */
export function futureValue(plan: SavingsPlan): number {
  const rate = plan.annualRate / 12;
  const months = plan.years * 12;
  return (monthlyDeposit(plan) * ((1 + rate) ** months - 1)) / rate;
}

const dollars = (value: number) => `$${value.toLocaleString("en-US")}`;
const percent = (rate: number) => `${+(rate * 100).toFixed(2)}%`;

export const COPY = {
  habit: `${dollars(PLAN.perDay)} a day,`,
  /** The balance rounded to the nearest hundred. */
  total: `≈ ${dollars(Math.round(futureValue(PLAN) / 100) * 100)}`,
  footnote: `assumes ${percent(PLAN.annualRate)} a year, compounded monthly`,
} as const;
