// Sorts whatever went wrong during a check into a small set of outcomes.
//
// The decoding layer throws several kinds of error. They are told apart here
// by class, and by message for the plain errors it throws.

import { DecryptionError } from "@/lib/crypto/decrypt"
import { KeyFileError } from "@/lib/crypto/keyfile"
import { DocxError } from "@/lib/formats/docx"
import { PdfError } from "@/lib/formats/pdf"
import { WatermarkDecodeError } from "@/lib/watermark/decode"

export type CheckFailure =
  /** The document has no hidden seal at all. */
  | "no-seal"
  /** A seal was read, but this proof file does not open it. */
  | "no-match"
  /** This proof file itself can't be used. */
  | "bad-proof"
  /** The file type is not one PhantomSeal can read. */
  | "unsupported"
  /** The document could not be read, or its seal is damaged. */
  | "unreadable"

export function classifyCheckError(error: unknown): CheckFailure {
  const message = error instanceof Error ? error.message : ""

  // Typed errors first. Their messages can contain a company name, so the
  // message checks below must never override them.
  if (error instanceof KeyFileError) return "bad-proof"
  if (error instanceof DecryptionError) return "no-match"
  if (/^no watermark found/i.test(message)) return "no-seal"
  if (/^unsupported file type/i.test(message)) return "unsupported"
  // The seal opened but named someone other than the proof file's company.
  if (/company name mismatch/i.test(message)) return "no-match"
  // A damaged seal, or a Word or PDF file that can't be opened.
  if (
    error instanceof WatermarkDecodeError ||
    error instanceof DocxError ||
    error instanceof PdfError
  ) {
    return "unreadable"
  }

  return "unreadable"
}
