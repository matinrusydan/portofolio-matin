import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import {
  PdfValidationError,
  sanitizePdfFileName,
  validateResumePdf,
} from "@/lib/pdf";

describe("resume PDF validation", () => {
  it("accepts a valid PDF and reports its page count", async () => {
    const document = await PDFDocument.create();
    document.addPage();
    const bytes = await document.save();
    const file = createMockFile(bytes, "My Resume.pdf", "application/pdf");

    const result = await validateResumePdf(file);

    expect(result.fileName).toBe("My-Resume.pdf");
    expect(result.pageCount).toBe(1);
    expect(result.size).toBeGreaterThan(0);
  });

  it("rejects content that only uses a PDF file name", async () => {
    const file = createMockFile(
      new TextEncoder().encode("plain text"),
      "resume.pdf",
      "application/pdf",
    );

    await expect(validateResumePdf(file)).rejects.toBeInstanceOf(
      PdfValidationError,
    );
  });

  it("sanitizes unsafe download names", () => {
    expect(sanitizePdfFileName("../../resume final!.pdf")).toBe(
      "resume-final.pdf",
    );
  });
});

function createMockFile(bytes: Uint8Array, name: string, type: string) {
  const arrayBuffer = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;

  return {
    name,
    type,
    size: bytes.byteLength,
    arrayBuffer: async () => arrayBuffer,
  } as File;
}
