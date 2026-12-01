// Rules for the name the person types in ("who is this for?").

export const MAX_COMPANY_LENGTH = 80

/** Trims the name and squeezes runs of spaces into one. */
export function normalizeCompany(value: string): string {
  return value.trim().replace(/\s+/g, " ")
}

/** Returns a friendly message when the name can't be used, otherwise null. */
export function validateCompany(value: string): string | null {
  const name = normalizeCompany(value)

  if (name.length === 0) {
    return "Please type the name of who you’re sending this to."
  }

  if (name.length > MAX_COMPANY_LENGTH) {
    return `Please keep the name to ${MAX_COMPANY_LENGTH} characters or fewer.`
  }

  return null
}
