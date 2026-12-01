import { describe, it, expect } from "vitest";
import { ZWC, bytesToZwc, removeSeals, zwcToBytes } from "@/lib/watermark/unicode";

// The characters are compared by code point (plain numbers), never typed in as
// invisible characters, so copying or reformatting this file cannot change them.
const codePoints = (s: string) =>
  Array.from(s).map((c) => c.codePointAt(0) as number);

describe("ZWC alphabet", () => {
  it("uses the exact code points the design documents promise", () => {
    expect(codePoints(ZWC.ZERO)).toEqual([0x200b]);
    expect(codePoints(ZWC.ONE)).toEqual([0x200c]);
    expect(codePoints(ZWC.SEP)).toEqual([0x200d]);
    expect(codePoints(ZWC.END)).toEqual([0xfeff]);
  });

  it("emits only the four zero-width characters, nothing visible", () => {
    const allowed = new Set([0x200b, 0x200c, 0x200d, 0xfeff]);
    const payload = bytesToZwc(new Uint8Array([0, 1, 127, 128, 255]) as Uint8Array<ArrayBuffer>);

    for (const point of codePoints(payload)) {
      expect(allowed.has(point)).toBe(true);
    }
  });

  it("round-trips every possible byte value", () => {
    const all = new Uint8Array(256) as Uint8Array<ArrayBuffer>;
    for (let i = 0; i < 256; i++) all[i] = i;

    const recovered = zwcToBytes(bytesToZwc(all));

    expect(recovered).not.toBeNull();
    expect(Array.from(recovered!)).toEqual(Array.from(all));
  });

  it("ignores visible text before and after the payload", () => {
    const bytes = new Uint8Array([9, 8, 7, 6]) as Uint8Array<ArrayBuffer>;
    const text = "Hello" + bytesToZwc(bytes) + " world, the rest of the document.";

    const recovered = zwcToBytes(text);

    expect(recovered).not.toBeNull();
    expect(Array.from(recovered!)).toEqual(Array.from(bytes));
  });

  it("returns null when there is no payload", () => {
    expect(zwcToBytes("Just an ordinary sentence with no hidden marks.")).toBeNull();
  });

  it("still finds the seal when stray end markers come earlier in the text", () => {
    const bytes = new Uint8Array([9, 8, 7, 6]) as Uint8Array<ArrayBuffer>;
    const sealed = "Hello" + bytesToZwc(bytes) + " world";

    // A byte-order mark at the very start, and another one in the middle of the text.
    const text = "\uFEFF" + "Intro \uFEFF text. " + sealed;
    const recovered = zwcToBytes(text);

    expect(recovered).not.toBeNull();
    expect(Array.from(recovered!)).toEqual(Array.from(bytes));
  });

  it("removeSeals takes a seal out and leaves the visible words alone", () => {
    const sealed =
      "Hello" +
      bytesToZwc(new Uint8Array([1, 2, 3]) as Uint8Array<ArrayBuffer>) +
      " world, the rest.";

    expect(removeSeals(sealed)).toBe("Hello world, the rest.");
    expect(zwcToBytes(removeSeals(sealed))).toBeNull();
  });

  it("removeSeals does not touch a lone byte-order mark or ordinary joiners", () => {
    const text = "\uFEFFa\u200Db and a zero\u200Bwidth space";

    expect(removeSeals(text)).toBe(text);
  });
});