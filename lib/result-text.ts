import { formatLongDate } from "@/lib/format-date"

type MatchDetails = {
  documentName: string
  company: string
  proofName: string
  /** Date text from the proof file. */
  created: string
  checkedAt: Date
}

/** Plain text of a match, for pasting into an email or a note. */
export function matchResultText(details: MatchDetails): string {
  const created = formatLongDate(details.created) ?? "Not recorded"
  const checked = formatLongDate(details.checkedAt) ?? ""

  return [
    "PhantomSeal check result",
    "",
    `Document: ${details.documentName}`,
    `This copy was sealed for: ${details.company}`,
    `Matched proof file: ${details.proofName}`,
    `Proof file created: ${created}`,
    `Checked on: ${checked}`,
    "",
    "The company comes from the seal hidden in the document. The date comes from the proof file, not from the document.",
    "This is technical evidence, not legal advice.",
  ].join("\n")
}
