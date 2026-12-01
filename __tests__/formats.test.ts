import { describe, it, expect } from "vitest";
import { watermarkTxt, extractTxt } from "@/lib/formats/txt";
import { watermarkDocx, extractDocx } from "@/lib/formats/docx";
import { watermarkPdf, extractPdf } from "@/lib/formats/pdf";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";

const SAMPLE = "This is a sample resume with enough words to pass the minimum word count requirement for PhantomSeal watermarking.";

// Build a minimal valid DOCX buffer for testing
async function makeDocx(text: string, xmlPrefix = ""): Promise<ArrayBuffer> {
  const zip = new JSZip();

  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml"
    ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`);

  zip.folder("_rels")!.file(".rels", `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
    Target="word/document.xml"/>
</Relationships>`);

  zip.folder("word")!.file("document.xml", `${xmlPrefix}<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p><w:r><w:t>${text}</w:t></w:r></w:p>
  </w:body>
</w:document>`);

  return zip.generateAsync({ type: "arraybuffer" });
}

describe("TXT format", () => {
  it("watermarks and extracts ciphertext roundtrip", async () => {
    const ciphertext = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]) as Uint8Array<ArrayBuffer>;

    const blob = watermarkTxt(SAMPLE, ciphertext);
    expect(blob.type).toBe("text/plain");

    const file = new File([blob], "test.txt", { type: "text/plain" });
    const extracted = await extractTxt(file);

    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(ciphertext));
  });

  it("returns null for clean txt with no watermark", async () => {
    const file = new File([SAMPLE], "clean.txt", { type: "text/plain" });
    const result = await extractTxt(file);
    expect(result).toBeNull();
  });

  it("preserves visible text — stripping ZWC chars gives the original", async () => {
    const ciphertext = new Uint8Array([99, 88]) as Uint8Array<ArrayBuffer>;
    const blob = watermarkTxt(SAMPLE, ciphertext);
    const watermarked = await blob.text();
    const stripped = watermarked.replace(/[\u200B\u200C\u200D\uFEFF]/g, "");
    expect(stripped).toBe(SAMPLE);
  });

  it("replaces an earlier seal when a sealed file is sealed again", async () => {
    const first = new Uint8Array([1, 2, 3, 4]) as Uint8Array<ArrayBuffer>;
    const second = new Uint8Array([9, 8, 7]) as Uint8Array<ArrayBuffer>;

    const once = new File([watermarkTxt(SAMPLE, first)], "once.txt", { type: "text/plain" });
    const twice = new File([watermarkTxt(await once.text(), second)], "twice.txt", {
      type: "text/plain",
    });

    const extracted = await extractTxt(twice);
    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(second));
  });
});

describe("DOCX format", () => {
  it("watermarks and extracts ciphertext roundtrip", async () => {
    const ciphertext = new Uint8Array([10, 20, 30, 40, 50, 60, 70, 80]) as Uint8Array<ArrayBuffer>;
    const docxBuffer = await makeDocx(SAMPLE);
    const docxFile = new File([docxBuffer], "test.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    const watermarked = await watermarkDocx(docxFile, ciphertext);
    expect(watermarked).toBeInstanceOf(Blob);

    const watermarkedFile = new File([watermarked], "watermarked.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const extracted = await extractDocx(watermarkedFile);

    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(ciphertext));
  });

  it("returns null for a clean docx with no watermark", async () => {
    const docxBuffer = await makeDocx(SAMPLE);
    const docxFile = new File([docxBuffer], "clean.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const result = await extractDocx(docxFile);
    expect(result).toBeNull();
  });

  it("throws when document has fewer than 10 words", async () => {
    const docxBuffer = await makeDocx("Too short.");
    const docxFile = new File([docxBuffer], "short.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const ciphertext = new Uint8Array([1, 2]) as Uint8Array<ArrayBuffer>;

    await expect(watermarkDocx(docxFile, ciphertext)).rejects.toThrow("too short");
  });

  it("replaces an earlier seal when a sealed file is sealed again", async () => {
    const first = new Uint8Array([1, 2, 3, 4]) as Uint8Array<ArrayBuffer>;
    const second = new Uint8Array([9, 8, 7]) as Uint8Array<ArrayBuffer>;
    const type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    const original = new File([await makeDocx(SAMPLE)], "original.docx", { type });
    const once = new File([await watermarkDocx(original, first)], "once.docx", { type });
    const twice = new File([await watermarkDocx(once, second)], "twice.docx", { type });

    const extracted = await extractDocx(twice);
    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(second));
  });

  it("finds the seal when document.xml starts with a byte-order mark", async () => {
    const ciphertext = new Uint8Array([10, 20, 30, 40]) as Uint8Array<ArrayBuffer>;
    const type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    const original = new File([await makeDocx(SAMPLE, "\uFEFF")], "bom.docx", { type });
    const sealed = new File([await watermarkDocx(original, ciphertext)], "bom-sealed.docx", {
      type,
    });

    const extracted = await extractDocx(sealed);
    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(ciphertext));
  });
});

async function makePdf(): Promise<ArrayBuffer> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.addPage([600, 800]);
  const bytes = await pdfDoc.save();
  return new Uint8Array(bytes).buffer as ArrayBuffer;
}

describe("PDF format", () => {
  it("watermarks and extracts ciphertext roundtrip", async () => {
    const ciphertext = new Uint8Array([11, 22, 33, 44, 55, 66, 77, 88]) as Uint8Array<ArrayBuffer>;
    const pdfBuffer = await makePdf();
    const pdfFile = new File([pdfBuffer], "test.pdf", { type: "application/pdf" });

    const watermarked = await watermarkPdf(pdfFile, ciphertext);
    expect(watermarked).toBeInstanceOf(Blob);

    const watermarkedFile = new File([watermarked], "watermarked.pdf", { type: "application/pdf" });
    const extracted = await extractPdf(watermarkedFile);

    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(ciphertext));
  });

  it("returns null for a clean pdf with no watermark", async () => {
    const pdfBuffer = await makePdf();
    const pdfFile = new File([pdfBuffer], "clean.pdf", { type: "application/pdf" });
    const result = await extractPdf(pdfFile);
    expect(result).toBeNull();
  });

  it("preserves existing keywords when watermarking", async () => {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.addPage([600, 800]);
    pdfDoc.setKeywords(["resume annual-report"]);
    const bytes = await pdfDoc.save();
    const pdfFile = new File([bytes.buffer as ArrayBuffer], "existing.pdf", { type: "application/pdf" });

    const ciphertext = new Uint8Array([5, 10, 15]) as Uint8Array<ArrayBuffer>;
    const watermarked = await watermarkPdf(pdfFile, ciphertext);
    const watermarkedFile = new File([watermarked], "w.pdf", { type: "application/pdf" });

    const pdfDocOut = await PDFDocument.load(await watermarkedFile.arrayBuffer());
    const keywords = pdfDocOut.getKeywords() ?? "";
    expect(keywords).toContain("resume annual-report");
    expect(keywords).toContain("ps:");
  });

  it("replaces an earlier seal and keeps the other keywords", async () => {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.addPage([600, 800]);
    pdfDoc.setKeywords(["resume annual-report"]);
    const bytes = await pdfDoc.save();
    const original = new File([bytes.buffer as ArrayBuffer], "original.pdf", {
      type: "application/pdf",
    });

    const first = new Uint8Array([1, 2, 3]) as Uint8Array<ArrayBuffer>;
    const second = new Uint8Array([9, 8, 7, 6]) as Uint8Array<ArrayBuffer>;
    const once = new File([await watermarkPdf(original, first)], "once.pdf", {
      type: "application/pdf",
    });
    const twice = new File([await watermarkPdf(once, second)], "twice.pdf", {
      type: "application/pdf",
    });

    const extracted = await extractPdf(twice);
    expect(extracted).not.toBeNull();
    expect(Array.from(extracted!)).toEqual(Array.from(second));

    const keywords = (await PDFDocument.load(await twice.arrayBuffer())).getKeywords() ?? "";
    expect(keywords.split(/\s+/).filter((token) => token.startsWith("ps:"))).toHaveLength(1);
    expect(keywords).toContain("resume annual-report");
  });
});