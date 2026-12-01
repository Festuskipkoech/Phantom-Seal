import { bytesToZwc, removeSeals } from "./unicode";

export class WatermarkEncodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WatermarkEncodeError";
  }
}

/**
 * Inject ciphertext bytes as invisible ZWC characters into plain text.
 * The payload is appended directly after the first word — invisible to readers.
 * Requires at least 10 words.
 *
 * If the text already carries a seal, that seal is removed first, so the result
 * holds exactly one seal: the new one.
 */
export function encodeWatermark(
  text: string,
  ciphertext: Uint8Array<ArrayBuffer>
): string {
  const words = removeSeals(text).split(/(\s+)/);
  const wordCount = words.filter((_, i) => i % 2 === 0).length;

  if (wordCount < 10) {
    throw new WatermarkEncodeError(
      "Document is too short — needs at least 10 words to embed a watermark."
    );
  }

  const payload = bytesToZwc(ciphertext);

  // Attach the payload directly to the end of the first word.
  // ZWC characters are zero-width so they're invisible after any word.
  words[0] = words[0] + payload;

  return words.join("");
}