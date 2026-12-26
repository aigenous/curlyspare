export function csvField(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replaceAll('"', '""')}"`
  return value
}

export function toCsv(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  return [headers.map(csvField).join(','), ...rows.map((row) => row.map(csvField).join(','))].join('\n')
}
