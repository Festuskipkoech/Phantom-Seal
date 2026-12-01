import { zwcToBytes } from "./unicode";

export class WatermarkDecodeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WatermarkDecodeError";
  }
}

/**
 * Extract the ciphertext bytes hidden in a watermarked text.
 * Returns null if no watermark is found — not every document is watermarked.
 * Throws WatermarkDecodeError only if a partial/corrupt payload is detected.
 */
export function decodeWatermark(
  text: string
): Uint8Array<ArrayBuffer> | null {
  const bytes = zwcToBytes(text);

  if (bytes === null) return null;

  if (bytes.length === 0) {
    throw new WatermarkDecodeError(
      "A watermark marker was found but the payload is empty — the document may have been partially edited."
    );
  }

  return bytes;
}