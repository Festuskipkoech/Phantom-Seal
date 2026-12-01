import { cryptoUnavailable } from "@/lib/secure-context"
import { WatermarkEncodeError } from "@/lib/watermark/encode"

/**
 * Turns whatever went wrong while sealing into a calm, plain-language
 * message for the person. The real error is logged for debugging.
 */
export function sealErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : ""

  // The most common cause on a phone during development, and easy to miss.
  if (cryptoUnavailable()) {
    return "This page isn\u2019t on a secure connection (https), so your browser won\u2019t allow sealing here. Open the secure address of this site and try again."
  }

  // The watermark layer and the Word and PDF layers all refuse very short documents.
  if (error instanceof WatermarkEncodeError || /too short/i.test(message)) {
    return "This document is too short to seal. It needs at least 10 words."
  }

  if (/unsupported file type/i.test(message)) {
    return "That kind of file isn’t supported yet. Please choose a Word document (.docx), a PDF or a text file (.txt)."
  }

  return "Something went wrong while sealing this file. It may be damaged or password-protected. Nothing was uploaded, and your original file is untouched."
}