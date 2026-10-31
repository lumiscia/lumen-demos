export const timing = {
  fps: 30,
  durationSeconds: 13,
  contract: 100,
  contractDuration: 48,
  fallback: 284,
  transition: 22,
} as const;

export type Formula = `=${string}`;

export const contract = `tween(0, 1, ${timing.contract}, ${timing.contractDuration}, 'in_out_cubic')`;

export function visibility(start: number, end: number): Formula {
  return `=tween(0, 1, ${start}, 9, 'out_cubic') * (1 - tween(0, 1, ${end}, 9, 'in_cubic'))` as const;
}
