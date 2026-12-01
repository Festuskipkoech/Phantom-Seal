// Rules for the proof files people add when checking a document.

/** A real proof file is well under 1 KB. This only stops absurd choices. */
export const MAX_PROOF_BYTES = 64 * 1024

export const PROOF_ACCEPT_ATTRIBUTE = ".json"

export type ProofSummary = {
  company: string
  /** ISO date text copied from the proof file. */
  created: string
}

export type ProofParse =
  | { ok: true; summary: ProofSummary }
  | { ok: false; reason: string }

/** Quick check on the file the person chose, before reading it. */
export function validateProofChoice(file: File): string | null {
  const name = file.name.toLowerCase()

  if (!name.endsWith(".json")) {
    return `${file.name} doesn’t look like a proof file. Proof files end in .phantomseal.json and were saved when you sealed a document.`
  }

  if (file.size === 0) {
    return `${file.name} is empty. Please choose the proof file you saved when you sealed.`
  }

  if (file.size > MAX_PROOF_BYTES) {
    return `${file.name} is too large to be a proof file.`
  }

  return null
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}

/** Looks inside a proof file's text and confirms it has what a check needs. */
export function parseProofText(text: string): ProofParse {
  let data: unknown

  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, reason: "It isn’t a PhantomSeal proof file, or it has been changed." }
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { ok: false, reason: "It isn’t a PhantomSeal proof file." }
  }

  const record = data as Record<string, unknown>

  if (!nonEmptyString(record.key) || !nonEmptyString(record.iv) || !nonEmptyString(record.company)) {
    return { ok: false, reason: "It is missing information a proof file needs." }
  }

  return {
    ok: true,
    summary: {
      company: record.company,
      created: nonEmptyString(record.created) ? record.created : "",
    },
  }
}

/** The same person may pick the same file twice. Treat these as one. */
export function sameFile(a: File, b: File): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified
}
