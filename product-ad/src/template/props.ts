import { defineProps, prop } from "@lumiscia/lumen-shared";

/** The template's props: the variant data each clip of it sets. */
export const adProps = defineProps({
  hook: prop.string(),
  accent: prop.color(),
  offer: prop.string(),
  price: prop.number(),
  was: prop.number(),
});

export type AdProps = typeof adProps;
