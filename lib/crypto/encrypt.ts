/** Encrypt a plaintext string with AES-256-GCM. Returns ciphertext + GCM auth tag. */
export async function encrypt(
  plaintext: string,
  key: CryptoKey,
  iv: Uint8Array<ArrayBuffer>
): Promise<Uint8Array<ArrayBuffer>> {
  const encoded = new TextEncoder().encode(plaintext);

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoded
  );

  return new Uint8Array(ciphertextBuffer);
}