export class DecryptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DecryptionError";
  }
}

/**
 * Decrypt AES-256-GCM ciphertext. Throws DecryptionError if the key/IV is wrong
 * or the ciphertext has been tampered with — SubtleCrypto verifies the auth tag automatically.
 */
export async function decrypt(
  ciphertext: Uint8Array<ArrayBuffer>,
  key: CryptoKey,
  iv: Uint8Array<ArrayBuffer>
): Promise<string> {
  try {
    const plaintextBuffer = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv },
      key,
      ciphertext
    );
    return new TextDecoder().decode(plaintextBuffer);
  } catch {
    throw new DecryptionError(
      "Decryption failed — the key file does not match this document, or the watermark has been stripped."
    );
  }
}