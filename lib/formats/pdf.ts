import { PDFDocument } from "pdf-lib";

const MARKER_PREFIX = "ps:";

export class PdfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdfError";
  }
}

function encodePayload(ciphertext: Uint8Array<ArrayBuffer>): string {
  return MARKER_PREFIX + btoa(String.fromCharCode(...ciphertext));
}

function decodePayload(raw: string): Uint8Array<ArrayBuffer> | null {
  const marker = raw
    .split(/\s+/)
    .find((token) => token.startsWith(MARKER_PREFIX));
  if (!marker) return null;

  const b64 = marker.slice(MARKER_PREFIX.length);
  return new Uint8Array(
    Array.from(atob(b64), (c) => c.charCodeAt(0))
  ) as Uint8Array<ArrayBuffer>;
}

/**
 * Takes any earlier PhantomSeal token out of a keywords string and leaves the
 * other keywords as they were.
 */
function removeEarlierSeals(keywords: string): string {
  return keywords.replace(/(?:^|\s+)ps:\S*/g, "").trim();
}

/**
 * Embed ciphertext into the PDF's Keywords metadata field.
 * ZWC characters cannot be encoded in standard PDF fonts,
 * so base64 in metadata is the appropriate layer for PDFs.
 *
 * If the PDF already carries a seal, it is replaced, so the result holds
 * exactly one seal: the new one.
 */
export async function watermarkPdf(
  file: File,
  ciphertext: Uint8Array<ArrayBuffer>
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);

  if (pdfDoc.getPageCount() === 0) {
    throw new PdfError("PDF has no pages — cannot watermark an empty document.");
  }

  const existing = removeEarlierSeals(pdfDoc.getKeywords() ?? "");
  // Preserve any pre-existing keywords, append our payload token
  const updated = existing
    ? `${existing} ${encodePayload(ciphertext)}`
    : encodePayload(ciphertext);

  pdfDoc.setKeywords([updated]);

  const bytes = await pdfDoc.save();
  // pdf-lib returns Uint8Array<ArrayBufferLike>; wrap in a fresh typed array for Blob compatibility
  return new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
}

/**
 * Extract ciphertext from a watermarked PDF's Keywords metadata.
 * Returns null if no PhantomSeal watermark is present.
 */
export async function extractPdf(
  file: File
): Promise<Uint8Array<ArrayBuffer> | null> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);

  const keywords = pdfDoc.getKeywords();
  if (!keywords) return null;

  return decodePayload(keywords);
}