export interface KeyFile {
  version: string;
  algorithm: string;
  keyLength: number;
  key: string;
  iv: string;
  company: string;
  created: string;
  tool: string;
}

export interface ImportedKey {
  key: CryptoKey;
  iv: Uint8Array<ArrayBuffer>;
  company: string;
  created: string;
}

export class KeyFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "KeyFileError";
  }
}

function uint8ToBase64(bytes: Uint8Array<ArrayBuffer>): string {
  return btoa(String.fromCharCode(...bytes));
}

function base64ToUint8(b64: string): Uint8Array<ArrayBuffer> {
  return new Uint8Array(Array.from(atob(b64), (c) => c.charCodeAt(0)));
}

/** Serialise a key + IV into the PhantomSeal key file JSON string for download. */
export async function exportKeyFile(
  key: CryptoKey,
  iv: Uint8Array<ArrayBuffer>,
  company: string
): Promise<string> {
  const rawKey = await window.crypto.subtle.exportKey("raw", key);

  const keyFile: KeyFile = {
    version: "1.0",
    algorithm: "AES-GCM",
    keyLength: 256,
    key: uint8ToBase64(new Uint8Array(rawKey)),
    iv: uint8ToBase64(iv),
    company,
    created: new Date().toISOString(),
    tool: "PhantomSeal",
  };

  return JSON.stringify(keyFile, null, 2);
}

/** Parse a key file JSON string back into a usable CryptoKey + IV. */
export async function importKeyFile(json: string): Promise<ImportedKey> {
  let parsed: KeyFile;

  try {
    parsed = JSON.parse(json) as KeyFile;
  } catch {
    throw new KeyFileError("Key file is not valid JSON.");
  }

  if (parsed.tool !== "PhantomSeal") {
    throw new KeyFileError("This file was not created by PhantomSeal.");
  }

  if (!parsed.key || !parsed.iv || !parsed.company) {
    throw new KeyFileError("Key file is missing required fields.");
  }

  let keyBytes: Uint8Array<ArrayBuffer>;
  let iv: Uint8Array<ArrayBuffer>;

  try {
    keyBytes = base64ToUint8(parsed.key);
    iv = base64ToUint8(parsed.iv);
  } catch {
    throw new KeyFileError("Key file contains invalid base64 data.");
  }

  let key: CryptoKey;

  try {
    key = await window.crypto.subtle.importKey(
      "raw",
      keyBytes,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );
  } catch {
    throw new KeyFileError("Failed to import the cryptographic key.");
  }

  return { key, iv, company: parsed.company, created: parsed.created };
}