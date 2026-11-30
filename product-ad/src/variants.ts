import type { Hex } from "./theme.js";

/** The data one template render takes: everything that differs between the ads. */
export interface Variant {
  readonly id: string;
  /** The hook angle, shown in the label. */
  readonly angle: string;
  /** The hook as its lines, broken where an editor would break them. */
  readonly hook: string;
  readonly accent: Hex;
  readonly offer: string;
  readonly price: number;
  readonly was: number;
  /** Frames this variant runs behind the first. */
  readonly lag: number;
}

export const PRODUCT = {
  brand: "Fern & Dew",
  name: "Barrier Repair Serum",
  size: "30 ml dropper",
  rating: "4.8",
  reviews: "2,140",
} as const;

export const variants: readonly Variant[] = [
  {
    id: "variant_a",
    angle: "results",
    hook: "my skin after\n14 days of this",
    accent: "#FE2C55",
    offer: "37% OFF",
    price: 24,
    was: 38,
    lag: 0,
  },
  {
    id: "variant_b",
    angle: "price",
    hook: "the $24 serum that\nreplaced my $90 one",
    accent: "#1F6B4E",
    offer: "LAUNCH DEAL",
    price: 24,
    was: 32,
    lag: 5,
  },
  {
    id: "variant_c",
    angle: "authority",
    hook: "dermatologists keep\nrecommending this",
    accent: "#B8641E",
    offer: "BUY 2 GET 1",
    price: 29,
    was: 42,
    lag: 10,
  },
];
