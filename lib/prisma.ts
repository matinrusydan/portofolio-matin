import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const cachedPrisma = globalForPrisma.prisma;
const runtimePrisma = cachedPrisma as
  (PrismaClient & { siteSettings?: unknown }) | undefined;
const clientMatchesSchema = Boolean(runtimePrisma?.siteSettings);

export const prisma =
  (clientMatchesSchema ? cachedPrisma : undefined) ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (cachedPrisma && !clientMatchesSchema) {
  void cachedPrisma.$disconnect();
}

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
