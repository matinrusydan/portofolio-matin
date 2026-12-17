import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { saveFile, deleteFile } from "@/lib/file-storage";
import { handleCORS } from "@/lib/cors";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const corsHeaders = handleCORS(request);
  if (corsHeaders instanceof NextResponse) return corsHeaders;

  try {
    const { id } = await params;
    const certificate = await prisma.certificate.findUnique({
      where: { id },
    });

    if (!certificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404, headers: corsHeaders },
      );
    }

    return NextResponse.json(certificate, { headers: corsHeaders });
  } catch (error) {
    console.error("GET certificate error:", error);
    return NextResponse.json(
      { error: "Failed to fetch certificate" },
      { status: 500, headers: corsHeaders },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const corsHeaders = handleCORS(request);
  if (corsHeaders instanceof NextResponse) return corsHeaders;

  const unauthorized = await requireAdmin(request);
  if (unauthorized) {
    Object.entries(corsHeaders).forEach(([key, value]) =>
      unauthorized.headers.set(key, value),
    );
    return unauthorized;
  }

  try {
    const { id } = await params;
    const formData = await request.formData();
    const currentCertificate = await prisma.certificate.findUnique({
      where: { id },
      select: { imagePath: true },
    });

    if (!currentCertificate) {
      return NextResponse.json(
        { error: "Certificate not found" },
        { status: 404, headers: corsHeaders },
      );
    }

    const data = {
      title: formData.get("title") as string,
      issuer: formData.get("issuer") as string,
      credentialUrl: (formData.get("credentialUrl") as string) || undefined,
      issuedAt: (formData.get("issuedAt") as string) || undefined,
      category: (formData.get("category") as string) || undefined,
      isFeatured: formData.get("isFeatured") === "true",
      orderIndex: parseInt(formData.get("orderIndex") as string) || 0,
    };

    let imagePath: string | null = null;
    const imageFile = formData.get("image");
    if (imageFile instanceof File && imageFile.size > 0) {
      imagePath = await saveFile(imageFile, "certificate");
    }

    const certificate = await prisma.certificate.update({
      where: { id },
      data: {
        ...data,
        issuedAt: data.issuedAt ? new Date(data.issuedAt) : null,
        ...(imagePath && { imagePath }),
        updatedAt: new Date(),
      },
    });

    if (
      imagePath &&
      currentCertificate.imagePath &&
      currentCertificate.imagePath !== imagePath
    ) {
      await deleteFile(currentCertificate.imagePath);
    }

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(certificate, { headers: corsHeaders });
  } catch (error) {
    console.error("PUT certificate error:", error);
    return NextResponse.json(
      { error: "Failed to update certificate" },
      { status: 500, headers: corsHeaders },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const corsHeaders = handleCORS(request);
  if (corsHeaders instanceof NextResponse) return corsHeaders;

  const unauthorized = await requireAdmin(request);
  if (unauthorized) {
    Object.entries(corsHeaders).forEach(([key, value]) =>
      unauthorized.headers.set(key, value),
    );
    return unauthorized;
  }

  try {
    const { id } = await params;
    // Delete image from storage
    const certificate = await prisma.certificate.findUnique({
      where: { id },
      select: { imagePath: true },
    });

    if (certificate?.imagePath) {
      await deleteFile(certificate.imagePath);
    }

    await prisma.certificate.delete({
      where: { id },
    });

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json({ success: true }, { headers: corsHeaders });
  } catch (error) {
    console.error("DELETE certificate error:", error);
    return NextResponse.json(
      { error: "Failed to delete certificate" },
      { status: 500, headers: corsHeaders },
    );
  }
}
