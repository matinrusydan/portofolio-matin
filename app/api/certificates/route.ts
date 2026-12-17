import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { certificateSchema } from "@/lib/validations";
import { saveFile } from "@/lib/file-storage";
import { withCors } from "@/lib/cors";
import { requireAdmin } from "@/lib/admin-auth";

export const GET = withCors(async (request: NextRequest) => {
  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(
      1,
      parseInt(searchParams.get("page") || "1", 10) || 1,
    );
    const limit = Math.min(
      100,
      Math.max(1, parseInt(searchParams.get("limit") || "10", 10) || 10),
    );
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");

    const where: Prisma.CertificateWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { issuer: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (featured !== null) {
      where.isFeatured = featured === "true";
    }

    const [certificates, total] = await Promise.all([
      prisma.certificate.findMany({
        where,
        orderBy: { orderIndex: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.certificate.count({ where }),
    ]);

    return NextResponse.json({
      certificates,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET certificates error:", error);
    return NextResponse.json(
      { error: "Failed to fetch certificates" },
      { status: 500 },
    );
  }
});

export const POST = withCors(async (request: NextRequest) => {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const formData = await request.formData();

    const data = {
      title: formData.get("title") as string,
      issuer: formData.get("issuer") as string,
      credentialUrl: (formData.get("credentialUrl") as string) || undefined,
      issuedAt: (formData.get("issuedAt") as string) || undefined,
      category: (formData.get("category") as string) || undefined,
      isFeatured: formData.get("isFeatured") === "true",
      orderIndex: parseInt(formData.get("orderIndex") as string, 10) || 0,
    };

    certificateSchema.parse(data);

    let imagePath: string | null = null;
    const imageFile = formData.get("image");
    if (imageFile instanceof File && imageFile.size > 0) {
      imagePath = await saveFile(imageFile, "certificate");
    }

    const certificate = await prisma.certificate.create({
      data: {
        ...data,
        issuedAt: data.issuedAt ? new Date(data.issuedAt) : null,
        imagePath,
      },
    });

    revalidatePath("/");
    revalidatePath("/admin");

    return NextResponse.json(certificate);
  } catch (error) {
    console.error("POST certificate error:", error);
    return NextResponse.json(
      { error: "Failed to create certificate" },
      { status: 500 },
    );
  }
});
