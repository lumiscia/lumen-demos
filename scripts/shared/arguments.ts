export function argument(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index < 0 ? undefined : process.argv[index + 1];
}

export function demoArgument(): string {
  const id = process.argv[2];
  if (!id || id.startsWith("--"))
    throw new Error("Supply a demo ID. Run pnpm list to see compositions.");
  return id;
}
