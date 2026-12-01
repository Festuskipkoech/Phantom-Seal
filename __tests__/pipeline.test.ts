import { describe, it, expect } from "vitest";
import { encodeDocument } from "@/lib/pipeline/encode";
import { decodeDocument } from "@/lib/pipeline/decode";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";

const LONG_TEXT =
  "This document contains detailed quarterly financial projections prepared exclusively for the recipient organization and must not be shared externally under any circumstances whatsoever.";

async function makeDocx(text: string): Promise<ArrayBuffer> {
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml"
    ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`
  );
  zip.folder("_rels")!.file(
    ".rels",
    `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1"
    Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
    Target="word/document.xml"/>
</Relationships>`
  );
  zip.folder("word")!.file(
    "document.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body>
</w:document>`
  );
  return zip.generateAsync({ type: "arraybuffer" });
}

async function makePdf(): Promise<ArrayBuffer> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.addPage([600, 800]);
  const bytes = await pdfDoc.save();
  return new Uint8Array(bytes).buffer as ArrayBuffer;
}

describe("encode/decode pipeline", () => {
  it("TXT: full roundtrip proves company name", async () => {
    const file = new File([LONG_TEXT], "report.txt", { type: "text/plain" });
    const { watermarkedFile, keyFileJson, fileName } = await encodeDocument(
      file,
      "Acme Corp"
    );

    expect(fileName).toBe("report.txt");

    const watermarkedFile2 = new File([watermarkedFile], fileName, {
      type: "text/plain",
    });
    const result = await decodeDocument(watermarkedFile2, keyFileJson);

    expect(result.company).toBe("Acme Corp");
    expect(result.created).toBeTruthy();
  });

  it("DOCX: full roundtrip proves company name", async () => {
    const docxBuffer = await makeDocx(LONG_TEXT);
    const file = new File(
      [docxBuffer],
      "report.docx",
      {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      }
    );
    const { watermarkedFile, keyFileJson, fileName } = await encodeDocument(
      file,
      "Beta Industries"
    );

    expect(fileName).toBe("report.docx");

    const watermarkedFile2 = new File([watermarkedFile], fileName, {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const result = await decodeDocument(watermarkedFile2, keyFileJson);

    expect(result.company).toBe("Beta Industries");
  });

  it("PDF: full roundtrip proves company name", async () => {
    const pdfBuffer = await makePdf();
    const file = new File([pdfBuffer], "report.pdf", {
      type: "application/pdf",
    });
    const { watermarkedFile, keyFileJson, fileName } = await encodeDocument(
      file,
      "Gamma LLC"
    );

    expect(fileName).toBe("report.pdf");

    const watermarkedFile2 = new File([watermarkedFile], fileName, {
      type: "application/pdf",
    });
    const result = await decodeDocument(watermarkedFile2, keyFileJson);

    expect(result.company).toBe("Gamma LLC");
  });

  it("wrong key file causes DecryptionError", async () => {
    const file = new File([LONG_TEXT], "report.txt", { type: "text/plain" });
    const { watermarkedFile, fileName } = await encodeDocument(
      file,
      "Acme Corp"
    );

    // Generate a completely separate key file for a different encoding
    const file2 = new File([LONG_TEXT], "other.txt", { type: "text/plain" });
    const { keyFileJson: wrongKey } = await encodeDocument(file2, "Other Co");

    const watermarkedFile2 = new File([watermarkedFile], fileName, {
      type: "text/plain",
    });

    await expect(decodeDocument(watermarkedFile2, wrongKey)).rejects.toThrow();
  });

  it("unwatermarked file throws 'No watermark found'", async () => {
    const file = new File([LONG_TEXT], "clean.txt", { type: "text/plain" });
    const { keyFileJson } = await encodeDocument(
      new File([LONG_TEXT], "other.txt", { type: "text/plain" }),
      "Acme Corp"
    );

    await expect(decodeDocument(file, keyFileJson)).rejects.toThrow(
      "No watermark found"
    );
  });

  it("throws for unsupported file type", async () => {
    const file = new File(["data"], "image.png", { type: "image/png" });
    await expect(encodeDocument(file, "Acme")).rejects.toThrow(
      "Unsupported file type"
    );
  });

  it("sealing a sealed file again replaces the first seal", async () => {
    const original = new File([LONG_TEXT], "report.txt", { type: "text/plain" });
    const forAcme = await encodeDocument(original, "Acme Corp");

    const sealedForAcme = new File([forAcme.watermarkedFile], "report.txt", {
      type: "text/plain",
    });
    const forBeta = await encodeDocument(sealedForAcme, "Beta Industries");
    const sealedForBeta = new File([forBeta.watermarkedFile], "report.txt", {
      type: "text/plain",
    });

    // Only the second seal replaced something, and the app can say so.
    expect(forAcme.replacedSeal).toBe(false);
    expect(forBeta.replacedSeal).toBe(true);

    const result = await decodeDocument(sealedForBeta, forBeta.keyFileJson);
    expect(result.company).toBe("Beta Industries");

    // The first proof file no longer matches this copy.
    await expect(decodeDocument(sealedForBeta, forAcme.keyFileJson)).rejects.toThrow();
  });

  it("reports a replaced seal for Word files too", async () => {
    const type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const original = new File([await makeDocx(LONG_TEXT)], "report.docx", { type });

    const forAcme = await encodeDocument(original, "Acme Corp");
    expect(forAcme.replacedSeal).toBe(false);

    const sealed = new File([forAcme.watermarkedFile], "report.docx", { type });
    const forBeta = await encodeDocument(sealed, "Beta Industries");
    expect(forBeta.replacedSeal).toBe(true);

    const sealedForBeta = new File([forBeta.watermarkedFile], "report.docx", { type });
    const result = await decodeDocument(sealedForBeta, forBeta.keyFileJson);
    expect(result.company).toBe("Beta Industries");
  });

  it("reports a replaced seal for PDFs too", async () => {
    const original = new File([await makePdf()], "report.pdf", { type: "application/pdf" });

    const forAcme = await encodeDocument(original, "Acme Corp");
    expect(forAcme.replacedSeal).toBe(false);

    const sealed = new File([forAcme.watermarkedFile], "report.pdf", { type: "application/pdf" });
    const forBeta = await encodeDocument(sealed, "Beta Industries");
    expect(forBeta.replacedSeal).toBe(true);

    const sealedForBeta = new File([forBeta.watermarkedFile], "report.pdf", {
      type: "application/pdf",
    });
    const result = await decodeDocument(sealedForBeta, forBeta.keyFileJson);
    expect(result.company).toBe("Beta Industries");
  });
});