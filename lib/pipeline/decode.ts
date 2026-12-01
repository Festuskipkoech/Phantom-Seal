import { importKeyFile } from "@/lib/crypto/keyfile";
import { decrypt } from "@/lib/crypto/decrypt";
import { extractTxt } from "@/lib/formats/txt";
import { extractDocx } from "@/lib/formats/docx";
import { extractPdf } from "@/lib/formats/pdf";

export interface DecodeResult {
    company: string;
    created: string;
}

function detectMimeType(file: File): string {
    const name = file.name.toLowerCase();
    if (name.endsWith(".txt")) return "text/plain";
    if (name.endsWith(".docx"))
        return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    if (name.endsWith(".pdf")) return "application/pdf";
    return file.type;
}

/** Verify a watermarked document against a key file. Returns company + timestamp on success. */
export async function decodeDocument(
    file: File,
    keyFileJson: string
): Promise<DecodeResult> {
    const { key, iv, company, created } = await importKeyFile(keyFileJson);

    const mimeType = detectMimeType(file);
    let ciphertext: Uint8Array<ArrayBuffer> | null = null;

    if (mimeType === "text/plain") {
        ciphertext = await extractTxt(file);
    } else if (
        mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
        ciphertext = await extractDocx(file);
    } else if (mimeType === "application/pdf") {
        ciphertext = await extractPdf(file);
    } else {
        throw new Error(
            `Unsupported file type "${file.type}". Supported: .txt, .docx, .pdf`
        );
    }

    if (!ciphertext) {
        throw new Error(
            "No watermark found in this document. The file may be unmodified or the watermark may have been stripped."
        );
    }

    // decrypt throws DecryptionError if key/iv don't match — that's the proof
    const decrypted = await decrypt(ciphertext, key, iv);

    if (decrypted !== company) {
        throw new Error(
            `Watermark decrypted successfully but company name mismatch: expected "${company}", got "${decrypted}".`
        );
    }

    return { company, created };
}