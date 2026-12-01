import { describe, expect, it } from "vitest"

import { formatLongDate } from "@/lib/format-date"
import { matchResultText } from "@/lib/result-text"

describe("formatLongDate", () => {
  it("formats a real date and rejects junk", () => {
    expect(formatLongDate("2026-03-05T12:00:00.000Z")).toMatch(/March 2026$/)
    expect(formatLongDate("not a date")).toBeNull()
    expect(formatLongDate("")).toBeNull()
  })
})

describe("matchResultText", () => {
  it("names the company and says the date comes from the proof file", () => {
    const text = matchResultText({
      documentName: "contract.docx",
      company: "Acme Corp",
      proofName: "acme-corp-2026-03-05.phantomseal.json",
      created: "2026-03-05T12:00:00.000Z",
      checkedAt: new Date("2026-11-30T12:00:00Z"),
    })
    expect(text).toContain("sealed for: Acme Corp")
    expect(text).toContain("not from the document")
    expect(text).toContain("not legal advice")
  })

  it("handles a missing date", () => {
    const text = matchResultText({
      documentName: "a.txt",
      company: "X",
      proofName: "p.json",
      created: "",
      checkedAt: new Date(),
    })
    expect(text).toContain("Not recorded")
  })
})
