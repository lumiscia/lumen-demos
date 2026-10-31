export function reveal(start: number, duration = 12): string {
  return `=tween(0, 1, ${start}, ${duration}, 'out_cubic')`;
}

export function windowOpacity(start: number, end: number, fade = 8): string {
  return `=tween(0, 1, ${start}, ${fade}, 'out_cubic') * (1 - tween(0, 1, ${end - fade}, ${fade}, 'in_cubic'))`;
}
