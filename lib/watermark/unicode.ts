/**
 * Zero-width character alphabet:
 *   U+200B = 0 bit
 *   U+200C = 1 bit
 *   U+200D = byte separator
 *   U+FEFF = end-of-payload marker
 *
 * Encoding scheme: each byte is 8 ZWC bits (no internal delimiter),
 * bytes are separated by U+200D, payload ends with U+FEFF.
 *
 * The characters are written as escapes on purpose. Invisible characters
 * typed directly into source code are easily lost when a file is copied,
 * pasted or reformatted, and nobody can tell by looking.
 */
export const ZWC = {
  ZERO: "\u200B",
  ONE: "\u200C",
  SEP: "\u200D",
  END: "\uFEFF",
} as const;

/**
 * One whole seal as it appears in text: a run made only of the three payload
 * characters (bit 0, bit 1, separator), closed by the end marker.
 *
 * Looking for this run, rather than for the first end marker, means a stray
 * end marker elsewhere in the text (a byte-order mark at the very start of a
 * file, for example) is not mistaken for the end of a seal.
 */
const SEAL_RUN = /[\u200B\u200C\u200D]+\uFEFF/g;

/** Convert a Uint8Array to a ZWC string. */
export function bytesToZwc(bytes: Uint8Array<ArrayBuffer>): string {
  const encoded = Array.from(bytes)
    .map((byte) =>
      byte
        .toString(2)
        .padStart(8, "0")
        .split("")
        .map((bit) => (bit === "0" ? ZWC.ZERO : ZWC.ONE))
        .join("")
    )
    .join(ZWC.SEP);

  // Leading SEP ensures the first byte group is clean after split() on SEP during decode.
  return ZWC.SEP + encoded + ZWC.END;
}

/** Turn the inside of one seal back into bytes. Anything that is not exactly 8 bits is ignored. */
function groupsToBytes(inside: string): number[] {
  return inside
    .split(ZWC.SEP)
    .filter((group) => group.length === 8 && /^[\u200B\u200C]+$/.test(group))
    .map((group) =>
      parseInt(
        group
          .split("")
          .map((c) => (c === ZWC.ONE ? "1" : "0"))
          .join(""),
        2
      )
    );
}

/** Extract ciphertext bytes from a ZWC string. Returns null if no payload found. */
export function zwcToBytes(text: string): Uint8Array<ArrayBuffer> | null {
  for (const match of text.matchAll(SEAL_RUN)) {
    // Drop the end marker, keep the bits and separators.
    const bytes = groupsToBytes(match[0].slice(0, -1));
    if (bytes.length > 0) return new Uint8Array(bytes);
  }

  return null;
}

/**
 * Remove every seal from a piece of text, leaving the visible words exactly as
 * they were. Used before sealing, so a document that already carries a seal
 * ends up with one seal, the new one, and never two joined together.
 */
export function removeSeals(text: string): string {
  return text.replace(SEAL_RUN, "");
}