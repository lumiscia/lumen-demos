/** A private module-scope WGSL array, which a shader can index with a runtime value. */
export function wgslArray(name: string, type: string, values: readonly string[]): string {
  return `var<private> ${name}: array<${type}, ${values.length}> = array<${type}, ${values.length}>(\n  ${values.join(",\n  ")},\n);`;
}

/** A number as a WGSL float literal. */
export const float = (value: number) => (Number.isInteger(value) ? `${value}.0` : `${value}`);
