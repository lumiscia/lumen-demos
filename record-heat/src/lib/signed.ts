/** An anomaly as signed text with a true minus sign, such as `+1.28` or `−0.48`. */
export const signed = (value: number, digits = 2): string =>
  value === 0 ? "0" : `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(digits)}`;
