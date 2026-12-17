import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { saveFile, deleteFile } from "@/lib/file-storage";
import { requireAdmin } from "@/lib/admin-auth";

const patchProjectSchema = z.object({
  isActive: z.boolean(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const project = await prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("GET project error:", error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const formData = await request.formData();
    const currentProject = await prisma.project.findUnique({
      where: { id },
      select: { imagePath: true },
    });

    if (!currentProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      techStack: JSON.parse(formData.get("techStack") as string),
      projectLink: (formData.get("projectLink") as string) || undefined,
      isFeatured: formData.get("isFeatured") === "true",
      isActive: formData.get("isActive") !== "false",
      orderIndex: parseInt(formData.get("orderIndex") as string) || 0,
    };

    // Validasi maksimal 3 project featured
    if (data.isFeatured) {
      const featuredCount = await prisma.project.count({
        where: {
          isFeatured: true,
          id: { not: id },
        },
      });
      if (featuredCount >= 3) {
        return NextResponse.json(
          { error: "Maksimal 3 project yang dapat dijadikan featured." },
          { status: 400 },
        );
      }
    }

    let newImagePath: string | null = null;
    const imageFile = formData.get("image");
    if (imageFile instanceof File && imageFile.size > 0) {
      newImagePath = await saveFile(imageFile, "project");
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        ...data,
        ...(newImagePath && { imagePath: newImagePath }),
        updatedAt: new Date(),
      },
    });

    if (
      newImagePath &&
      currentProject.imagePath &&
      currentProject.imagePath !== newImagePath
    ) {
      await deleteFile(currentProject.imagePath);
    }

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin");

    return NextResponse.json(project);
  } catch (error) {
    console.error("PUT project error:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const body = patchProjectSchema.parse(await request.json());

    const project = await prisma.project.update({
      where: { id },
      data: {
        isActive: body.isActive,
        updatedAt: new Date(),
      },
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin");

    return NextResponse.json(project);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid project status payload", issues: error.issues },
        { status: 400 },
      );
    }
    console.error("PATCH project error:", error);
    return NextResponse.json(
      { error: "Failed to toggle project visibility" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    // Delete image from storage
    const project = await prisma.project.findUnique({
      where: { id },
      select: { imagePath: true },
    });

    if (project?.imagePath) {
      await deleteFile(project.imagePath);
    }

    await prisma.project.delete({
      where: { id },
    });

    revalidatePath("/");
    revalidatePath("/projects");
    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE project error:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 },
    );
  }
}
