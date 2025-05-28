export function formatValue(value: number | string) {
  // Convert to number, handling both strings and numbers
  const num = typeof value === "string" ? parseFloat(value) : value;

  // Check if it's a valid number
  if (isNaN(num)) {
    return "Invalid number";
  }

  // Format with commas and ensure 2 decimal places
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
