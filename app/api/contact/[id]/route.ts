import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { ContactStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await params;
    const message = await prisma.contactMessage.findUnique({
      where: { id },
    });

    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json(message);
  } catch (error) {
    console.error("GET contact message error:", error);
    return NextResponse.json(
      { error: "Failed to fetch message" },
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
    const body = await request.json();
    const { status } = body;

    if (!["PENDING", "READ", "REPLIED", "ARCHIVED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updateData: Prisma.ContactMessageUpdateInput = {
      status: status as ContactStatus,
      updatedAt: new Date(),
    };

    if (status === "REPLIED") {
      updateData.repliedAt = new Date();
    }

    const message = await prisma.contactMessage.update({
      where: { id },
      data: updateData,
    });

    revalidatePath("/admin");

    return NextResponse.json(message);
  } catch (error) {
    console.error("PUT contact message error:", error);
    return NextResponse.json(
      { error: "Failed to update message" },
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
    await prisma.contactMessage.delete({
      where: { id },
    });

    revalidatePath("/admin");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE contact message error:", error);
    return NextResponse.json(
      { error: "Failed to delete message" },
      { status: 500 },
    );
  }
}
