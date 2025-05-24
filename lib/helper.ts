export function formatValue(value: string | number): string {
  const str = value.toString();
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
