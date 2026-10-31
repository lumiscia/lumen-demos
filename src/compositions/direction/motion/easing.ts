export function move(from: number, to: number, start: number, frames = 20, ease = "out_expo") {
  const decimal = (value: number) => Math.round(value * 1_000_000) / 1_000_000;
  return `tween(${decimal(from)}, ${decimal(to)}, ${start}, ${frames}, '${ease}')`;
}
