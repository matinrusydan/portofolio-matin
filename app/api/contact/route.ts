import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { ContactStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { contactMessageSchema } from "@/lib/validations";
import { withCors } from "@/lib/cors";
import { requireAdmin } from "@/lib/admin-auth";
import { sendContactNotification } from "@/lib/email";
import { getSiteSettings } from "@/lib/site-settings";

export const GET = withCors(async (request: NextRequest) => {
  const unauthorized = await requireAdmin(request);
  if (unauthorized) return unauthorized;

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");
    const search = searchParams.get("search") || "";

    const where: Prisma.ContactMessageWhereInput = {};

    if (
      status &&
      ["PENDING", "READ", "REPLIED", "ARCHIVED"].includes(status.toUpperCase())
    ) {
      where.status = status.toUpperCase() as ContactStatus;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { message: { contains: search, mode: "insensitive" } },
      ];
    }

    const [messages, total] = await Promise.all([
      prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.contactMessage.count({ where }),
    ]);

    return NextResponse.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET contact messages error:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 },
    );
  }
});

export const POST = withCors(async (request: NextRequest) => {
  try {
    const settings = await getSiteSettings();
    if (!settings.contactFormEnabled) {
      return NextResponse.json(
        { error: "Contact form is currently disabled" },
        { status: 503 },
      );
    }

    const body = await request.json();
    const data = contactMessageSchema.parse(body);

    // Get client IP (if available)
    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const message = await prisma.contactMessage.create({
      data: {
        ...data,
        ipAddress,
        userAgent: request.headers.get("user-agent") || undefined,
      },
    });

    // Kirim notifikasi email via Resend secara asinkron (graceful failure)
    try {
      await sendContactNotification({
        name: message.name,
        email: message.email,
        message: message.message,
      });
    } catch (emailError) {
      // Log error pengiriman email, jangan biarkan menghentikan atau membatalkan respons sukses
      console.error("❌ Gagal mengirim notifikasi email Resend:", emailError);
    }

    revalidatePath("/admin");

    return NextResponse.json(message);
  } catch (error) {
    console.error("POST contact message error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 },
    );
  }
});
