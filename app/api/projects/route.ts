import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { projectSchema } from "@/lib/validations";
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
    const featured = searchParams.get("featured");
    const active = searchParams.get("active");

    const where: Prisma.ProjectWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { techStack: { hasSome: [search] } },
      ];
    }

    if (featured !== null) {
      where.isFeatured = featured === "true";
    }

    if (active !== null) {
      where.isActive = active === "true";
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        orderBy: { orderIndex: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.project.count({ where }),
    ]);

    return NextResponse.json({
      projects,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET projects error:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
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
      description: formData.get("description") as string,
      techStack: JSON.parse((formData.get("techStack") as string) || "[]"),
      projectLink: (formData.get("projectLink") as string) || undefined,
      isFeatured: formData.get("isFeatured") === "true",
      isActive: formData.get("isActive") !== "false",
      orderIndex: parseInt(formData.get("orderIndex") as string, 10) || 0,
    };

    projectSchema.parse(data);

    if (data.isFeatured) {
      const featuredCount = await prisma.project.count({
        where: { isFeatured: true },
      });
      if (featuredCount >= 3) {
        return NextResponse.json(
          { error: "Maksimal 3 project yang dapat dijadikan featured." },
          { status: 400 },
        );
      }
    }

    let imagePath: string | null = null;
    const imageFile = formData.get("image");
    if (imageFile instanceof File && imageFile.size > 0) {
      imagePath = await saveFile(imageFile, "project");
    }

    const project = await prisma.project.create({
      data: {
        ...data,
        imagePath,
      },
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin");

    return NextResponse.json(project);
  } catch (error) {
    console.error("POST project error:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 },
    );
  }
});
