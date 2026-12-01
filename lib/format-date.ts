// Dates shown on the Check screens.

/** "5 March 2026". Returns null when the text is not a real date. */
export function formatLongDate(value: string | Date): string | null {
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}
