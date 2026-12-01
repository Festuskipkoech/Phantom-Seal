import JSZip from "jszip";
import mammoth from "mammoth";
import { encodeWatermark } from "@/lib/watermark/encode";
import { decodeWatermark } from "@/lib/watermark/decode";
import { bytesToZwc, removeSeals } from "@/lib/watermark/unicode";

export class DocxError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocxError";
  }
}

async function getDocumentXml(file: File): Promise<{ zip: JSZip; xml: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(arrayBuffer);
  const entry = zip.file("word/document.xml");

  if (!entry) throw new DocxError("Invalid .docx — word/document.xml not found.");

  const xml = await entry.async("string");
  return { zip, xml };
}

type MammothInput = Parameters<typeof mammoth.extractRawText>[0];

/**
 * Reads the plain text of a .docx with mammoth.
 *
 * mammoth ships two builds. The browser build only accepts { arrayBuffer } and
 * the Node build only accepts { buffer }. Which one gets loaded depends on the
 * bundler or test runner, not on whether a global Buffer exists (Next.js
 * provides one in the browser). So try the browser input first and fall back
 * to the Node input only when mammoth says it didn't recognise the input.
 * Any other failure, such as a damaged file, is passed on untouched.
 */
async function extractRawTextOf(arrayBuffer: ArrayBuffer): Promise<string> {
  const inputs: MammothInput[] = [{ arrayBuffer } as MammothInput];
  if (typeof Buffer !== "undefined") {
    inputs.push({ buffer: Buffer.from(arrayBuffer) } as MammothInput);
  }

  let lastError: unknown;
  for (const input of inputs) {
    try {
      const { value } = await mammoth.extractRawText(input);
      return value;
    } catch (error) {
      lastError = error;
      const unrecognisedInput =
        error instanceof Error && /could not find file in options/i.test(error.message);
      if (!unrecognisedInput) throw error;
    }
  }
  throw lastError;
}

/**
 * Inject ciphertext into a .docx by appending ZWC characters to the content
 * of the first <w:t> text node in word/document.xml. Returns a watermarked Blob.
 */
export async function watermarkDocx(
  file: File,
  ciphertext: Uint8Array<ArrayBuffer>
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();

  const rawText = await extractRawTextOf(arrayBuffer);
  encodeWatermark(rawText, ciphertext); // throws WatermarkEncodeError if too short

  const zip = await JSZip.loadAsync(arrayBuffer);
  const entry = zip.file("word/document.xml");
  if (!entry) throw new DocxError("Invalid .docx — word/document.xml not found.");

  // Start from the document without any earlier seal, so the result holds exactly one.
  const xml = removeSeals(await entry.async("string"));
  const payload = bytesToZwc(ciphertext);

  // Append payload to the content of the first <w:t> node.
  // ZWC characters are zero-width so the document looks unchanged.
  const injected = xml.replace(
    /(<w:t(?:\s[^>]*)?>)([^<]*)/,
    (_match, openTag, content) => `${openTag}${content}${payload}`
  );

  if (injected === xml) {
    throw new DocxError("No text nodes found in document — cannot inject watermark.");
  }

  zip.file("word/document.xml", injected);
  return zip.generateAsync({ type: "blob" });
}

/**
 * Extract ciphertext bytes from a watermarked .docx.
 * Returns null if no watermark is found.
 */
export async function extractDocx(
  file: File
): Promise<Uint8Array<ArrayBuffer> | null> {
  const { xml } = await getDocumentXml(file);
  return decodeWatermark(xml);
}