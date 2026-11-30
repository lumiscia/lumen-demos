/** One row of a listings table: everything the film says about the home. */
export interface Listing {
  readonly address: string;
  readonly city: string;
  /** Asking price in US dollars. */
  readonly price: number;
  readonly beds: number;
  readonly baths: number;
  readonly sqft: number;
  readonly status: string;
  readonly agent: string;
  readonly brokerage: string;
}

export const LISTING: Listing = {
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
