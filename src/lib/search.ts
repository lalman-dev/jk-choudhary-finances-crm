export function escapeLike(input: string): string {
  return input.trim().replace(/[\\%_]/g, "\\$&");
}

export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}
