export const timing = {
  durationSeconds: 12,
  fps: 30,
  shared: 93,
  sharedTransition: 24,
  bindings: 249,
  bindingTransition: 24,
  change: 312,
} as const;

export type Formula = `=${string}`;

export const changed = `tween(0, 1, ${timing.change}, 8, 'out_cubic')`;

export function pulse(phase: number, speed = 0.9): string {
  return `fract(time * ${speed} + ${phase})`;
}
