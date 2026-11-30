/** One row of a listings table: everything the film says about the home. */
export interface Listing {
  readonly address: string;
  readonly city: string;
  readonly price: number;
  readonly beds: number;
  readonly baths: number;
  readonly sqft: number;
  readonly status: string;
  readonly agent: string;
  readonly brokerage: string;
}

export const listing: Listing = {
  address: "1180 Olive Hill Lane",
  city: "Ojai, California",
  price: 2_485_000,
  beds: 4,
  baths: 3.5,
  sqft: 3120,
  status: "Just listed",
  agent: "Dana Whitfield",
  brokerage: "Northlight Realty",
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-US");

const count = (value: number, one: string, many: string) =>
  `${number.format(value)} ${value === 1 ? one : many}`;

export const price = (row: Listing) => usd.format(row.price);

export const stats = (row: Listing): readonly string[] => [
  count(row.beds, "bed", "beds"),
  count(row.baths, "bath", "baths"),
  `${number.format(row.sqft)} sq ft`,
];

/** The first letters of the agent's first and last names. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}
