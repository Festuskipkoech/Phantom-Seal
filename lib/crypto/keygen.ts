export interface GenerateKey {
    key: CryptoKey;
    iv: Uint8Array<ArrayBuffer>;
}


/** Generate a fresh AES-256-GCM key and 12-byte IV. Never reuse an IV with the same key. */
export async function generateKey(): Promise<GenerateKey> {
    const key = await window.crypto.subtle.generateKey(
        { name: "AES-GCM", length: 256},
        true,
        ["encrypt", "decrypt"]
    );

    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    return { key, iv}
    
}