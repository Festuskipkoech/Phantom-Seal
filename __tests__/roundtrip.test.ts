import { describe, it, expect } from "vitest";
import { generateKey } from "@/lib/crypto/keygen";
import { encrypt } from "@/lib/crypto/encrypt";
import { decrypt, DecryptionError } from "@/lib/crypto/decrypt";
import { exportKeyFile, importKeyFile } from "@/lib/crypto/keyfile";
import { encodeWatermark, WatermarkEncodeError } from "@/lib/watermark/encode";
import { decodeWatermark } from "@/lib/watermark/decode";
import { bytesToZwc, zwcToBytes } from "@/lib/watermark/unicode";

const SAMPLE_TEXT =
  "This is a sample resume submitted to Acme Corp. " +
  "It contains work history, skills, and references. " +
  "The candidate has ten years of experience in software engineering.";

const PAYLOAD = "Acme Corp|2026-11-29T05:47:00Z";

describe("ZWC encoding", () => {
  it("roundtrips bytes through ZWC and back", () => {
    const original = new Uint8Array([72, 101, 108, 108, 111]) as Uint8Array<ArrayBuffer>;
    const zwc = bytesToZwc(original);

    expect(zwc).not.toContain("H");
    expect(zwc.length).toBeGreaterThan(0);

    const recovered = zwcToBytes(zwc);
    expect(recovered).not.toBeNull();
    expect(Array.from(recovered!)).toEqual(Array.from(original));
  });
});

describe("Crypto layer", () => {
  it("encrypts and decrypts a payload", async () => {
    const { key, iv } = await generateKey();
    const ciphertext = await encrypt(PAYLOAD, key, iv);

    expect(ciphertext.length).toBeGreaterThan(0);
    expect(new TextDecoder().decode(ciphertext)).not.toBe(PAYLOAD);

    const plaintext = await decrypt(ciphertext, key, iv);
    expect(plaintext).toBe(PAYLOAD);
  });

  it("throws DecryptionError with wrong key", async () => {
    const { key, iv } = await generateKey();
    const ciphertext = await encrypt(PAYLOAD, key, iv);

    const { key: wrongKey } = await generateKey();
    await expect(decrypt(ciphertext, wrongKey, iv)).rejects.toBeInstanceOf(DecryptionError);
  });

  it("throws DecryptionError with tampered ciphertext", async () => {
    const { key, iv } = await generateKey();
    const ciphertext = await encrypt(PAYLOAD, key, iv);

    ciphertext[0] ^= 0xff;
    await expect(decrypt(ciphertext, key, iv)).rejects.toBeInstanceOf(DecryptionError);
  });
});

describe("Key file", () => {
  it("exports and reimports a key correctly", async () => {
    const { key, iv } = await generateKey();
    const json = await exportKeyFile(key, iv, "Acme Corp");
    const parsed = JSON.parse(json);

    expect(parsed.tool).toBe("PhantomSeal");
    expect(parsed.company).toBe("Acme Corp");
    expect(parsed.algorithm).toBe("AES-GCM");

    const imported = await importKeyFile(json);
    expect(imported.company).toBe("Acme Corp");

    const ciphertext = await encrypt(PAYLOAD, key, iv);
    const plaintext = await decrypt(ciphertext, imported.key, imported.iv);
    expect(plaintext).toBe(PAYLOAD);
  });

  it("throws KeyFileError for invalid JSON", async () => {
    const { importKeyFile } = await import("@/lib/crypto/keyfile");
    await expect(importKeyFile("not json")).rejects.toThrow("not valid JSON");
  });

  it("throws KeyFileError for wrong tool", async () => {
    const { importKeyFile } = await import("@/lib/crypto/keyfile");
    const bad = JSON.stringify({ tool: "SomeOtherTool", key: "x", iv: "x", company: "x" });
    await expect(importKeyFile(bad)).rejects.toThrow("not created by PhantomSeal");
  });
});

describe("Watermark layer", () => {
  it("injects ZWC into text invisibly", () => {
    const ciphertext = new Uint8Array([1, 2, 3, 4, 5]) as Uint8Array<ArrayBuffer>;
    const watermarked = encodeWatermark(SAMPLE_TEXT, ciphertext);

    expect(watermarked.replace(/[\u200B\u200C\u200D\uFEFF]/g, "")).toBe(SAMPLE_TEXT);
    expect(watermarked.length).toBeGreaterThan(SAMPLE_TEXT.length);
  });

  it("throws WatermarkEncodeError for documents under 10 words", () => {
    const short = "Too short.";
    const ciphertext = new Uint8Array([1]) as Uint8Array<ArrayBuffer>;
    expect(() => encodeWatermark(short, ciphertext)).toThrowError(WatermarkEncodeError);
  });

  it("extracts ciphertext bytes from watermarked text", () => {
    const ciphertext = new Uint8Array([10, 20, 30, 40, 50]) as Uint8Array<ArrayBuffer>;
    const watermarked = encodeWatermark(SAMPLE_TEXT, ciphertext);
    const extracted = decodeWatermark(watermarked);

    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(ciphertext));
  });

  it("returns null for clean text with no watermark", () => {
    expect(decodeWatermark(SAMPLE_TEXT)).toBeNull();
  });

  it("replaces an earlier seal instead of joining two together", () => {
    const first = new Uint8Array([1, 2, 3, 4, 5]) as Uint8Array<ArrayBuffer>;
    const second = new Uint8Array([9, 8, 7]) as Uint8Array<ArrayBuffer>;

    const once = encodeWatermark(SAMPLE_TEXT, first);
    const twice = encodeWatermark(once, second);

    expect(Array.from(decodeWatermark(twice)!)).toEqual(Array.from(second));
    expect(twice.replace(/[\u200B\u200C\u200D\uFEFF]/g, "")).toBe(SAMPLE_TEXT);
    expect(twice).toBe(encodeWatermark(SAMPLE_TEXT, second));
  });
});

describe("Full end-to-end roundtrip", () => {
  it("encode → watermark → extract → decode returns original payload", async () => {
    const { key, iv } = await generateKey();

    const ciphertext = await encrypt(PAYLOAD, key, iv);
    const watermarked = encodeWatermark(SAMPLE_TEXT, ciphertext);

    const extracted = decodeWatermark(watermarked);
    expect(extracted).not.toBeNull();

    const recovered = await decrypt(extracted!, key, iv);
    expect(recovered).toBe(PAYLOAD);
  });

  it("roundtrip survives key file export/import", async () => {
    const { key, iv } = await generateKey();
    const keyFileJson = await exportKeyFile(key, iv, "Acme Corp");

    const ciphertext = await encrypt(PAYLOAD, key, iv);
    const watermarked = encodeWatermark(SAMPLE_TEXT, ciphertext);

    const { key: importedKey, iv: importedIv } = await importKeyFile(keyFileJson);
    const extracted = decodeWatermark(watermarked);
    const recovered = await decrypt(extracted!, importedKey, importedIv);

    expect(recovered).toBe(PAYLOAD);
  });
});