import { encodeWatermark, WatermarkEncodeError } from "@/lib/watermark/encode";
import { decodeWatermark } from "@/lib/watermark/decode";

export { WatermarkEncodeError };

/** Read a .txt File into a plain string. */
export async function readTxt(file: File): Promise<string> {
  return file.text();
}

/** Inject ciphertext into a plain text string and return a downloadable Blob. */
export function watermarkTxt(
  text: string,
  ciphertext: Uint8Array<ArrayBuffer>
): Blob {
  const watermarked = encodeWatermark(text, ciphertext);
  return new Blob([watermarked], { type: "text/plain" });
}

/** Extract ciphertext bytes from a .txt File. Returns null if no watermark found. */
export async function extractTxt(
  file: File
): Promise<Uint8Array<ArrayBuffer> | null> {
  const text = await readTxt(file);
  return decodeWatermark(text);
}