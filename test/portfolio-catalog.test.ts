import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getCaseStudyBySlug,
  getPortfolioCaseStudies,
  mergeFeaturedProjects,
  mergeProjectsWithCatalog,
  type DisplayProject,
} from "@/lib/portfolio-catalog";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("portfolio-catalog", () => {
  it("exposes all 4 verified portfolio case studies with GitHub repos", () => {
    const studies = getPortfolioCaseStudies();
    expect(studies).toHaveLength(4);
    expect(studies.map((s) => s.slug)).toEqual([
      "tien-salon-demo",
      "personal-ai-workspace-demo",
      "jokiintugas-demo",
      "smart-library-demo",
    ]);
    for (const study of studies) {
      expect(study.githubUrl).toMatch(/^https:\/\/github\.com\/matinrusydan\//);
      expect(study.highlights.length).toBeGreaterThanOrEqual(4);
      expect(study.securityAndSimulation.length).toBeGreaterThanOrEqual(2);
      expect(study.verifiedChecks.length).toBeGreaterThanOrEqual(4);
      expect(study.demoCredentials.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("reads configured Vercel Live Demo URLs and ignores invalid URLs", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_TIEN_SALON_URL",
      "https://tien-salon-demo.vercel.app/",
    );
    vi.stubEnv("NEXT_PUBLIC_DEMO_PAW_URL", "javascript:alert(1)");

    const tien = getCaseStudyBySlug("tien-salon-demo");
    const paw = getCaseStudyBySlug("personal-ai-workspace-demo");
    expect(tien?.liveDemoUrl).toBe("https://tien-salon-demo.vercel.app");
    expect(paw?.liveDemoUrl).toBeNull();
  });

  it("falls back cleanly to the curated catalog when no database projects exist", () => {
    const items = mergeProjectsWithCatalog([]);
    expect(items).toHaveLength(4);
    expect(items.filter((i) => i.isFeatured)).toHaveLength(3);
  });

  it("deduplicates existing DB projects like TIEN SALON and Jokiin Tugas while preserving images and live site links", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_TIEN_SALON_URL",
      "https://tien-salon-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_JOKIINTUGAS_URL",
      "https://jokiintugas-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_PAW_URL",
      "https://personal-ai-workspace-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_SMART_LIBRARY_URL",
      "https://smart-library-demo.vercel.app",
    );

    const dbRows: DisplayProject[] = [
      {
        id: "db-eraport",
        title: "E-Raport Nuurush Sholaah",
        description: "Academic report card platform",
        techStack: ["Next.js", "Prisma"],
        imagePath: "/uploads/eraport.png",
        projectLink: "https://e-raport-v4.vercel.app/",
        isFeatured: true,
        orderIndex: 0,
      },
      {
        id: "db-tien",
        title: "TIEN SALON",
        description: "Salon booking & AI consultation",
        techStack: ["Next.js", "Express"],
        imagePath: "https://example.blob.vercel-storage.com/tien.png",
        projectLink: "https://tiensalon.my.id/",
        isFeatured: true,
        orderIndex: 0,
      },
      {
        id: "db-joki",
        title: "Jokiin Tugas",
        description: "Order & QRIS payment platform",
        techStack: ["Next.js", "PostgreSQL"],
        imagePath: "https://example.blob.vercel-storage.com/joki.png",
        projectLink: "https://jokiintugas.com/",
        isFeatured: true,
        orderIndex: 0,
      },
    ];

    const merged = mergeProjectsWithCatalog(dbRows);
    expect(merged).toHaveLength(5);

    const tien = merged.find((p) => p.id === "db-tien");
    expect(tien?.slug).toBe("tien-salon-demo");
    expect(tien?.imagePath).toBe(
      "https://example.blob.vercel-storage.com/tien.png",
    );
    expect(tien?.projectLink).toBe("https://tiensalon.my.id/");
    expect(tien?.demoUrl).toBe("https://tien-salon-demo.vercel.app");
    expect(tien?.githubUrl).toBe(
      "https://github.com/matinrusydan/tien-salon-demo",
    );

    const joki = merged.find((p) => p.id === "db-joki");
    expect(joki?.slug).toBe("jokiintugas-demo");
    expect(joki?.projectLink).toBe("https://jokiintugas.com/");
    expect(joki?.demoUrl).toBe("https://jokiintugas-demo.vercel.app");

    expect(merged.filter((p) => p.slug === "tien-salon-demo")).toHaveLength(1);
    expect(merged.filter((p) => p.slug === "jokiintugas-demo")).toHaveLength(1);

    const featured = mergeFeaturedProjects(dbRows, 3);
    expect(featured).toHaveLength(3);
    expect(featured.find((p) => p.id === "db-tien")?.demoUrl).toBe(
      "https://tien-salon-demo.vercel.app",
    );
  });
});
