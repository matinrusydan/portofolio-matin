import { PDFDocument } from "pdf-lib";

export const MAX_RESUME_PDF_SIZE = 5 * 1024 * 1024;

export class PdfValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PdfValidationError";
  }
}

export function sanitizePdfFileName(fileName: string) {
  const withoutExtension = fileName.replace(/\.pdf$/i, "");
  const safeBaseName = withoutExtension
    .replace(/[^a-zA-Z0-9 _-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);

  return `${safeBaseName || "resume-cv"}.pdf`;
}

export async function inspectPdfBytes(bytes: ArrayBuffer | Uint8Array) {
  try {
    const document = await PDFDocument.load(bytes, { updateMetadata: false });
    const pageCount = document.getPageCount();

    if (pageCount === 0) {
      throw new PdfValidationError(
        "PDF harus memiliki setidaknya satu halaman.",
      );
    }

    return { pageCount };
  } catch (error) {
    if (error instanceof PdfValidationError) throw error;
    throw new PdfValidationError(
      "File tidak dapat dibaca sebagai PDF yang valid.",
    );
  }
}

export async function validateResumePdf(file: File) {
  const hasPdfExtension = file.name.toLowerCase().endsWith(".pdf");
  const hasPdfMimeType = file.type === "application/pdf";

  if (!hasPdfExtension && !hasPdfMimeType) {
    throw new PdfValidationError("Resume harus berupa file PDF.");
  }

  if (file.size === 0) {
    throw new PdfValidationError("File PDF kosong.");
  }

  if (file.size > MAX_RESUME_PDF_SIZE) {
    throw new PdfValidationError("Ukuran resume maksimal 5 MB.");
  }

  const bytes = await file.arrayBuffer();
  const { pageCount } = await inspectPdfBytes(bytes);

  return {
    bytes,
    fileName: sanitizePdfFileName(file.name),
    pageCount,
    size: file.size,
  };
}
