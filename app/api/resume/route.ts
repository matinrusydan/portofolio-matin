import { NextResponse } from "next/server";
import {
  inspectPdfBytes,
  PdfValidationError,
  sanitizePdfFileName,
} from "@/lib/pdf";
import { getSiteSettings } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getSiteSettings();

  if (!settings.resumePdfUrl) {
    return NextResponse.json(
      { error: "Resume belum tersedia." },
      { status: 404 },
    );
  }

  try {
    const response = await fetch(settings.resumePdfUrl, { cache: "no-store" });
    if (!response.ok) {
      return NextResponse.json(
        { error: "Resume tidak dapat diunduh." },
        { status: 502 },
      );
    }

    const pdfBytes = await response.arrayBuffer();
    await inspectPdfBytes(pdfBytes);
    const fileName = sanitizePdfFileName(
      settings.resumePdfName || "resume-cv.pdf",
    );

    return new NextResponse(pdfBytes, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof PdfValidationError) {
      return NextResponse.json(
        { error: "File resume tersimpan tidak valid." },
        { status: 502 },
      );
    }

    console.warn("GET resume PDF unavailable:", error);
    return NextResponse.json(
      { error: "Resume tidak dapat diunduh." },
      { status: 500 },
    );
  }
}
