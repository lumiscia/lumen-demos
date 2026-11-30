import type { HexColor } from "@lumiscia/lumen-sdk";

/** One row of a product catalogue: everything the turntable says about the product. */
export interface Product {
  readonly name: string;
  readonly collection: string;
  readonly finish: string;
  /** The finish's colour, for its swatch. */
  readonly swatch: HexColor;
  readonly price: number;
  readonly currency: string;
  /** The product's glTF model, from the package directory. */
  readonly model: string;
}

export const product: Product = {
  name: "Mara Lounge Chair",
  collection: "Lounge collection",
  finish: "Mango velvet, walnut frame",
  swatch: "#CF5845",
  price: 1290,
  currency: "USD",
  model: "media/SheenChair.glb",
};

/** The price in whole units of its currency, such as `$1,290`. */
export const formatPrice = ({ price, currency }: Product): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(price);
