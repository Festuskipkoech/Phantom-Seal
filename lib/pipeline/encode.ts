import { generateKey } from "@/lib/crypto/keygen";
import { encrypt } from "@/lib/crypto/encrypt";
import { exportKeyFile } from "@/lib/crypto/keyfile";
import { watermarkTxt, extractTxt } from "@/lib/formats/txt";
import { watermarkDocx, extractDocx } from "@/lib/formats/docx";
import { watermarkPdf, extractPdf } from "@/lib/formats/pdf";

export type SupportedMimeType =
  | "text/plain"
  | "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  | "application/pdf";

export interface EncodeResult {
  watermarkedFile: Blob;
  keyFileJson: string;
  fileName: string;
  /** True when the chosen document already carried a seal, which the new one replaced. */
  replacedSeal: boolean;
}

function detectMimeType(file: File): SupportedMimeType {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt")) return "text/plain";
  if (name.endsWith(".docx"))
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (name.endsWith(".pdf")) return "application/pdf";

  const mime = file.type as SupportedMimeType;
  const supported: SupportedMimeType[] = [
    "text/plain",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/pdf",
  ];
  if (supported.includes(mime)) return mime;

  throw new Error(
    `Unsupported file type "${file.type}". Supported: .txt, .docx, .pdf`
  );
}

/**
 * Whether the file already carries a seal. This only lets the app tell the
 * person that the old seal was replaced, so it never blocks sealing: if the
 * file can't be read here, sealing will report the problem itself.
 */
async function carriesSeal(file: File, mimeType: SupportedMimeType): Promise<boolean> {
  try {
    if (mimeType === "text/plain") return (await extractTxt(file)) !== null;
    if (mimeType === "application/pdf") return (await extractPdf(file)) !== null;
    return (await extractDocx(file)) !== null;
  } catch {
    return false;
  }
}

/**
 * Watermark a document and generate the matching key file for later verification.
 * If the document already carries a seal, it is replaced by the new one.
 */
export async function encodeDocument(
  file: File,
  company: string
): Promise<EncodeResult> {
  const mimeType = detectMimeType(file);
  const replacedSeal = await carriesSeal(file, mimeType);

  const { key, iv } = await generateKey();
  // Encrypt the company name — this is what we prove at verification time.
  const ciphertext = await encrypt(company, key, iv);
  const keyFileJson = await exportKeyFile(key, iv, company);

  let watermarkedFile: Blob;

  switch (mimeType) {
    case "text/plain":
      watermarkedFile = watermarkTxt(await file.text(), ciphertext);
      break;
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      watermarkedFile = await watermarkDocx(file, ciphertext);
      break;
    case "application/pdf":
      watermarkedFile = await watermarkPdf(file, ciphertext);
      break;
  }

  const fileName = file.name;

  return { watermarkedFile, keyFileJson, fileName, replacedSeal };
}