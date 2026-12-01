import { describe, expect, it } from "vitest"

import { classifyCheckError } from "@/lib/check-errors"
import { parseProofText } from "@/lib/proof-file"

import { DecryptionError } from "@/lib/crypto/decrypt"
import { KeyFileError } from "@/lib/crypto/keyfile"
import { WatermarkDecodeError } from "@/lib/watermark/decode"

describe("classifyCheckError", () => {
  it("sorts errors into outcomes", () => {
    expect(classifyCheckError(new Error("No watermark found in document"))).toBe("no-seal")
    expect(classifyCheckError(new Error("Unsupported file type: .xyz"))).toBe("unsupported")
    expect(classifyCheckError(new DecryptionError("x"))).toBe("no-match")
    expect(classifyCheckError(new KeyFileError("x"))).toBe("bad-proof")
    expect(classifyCheckError(new WatermarkDecodeError("x"))).toBe("unreadable")
    expect(
      classifyCheckError(new Error('Watermark decrypted successfully but company name mismatch: expected "A", got "B".'))
    ).toBe("no-match")
    expect(classifyCheckError("oops")).toBe("unreadable")
  })
})

describe("parseProofText", () => {
  it("rejects null, arrays, junk and incomplete files", () => {
    expect(parseProofText("null").ok).toBe(false)
    expect(parseProofText("[]").ok).toBe(false)
    expect(parseProofText("not json").ok).toBe(false)
    expect(parseProofText('{"key":"a"}').ok).toBe(false)
  })

  it("accepts a complete proof file", () => {
    const parsed = parseProofText('{"key":"a","iv":"b","company":"Acme","created":"2026-01-01"}')
    expect(parsed.ok && parsed.summary.company).toBe("Acme")
  })
})
