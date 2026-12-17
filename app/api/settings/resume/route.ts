import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { deleteFile, saveFile } from "@/lib/file-storage";
import { PdfValidationError, validateResumePdf } from "@/lib/pdf";
import { prisma } from "@/lib/prisma";
import { SITE_SETTINGS_ID } from "@/lib/site-settings";

export async function POST(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const formData = await request.formData();
    const resumeFile = formData.get("resume");

    if (!(resumeFile instanceof File)) {
      return NextResponse.json(
        { error: "Pilih file resume PDF terlebih dahulu." },
        { status: 400 },
      );
    }

    const pdfInfo = await validateResumePdf(resumeFile);
    const storedResumeFile = new File([pdfInfo.bytes], pdfInfo.fileName, {
      type: "application/pdf",
    });
    const existingSettings = await prisma.siteSettings.findUnique({
      where: { id: SITE_SETTINGS_ID },
      select: { resumePdfUrl: true },
    });
    const resumePdfUrl = await saveFile(storedResumeFile, "resume-cv");

    const settings = await prisma.siteSettings.upsert({
      where: { id: SITE_SETTINGS_ID },
      create: {
        id: SITE_SETTINGS_ID,
        resumePdfUrl,
        resumePdfName: pdfInfo.fileName,
        resumePdfSize: pdfInfo.size,
        resumePdfPageCount: pdfInfo.pageCount,
        resumePdfUpdatedAt: new Date(),
      },
      update: {
        resumePdfUrl,
        resumePdfName: pdfInfo.fileName,
        resumePdfSize: pdfInfo.size,
        resumePdfPageCount: pdfInfo.pageCount,
        resumePdfUpdatedAt: new Date(),
      },
    });

    if (
      existingSettings?.resumePdfUrl &&
      existingSettings.resumePdfUrl !== resumePdfUrl
    ) {
      await deleteFile(existingSettings.resumePdfUrl);
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({
      resumePdfUrl: settings.resumePdfUrl,
      resumePdfName: settings.resumePdfName,
      resumePdfSize: settings.resumePdfSize,
      resumePdfPageCount: settings.resumePdfPageCount,
      resumePdfUpdatedAt: settings.resumePdfUpdatedAt,
    });
  } catch (error) {
    if (error instanceof PdfValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.warn("POST resume PDF unavailable:", error);
    return NextResponse.json(
      { error: "Resume PDF gagal diunggah." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const existingSettings = await prisma.siteSettings.findUnique({
      where: { id: SITE_SETTINGS_ID },
      select: { resumePdfUrl: true },
    });

    if (!existingSettings) {
      return NextResponse.json({ success: true });
    }

    await prisma.siteSettings.update({
      where: { id: SITE_SETTINGS_ID },
      data: {
        resumePdfUrl: null,
        resumePdfName: null,
        resumePdfSize: null,
        resumePdfPageCount: null,
        resumePdfUpdatedAt: null,
      },
    });

    if (existingSettings.resumePdfUrl) {
      await deleteFile(existingSettings.resumePdfUrl);
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.warn("DELETE resume PDF unavailable:", error);
    return NextResponse.json(
      { error: "Resume PDF gagal dihapus." },
      { status: 500 },
    );
  }
}
