import { prop, type PropReads } from "@lumiscia/lumen-sdk";

/** The template's props: the variant data each clip of it sets. */
export const AD_PROPS = {
  hook: prop.string(),
  accent: prop.color(),
  offer: prop.string(),
  price: prop.number(),
  was: prop.number(),
};

export type AdProps = PropReads<typeof AD_PROPS>;
