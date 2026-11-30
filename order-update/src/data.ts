/** One order, as the shop's backend would send it to the render API. */
export interface Order {
  readonly customer: string;
  readonly item: string;
  readonly shop: string;
  /** The arrival window, written on at the end. */
  readonly eta: string;
  /** Which of `steps` the order has reached, counting from 1. */
  readonly step: number;
  readonly steps: readonly string[];
}

export const ORDER: Order = {
  customer: "jonah",
  item: "a ceramic pour-over set",
  shop: "Kiln & Co",
  eta: "Thursday, 2–4pm",
  step: 3,
  steps: ["ordered", "packed", "on its way", "delivered"],
};

/** How many steps the order has reached, held to the steps it has. */
export const reached = (order: Order): number =>
  Math.max(1, Math.min(order.step, order.steps.length));

/** The step the order is at, as the message says it. */
export const status = (order: Order): string => order.steps[reached(order) - 1] ?? "";
